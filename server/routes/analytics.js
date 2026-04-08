const express     = require('express');
const router      = express.Router();
const Analysis    = require('../models/Analysis');
const Application = require('../models/Application');
const { protect } = require('../middleware/auth');

router.get('/summary', protect, async (req, res) => {
  try {
    const [analyses, apps] = await Promise.all([
      Analysis.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(30),
      Application.find({ user: req.user._id }),
    ]);

    const scores = analyses.map(a => ({ score: a.matchScore, date: a.createdAt }));
    const byStatus = apps.reduce((acc, a) => {
      acc[a.status] = (acc[a.status] || 0) + 1; return acc;
    }, {});
    const byCompany = apps.reduce((acc, a) => {
      acc[a.company] = (acc[a.company] || 0) + 1; return acc;
    }, {});

    res.json({
      totalAnalyses: analyses.length,
      totalApplications: apps.length,
      bestScore: scores.length ? Math.max(...scores.map(s => s.score)) : 0,
      avgScore: scores.length ? Math.round(scores.reduce((s, x) => s + x.score, 0) / scores.length) : 0,
      scoreHistory: scores,
      byStatus,
      byCompany,
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
