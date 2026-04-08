const express = require('express');
const router  = express.Router();
const axios   = require('axios');
const { protect } = require('../middleware/auth');
const { cosineSimilarity, topKeywords } = require('../utils/nlpUtils');

const ADZUNA_ID  = process.env.ADZUNA_APP_ID  || 'b841a9e9';
const ADZUNA_KEY = process.env.ADZUNA_APP_KEY || 'a2cb932c2d2c2f9c142f75ee5a9bb7b0';

function formatDate(dateStr) {
  try {
    const d = new Date(dateStr);
    const diff = Math.floor((Date.now() - d) / 86400000);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    if (diff < 7)  return `${diff}d ago`;
    if (diff < 30) return `${Math.floor(diff/7)}w ago`;
    return `${Math.floor(diff/30)}mo ago`;
  } catch { return ''; }
}

async function fetchAdzuna(keyword, country = 'in') {
  try {
    const { data } = await axios.get(
      `https://api.adzuna.com/v1/api/jobs/${country}/search/1`,
      { params: { app_id: ADZUNA_ID, app_key: ADZUNA_KEY, results_per_page: 50, what: keyword }, timeout: 8000 }
    );
    return (data.results || []).map(j => ({
      id: j.id,
      title: j.title || '',
      company: j.company?.display_name || '',
      description: j.description || '',
      url: j.redirect_url || '',
      source: 'Adzuna',
      created: j.created || '',
      postedLabel: formatDate(j.created),
      location: j.location?.display_name || '',
      salaryMin: j.salary_min || null,
      salaryMax: j.salary_max || null,
      contractType: j.contract_type || '',
    }));
  } catch { return []; }
}

async function fetchRemotive() {
  try {
    const { data } = await axios.get('https://remotive.io/api/remote-jobs', { timeout: 8000 });
    const cutoff = Date.now() - 30 * 86400000;
    return (data.jobs || [])
      .filter(j => new Date(j.publication_date).getTime() > cutoff)
      .map(j => ({
        id: j.id,
        title: j.title || '',
        company: j.company_name || '',
        description: j.description || '',
        url: j.url || '',
        source: 'Remotive',
        created: j.publication_date || '',
        postedLabel: formatDate(j.publication_date),
        location: j.candidate_required_location || 'Worldwide',
        salaryMin: null,
        salaryMax: null,
        contractType: j.job_type || '',
        category: j.category || '',
      }));
  } catch { return []; }
}

// GET /api/jobs/match?keyword=...&resumeText=...&locations=...&sources=...&minScore=...
router.get('/match', protect, async (req, res) => {
  try {
    const {
      keyword = '',
      resumeText = '',
      locations = '',
      sources = 'Adzuna,Remotive',
      minScore = 15,
      country = 'in',
    } = req.query;

    const activeKeyword = keyword || topKeywords(resumeText, 3).join(' ') || 'developer';
    const srcList = sources.split(',');
    const locList = locations ? locations.split(',') : [];

    const [adzuna, remotive] = await Promise.all([
      srcList.includes('Adzuna')  ? fetchAdzuna(activeKeyword, country) : [],
      srcList.includes('Remotive') ? fetchRemotive() : [],
    ]);

    let all = [...adzuna, ...remotive];

    // Score + filter
    const threshold = Number(minScore) / 100;
    let matched = all.map(job => {
      let score = cosineSimilarity(resumeText, job.description) / 100;
      const loc = job.location.toLowerCase();
      if (locList.some(l => loc.includes(l.toLowerCase()))) score = Math.min(score + 0.05, 1);
      return { ...job, score: Math.round(score * 1000) / 10 };
    })
    .filter(j => j.score >= threshold * 100)
    .sort((a, b) => b.score - a.score);

    res.json({ jobs: matched, total: matched.length, keyword: activeKeyword });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
