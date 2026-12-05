const express = require('express');
const mongoose = require('mongoose');
const Project = require('../models/Project');
const Mproject = require('../models/MajorProject');

const router = express.Router();
const MAX_LIMIT = 100;

function parseLimit(value) {
  const requested = Number.parseInt(value, 10);
  if (!Number.isFinite(requested) || requested < 1) return MAX_LIMIT;
  return Math.min(requested, MAX_LIMIT);
}

function ensureDatabase(_req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: 'Database is not available.' });
  }
  next();
}

function registerReadEndpoints(path, Model) {
  router.get(path, ensureDatabase, async (req, res, next) => {
    try {
      const projects = await Model.find()
        .sort({ _id: -1 })
        .limit(parseLimit(req.query.limit))
        .lean();
      res.json(projects);
    } catch (error) {
      next(error);
    }
  });

  router.get(`${path}/:id`, ensureDatabase, async (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid project ID.' });
    }
    try {
      const project = await Model.findById(req.params.id).lean();
      if (!project) return res.status(404).json({ error: 'Project not found.' });
      res.json(project);
    } catch (error) {
      next(error);
    }
  });
}

registerReadEndpoints('/projects', Mproject);
registerReadEndpoints('/assignments', Project);

router.use((error, _req, res, _next) => {
  console.error('API error:', error);
  res.status(500).json({ error: 'Unable to retrieve projects right now.' });
});

module.exports = router;
