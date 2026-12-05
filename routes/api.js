const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const sharp = require('sharp');
const { timingSafeEqual } = require('crypto');
const Project = require('../models/Project');
const Mproject = require('../models/MajorProject');

const router = express.Router();
const MAX_LIMIT = 100;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES },
  fileFilter: (_req, file, callback) => {
    if (!file.mimetype.startsWith('image/')) return callback(new Error('Please upload an image file.'));
    callback(null, true);
  },
});

function parseLimit(value) {
  const requested = Number.parseInt(value, 10);
  if (!Number.isFinite(requested) || requested < 1) return MAX_LIMIT;
  return Math.min(requested, MAX_LIMIT);
}

function ensureDatabase(_req, res, next) {
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ error: 'Database is not available.' });
  next();
}

function requireAdmin(req, res, next) {
  const expected = process.env.ADMIN_API_TOKEN;
  const provided = req.get('x-admin-token') || '';
  if (!expected) return res.status(503).json({ error: 'Admin API is not configured on the server.' });
  const expectedBuffer = Buffer.from(expected);
  const providedBuffer = Buffer.from(provided);
  if (expectedBuffer.length !== providedBuffer.length || !timingSafeEqual(expectedBuffer, providedBuffer)) {
    return res.status(401).json({ error: 'Admin authorization required.' });
  }
  next();
}

function parseTechnologies(value) {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
  return String(value || '').split(',').map((item) => item.trim()).filter(Boolean);
}

async function imageAsDataUrl(file) {
  if (!file) return undefined;
  const compressed = await sharp(file.buffer).resize({ width: 800, withoutEnlargement: true }).jpeg({ quality: 70 }).toBuffer();
  return `data:image/jpeg;base64,${compressed.toString('base64')}`;
}

function validProjectPayload(body) {
  return typeof body.name === 'string' && body.name.trim().length > 0
    && typeof body.description === 'string' && body.description.trim().length > 0;
}

function registerProjectEndpoints(path, Model) {
  router.get(path, ensureDatabase, async (req, res, next) => {
    try {
      const projects = await Model.find().sort({ _id: -1 }).limit(parseLimit(req.query.limit)).lean();
      res.json(projects);
    } catch (error) {
      next(error);
    }
  });

  router.get(`${path}/:id`, ensureDatabase, async (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid project ID.' });
    try {
      const project = await Model.findById(req.params.id).lean();
      if (!project) return res.status(404).json({ error: 'Project not found.' });
      res.json(project);
    } catch (error) {
      next(error);
    }
  });

  router.post(path, ensureDatabase, requireAdmin, upload.single('image'), async (req, res, next) => {
    try {
      if (!validProjectPayload(req.body)) return res.status(400).json({ error: 'Name and description are required.' });
      const project = await Model.create({
        name: req.body.name.trim(),
        description: req.body.description.trim(),
        liveDemo: req.body.liveDemo?.trim() || '',
        githubLink: req.body.githubLink?.trim() || '',
        technologies: parseTechnologies(req.body.technologies),
        image: (await imageAsDataUrl(req.file)) || '',
      });
      res.status(201).json(project);
    } catch (error) {
      next(error);
    }
  });

  router.put(`${path}/:id`, ensureDatabase, requireAdmin, upload.single('image'), async (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid project ID.' });
    try {
      if (!validProjectPayload(req.body)) return res.status(400).json({ error: 'Name and description are required.' });
      const project = await Model.findById(req.params.id);
      if (!project) return res.status(404).json({ error: 'Project not found.' });
      project.name = req.body.name.trim();
      project.description = req.body.description.trim();
      project.liveDemo = req.body.liveDemo?.trim() || '';
      project.githubLink = req.body.githubLink?.trim() || '';
      project.technologies = parseTechnologies(req.body.technologies);
      if (req.file) project.image = await imageAsDataUrl(req.file);
      await project.save();
      res.json(project);
    } catch (error) {
      next(error);
    }
  });

  router.delete(`${path}/:id`, ensureDatabase, requireAdmin, async (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid project ID.' });
    try {
      const project = await Model.findByIdAndDelete(req.params.id);
      if (!project) return res.status(404).json({ error: 'Project not found.' });
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  });
}

registerProjectEndpoints('/projects', Mproject);
registerProjectEndpoints('/assignments', Project);

router.use((error, _req, res, _next) => {
  console.error('API error:', error);
  if (error.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'Image must be 5 MB or smaller.' });
  if (error.name === 'ValidationError') return res.status(400).json({ error: 'Project data is invalid.' });
  if (error.message === 'Please upload an image file.') return res.status(400).json({ error: error.message });
  res.status(500).json({ error: 'Unable to process the project request right now.' });
});

module.exports = router;
