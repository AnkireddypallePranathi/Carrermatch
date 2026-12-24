const router = require('express').Router();
const multer = require('multer');
const { recommend, matchRoles } = require('../services/roles');
const User = require('../models/User');

// The resume is read in memory and not saved
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024, files: 1 } });

router.use(require('../middleware/auth'));

router.get('/', async (req, res) => {
  const user = await User.findById(req.userId);
  res.json(user?.analysedAt ? { ...matchRoles([...user.skills]), analysedAt: user.analysedAt } : null);
});

router.post('/', upload.single('resume'), async (req, res) => {
  const bad = (message) => res.status(400).json({ message });
  if (!req.file || req.file.buffer.subarray(0, 5).toString() !== '%PDF-') return bad('Please choose a PDF file');
  let text = '';
  try {
    const { extractText, getDocumentProxy } = await import('unpdf');
    ({ text } = await extractText(await getDocumentProxy(new Uint8Array(req.file.buffer)), { mergePages: true }));
  } catch {
    return bad('Could not open this PDF');
  }
  if (!text.trim()) return bad('No text found. Save your resume as a text PDF, not a scanned photo.');
  const result = recommend(text);
  const analysedAt = new Date();
  await User.findByIdAndUpdate(req.userId, { skills: result.skills, analysedAt });
  res.json({ ...result, analysedAt });
});

module.exports = router;
