const express = require('express');
const Event = require('../models/Event');
const auth = require('../middleware/auth');
const router = express.Router();

router.use(auth);

// Create event
router.post('/', async (req, res) => {
  try {
    const { title, startTime, endTime } = req.body;
    const ev = await Event.create({
      title,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      owner: req.user._id,
      status: 'BUSY'
    });
    res.json(ev);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Get user's events
router.get('/', async (req, res) => {
  try {
    const events = await Event.find({ owner: req.user._id }).sort({ startTime: 1 });
    res.json(events);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Update event
router.patch('/:id', async (req, res) => {
  try {
    const data = {};
    ['title','startTime','endTime','status'].forEach(k => {
      if (req.body[k] !== undefined) data[k] = k.includes('Time') ? new Date(req.body[k]) : req.body[k];
    });
    const ev = await Event.findOneAndUpdate({ _id: req.params.id, owner: req.user._id }, data, { new: true });
    if (!ev) return res.status(404).json({ error: 'Not found or not owner' });
    res.json(ev);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Delete
router.delete('/:id', async (req, res) => {
  try {
    await Event.deleteOne({ _id: req.params.id, owner: req.user._id });
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
