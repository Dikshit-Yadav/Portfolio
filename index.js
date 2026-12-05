const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const nodemailer = require('nodemailer');
const path = require('path');
const sharp = require('sharp');
const Project = require('./models/Project');
const Mproject = require('./models/MajorProject');

const app = express();
const port = Number(process.env.PORT) || 5000;
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!file.mimetype.startsWith('image/')) {
      return callback(new Error('Please upload an image file.'));
    }
    callback(null, true);
  },
});

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'uploads')));
app.use('/api', require('./routes/api'));

function parseTechnologies(value) {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
  return String(value || '').split(',').map((item) => item.trim()).filter(Boolean);
}

async function imageAsDataUrl(file) {
  if (!file) return '';
  const compressed = await sharp(file.buffer).resize({ width: 800, withoutEnlargement: true }).jpeg({ quality: 70 }).toBuffer();
  return `data:image/jpeg;base64,${compressed.toString('base64')}`;
}

function registerProjectRoutes({ Model, collectionPath, singularPath, viewName, listViewName, title }) {
  app.get(collectionPath, async (req, res, next) => {
    try {
      const projects = await Model.find().sort({ _id: -1 });
      res.render(listViewName, { title, projects, adminMode: req.query.admin === 'true' });
    } catch (error) {
      next(error);
    }
  });

  app.get(`${singularPath}/new`, (_req, res) => {
    res.render('new', { title: `Add New ${title}`, route: singularPath });
  });

  app.post(singularPath, upload.single('image'), async (req, res, next) => {
    try {
      const project = new Model({
        name: req.body.name,
        description: req.body.description,
        liveDemo: req.body.liveDemo,
        githubLink: req.body.githubLink,
        technologies: parseTechnologies(req.body.technologies),
        image: await imageAsDataUrl(req.file),
      });
      await project.save();
      res.redirect(collectionPath);
    } catch (error) {
      next(error);
    }
  });

  app.get(`${singularPath}/:id/edit`, async (req, res, next) => {
    try {
      const project = await Model.findById(req.params.id);
      if (!project) return res.status(404).send('Project not found');
      res.render('edit', { title, project, route: singularPath });
    } catch (error) {
      next(error);
    }
  });

  app.post(`${singularPath}/:id/edit`, upload.single('image'), async (req, res, next) => {
    try {
      const project = await Model.findById(req.params.id);
      if (!project) return res.status(404).send('Project not found');
      project.name = req.body.name;
      project.description = req.body.description;
      project.liveDemo = req.body.liveDemo;
      project.githubLink = req.body.githubLink;
      project.technologies = parseTechnologies(req.body.technologies);
      if (req.file) project.image = await imageAsDataUrl(req.file);
      await project.save();
      res.redirect(collectionPath);
    } catch (error) {
      next(error);
    }
  });

  app.post(`${singularPath}/:id/delete`, async (req, res, next) => {
    try {
      await Model.findByIdAndDelete(req.params.id);
      res.redirect(collectionPath);
    } catch (error) {
      next(error);
    }
  });
}

app.get('/', async (_req, res, next) => {
  try {
    const projects = await Mproject.find().sort({ _id: -1 }).limit(4);
    res.render('index', { title: 'My Portfolio', projects, adminMode: false });
  } catch (error) {
    next(error);
  }
});

app.get('/about', (_req, res) => res.render('about', { title: 'About Me' }));
app.get('/contact', (_req, res) => res.render('contact', { title: 'Contact', successMessage: null, errorMessage: null }));

registerProjectRoutes({
  Model: Project,
  collectionPath: '/assignments',
  singularPath: '/assignments',
  listViewName: 'projects',
  title: 'Assignments',
});
registerProjectRoutes({
  Model: Mproject,
  collectionPath: '/projects',
  singularPath: '/project',
  listViewName: 'Mproject',
  title: 'Projects',
});

app.post('/contact', async (req, res, next) => {
  const { name, email, message } = req.body;
  const mailUser = process.env.MAIL_USER;
  const mailPassword = process.env.MAIL_APP_PASSWORD;
  const mailTo = process.env.MAIL_TO || mailUser;

  if (!mailUser || !mailPassword || !mailTo) {
    const errorMessage = 'Contact email is not configured on the server.';
    if (req.is('application/json')) return res.status(503).json({ error: errorMessage });
    return res.status(503).render('contact', { title: 'Contact', successMessage: null, errorMessage });
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: mailUser, pass: mailPassword },
    });
    await transporter.sendMail({
      from: mailUser,
      to: mailTo,
      replyTo: email,
      subject: `New portfolio message from ${name}`,
      text: `From: ${name} (${email})\n\n${message}`,
    });
    const successMessage = 'Your message was sent successfully!';
    if (req.is('application/json')) return res.json({ successMessage });
    res.render('contact', { title: 'Contact', successMessage, errorMessage: null });
  } catch (error) {
    if (req.is('application/json')) return res.status(502).json({ error: 'There was an error sending your message. Please try again.' });
    next(error);
  }
});

app.use((error, req, res, _next) => {
  console.error(error);
  const status = error.name === 'CastError' ? 400 : (error.code === 'LIMIT_FILE_SIZE' ? 413 : 500);
  const message = status === 413 ? 'Image must be 5 MB or smaller.' : (status === 400 ? 'Invalid project ID.' : 'Internal Server Error');
  if (req.path.startsWith('/api/')) return res.status(status).json({ error: message });
  res.status(status).send(message);
});

async function start() {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is not configured. Database-backed pages and APIs will be unavailable.');
  } else {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB.');
  }
  app.listen(port, () => console.log(`Server running at http://localhost:${port}`));
}

start().catch((error) => {
  console.error('Unable to start server:', error.message);
  process.exitCode = 1;
});
