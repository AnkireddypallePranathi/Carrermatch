const router = require('express').Router();
const text = (v) => (typeof v === 'string' ? v.trim().slice(0, 80) : '');
const plain = (v) => String(v || '').replace(/<[^>]*>/g, '');

// Real openings from the Adzuna job search API (India)
router.get('/', require('../middleware/auth'), async (req, res) => {
  const { ADZUNA_APP_ID: id, ADZUNA_APP_KEY: key } = process.env;
  if (!id || !key) {
    return res.status(503).json({ message: 'Live openings are not switched on yet. Use the search links below.' });
  }
  const role = text(req.query.role);
  if (!role) return res.status(400).json({ message: 'Choose a role' });

  const params = new URLSearchParams({ app_id: id, app_key: key, what: role, results_per_page: '5' });
  if (text(req.query.city)) params.set('where', text(req.query.city));
  const reply = await fetch(`https://api.adzuna.com/v1/api/jobs/in/search/1?${params}`, { signal: AbortSignal.timeout(15000) }).catch(() => null);
  if (!reply?.ok) return res.status(502).json({ message: 'Could not get openings now. Use the search links below.' });

  const data = await reply.json();
  res.json((data.results || []).map((job) => ({
    title: plain(job.title),
    company: job.company?.display_name || 'Company not listed',
    location: job.location?.display_name || 'India',
    posted: job.created,
    summary: plain(job.description).slice(0, 180),
    link: job.redirect_url,
  })));
});

module.exports = router;
