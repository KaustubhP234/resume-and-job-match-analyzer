const express     = require('express');
const router      = express.Router();
const Application = require('../models/Application');
const { protect } = require('../middleware/auth');

router.get('/', protect, async (req, res) => {
  try {
    const apps = await Application.find({ user: req.user._id }).sort({ appliedAt: -1 });
    res.json({ applications: apps });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/', protect, async (req, res) => {
  try {
    const app = await Application.create({ ...req.body, user: req.user._id });
    res.status(201).json({ application: app });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const app = await Application.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body, { new: true }
    );
    if (!app) return res.status(404).json({ message: 'Not found' });
    res.json({ application: app });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    await Application.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
