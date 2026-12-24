const router = require('express').Router();
const multer = require('multer');
const Application = require('../models/Application');
const Resume = require('../models/Resume');
const { matchResume } = require('../services/match');

router.use(require('../middleware/auth'));

const FIELDS = ['company', 'role', 'status', 'dateApplied', 'jobLink', 'notes', 'followUpDate'];
// Copy only allowed fields, so a user cannot change the owner
const pick = (body = {}) => {
  const data = Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));
  if (data.followUpDate === '') data.followUpDate = null;
  if (['Interview', 'Offer'].includes(data.status)) data.reachedInterview = true;
  return data;
};

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024, files: 1 } });
const owned = (req) => Application.findOne({ _id: req.params.id, user: req.userId });
const notFound = (res) => res.status(404).json({ message: 'Not found' });

router.get('/', async (req, res) => {
  res.json(await Application.find({ user: req.userId }).sort({ dateApplied: -1 }));
});

router.post('/', async (req, res) => {
  res.status(201).json(await Application.create({ ...pick(req.body), user: req.userId }));
});

router.put('/:id', async (req, res) => {
  const data = pick(req.body);
  const current = await owned(req);
  if (!current) return notFound(res);
  // A new follow-up date means a new reminder
  const day = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');
  if (data.followUpDate !== undefined && day(data.followUpDate) !== day(current.followUpDate)) {
    data.reminderSent = false;
  }
  const item = await Application.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    data,
    { returnDocument: 'after', runValidators: true },
  );
  if (!item) return res.status(404).json({ message: 'Not found' });
  res.json(item);
});

router.delete('/:id', async (req, res) => {
  const item = await Application.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!item) return res.status(404).json({ message: 'Not found' });
  await Resume.deleteOne({ application: item._id });
  res.status(204).end();
});

router.post('/:id/resume', upload.single('resume'), async (req, res) => {
  const item = await owned(req);
  if (!item) return notFound(res);
  if (!req.file || req.file.buffer.subarray(0, 5).toString() !== '%PDF-') {
    return res.status(400).json({ message: 'Please choose a PDF file' });
  }
  await Resume.findOneAndUpdate(
    { application: item._id },
    { data: req.file.buffer },
    { upsert: true },
  );
  item.resumeName = req.file.originalname;
  await item.save();
  res.json(item);
});

router.get('/:id/resume', async (req, res) => {
  const item = await owned(req);
  const resume = item && (await Resume.findOne({ application: item._id }));
  if (!resume) return notFound(res);
  res.attachment(item.resumeName).type('application/pdf').send(resume.data);
});

router.post('/:id/match', async (req, res) => {
  const item = await owned(req);
  const resume = item && (await Resume.findOne({ application: item._id }));
  if (!resume) return res.status(400).json({ message: 'Upload a resume first' });
  const jd = typeof req.body?.jobDescription === 'string' ? req.body.jobDescription.trim() : '';
  if (jd.length < 50 || jd.length > 10000) {
    return res.status(400).json({ message: 'Paste a job description (50 to 10,000 characters)' });
  }
  res.json({ result: await matchResume(resume.data, jd) });
});

module.exports = router;
