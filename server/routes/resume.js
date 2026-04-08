const express  = require('express');
const router   = express.Router();
const multer   = require('multer');
const pdfParse = require('pdf-parse');
const Analysis = require('../models/Analysis');
const { protect } = require('../middleware/auth');
const {
  cosineSimilarity, splitSections, keywordAnalysis,
  atsScore, extractContactInfo, topKeywords,
} = require('../utils/nlpUtils');

const storage = multer.memoryStorage();
const upload  = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// POST /api/resume/analyze
router.post('/analyze', protect, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No resume file uploaded' });
    const { jobDesc } = req.body;
    if (!jobDesc) return res.status(400).json({ message: 'Job description required' });

    // Extract text
    const data = await pdfParse(req.file.buffer);
    const resumeText = data.text;

    // Run analysis
    const matchScore   = cosineSimilarity(resumeText, jobDesc);
    const sections     = splitSections(resumeText);
    const sectionScores = Object.fromEntries(
      Object.entries(sections).map(([k, v]) => [k, cosineSimilarity(v, jobDesc)])
    );
    const kw      = keywordAnalysis(resumeText, jobDesc);
    const ats     = atsScore(resumeText);
    const contact = extractContactInfo(resumeText);
    const keywords = topKeywords(resumeText);

    // Persist analysis
    const analysis = await Analysis.create({
      user: req.user._id,
      matchScore,
      atsScore: ats.total,
      keywordRate: kw.matchRate,
      matchedKw: kw.matched,
      missingKw: kw.missingRanked,
      sections,
      sectionScores,
      atsDetails: ats.details,
      jobDescSnippet: jobDesc.slice(0, 200),
    });

    res.json({
      analysisId: analysis._id,
      matchScore,
      atsScore: ats.total,
      atsDetails: ats.details,
      keywordRate: kw.matchRate,
      matchedKeywords: kw.matched,
      missingKeywords: kw.missingRanked,
      sections,
      sectionScores,
      contact,
      detectedKeywords: keywords,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// GET /api/resume/history
router.get('/history', protect, async (req, res) => {
  try {
    const analyses = await Analysis.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20)
      .select('matchScore atsScore keywordRate createdAt jobDescSnippet');
    res.json({ analyses });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
