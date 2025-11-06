const express = require('express');
const mongoose = require('mongoose');
const Event = require('../models/Event');
const SwapRequest = require('../models/SwapRequest');
const auth = require('../middleware/auth');
const router = express.Router();

router.use(auth);

// GET swappable slots (others')
router.get('/swappable-slots', async (req, res) => {
  try {
    const slots = await Event.find({ status: 'SWAPPABLE', owner: { $ne: req.user._id } }).populate('owner','name email').sort({ startTime: 1 });
    res.json(slots);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST swap-request { mySlotId, theirSlotId }
router.post('/swap-request', async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { mySlotId, theirSlotId } = req.body;
    if (!mySlotId || !theirSlotId) throw new Error('Missing ids');
    const mySlot = await Event.findById(mySlotId).session(session);
    const theirSlot = await Event.findById(theirSlotId).session(session);
    if (!mySlot || !theirSlot) throw new Error('Slots not found');
    if (!mySlot.owner.equals(req.user._id)) throw new Error('mySlot not owned by you');
    if (mySlot.status !== 'SWAPPABLE' || theirSlot.status !== 'SWAPPABLE') throw new Error('Slots not SWAPPABLE');
    if (String(theirSlot.owner) === String(req.user._id)) throw new Error('Cannot request your own slot');

    const swap = await SwapRequest.create([{
      mySlot: mySlot._id,
      theirSlot: theirSlot._id,
      sender: req.user._id,
      receiver: theirSlot.owner,
      status: 'PENDING'
    }], { session });

    await Event.updateMany({ _id: { $in: [mySlot._id, theirSlot._id] } }, { status: 'SWAP_PENDING' }).session(session);

    await session.commitTransaction();
    session.endSession();
    res.json(swap[0]);
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    res.status(400).json({ error: err.message });
  }
});

// POST swap-response/:requestId { accept: true/false }
router.post('/swap-response/:requestId', async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { requestId } = req.params;
    const { accept } = req.body;
    const swapReq = await SwapRequest.findById(requestId).session(session);
    if (!swapReq) throw new Error('SwapRequest not found');
    if (String(swapReq.receiver) !== String(req.user._id)) throw new Error('Not authorized');
    if (swapReq.status !== 'PENDING') throw new Error('Request already handled');

    if (!accept) {
      swapReq.status = 'REJECTED';
      await swapReq.save({ session });
      await Event.updateMany({ _id: { $in: [swapReq.mySlot, swapReq.theirSlot] } }, { status: 'SWAPPABLE' }).session(session);
      await session.commitTransaction();
      session.endSession();
      return res.json({ ok: true, status: 'REJECTED' });
    }

    // Accept: swap owners and set statuses to BUSY
    const mySlot = await Event.findById(swapReq.mySlot).session(session);
    const theirSlot = await Event.findById(swapReq.theirSlot).session(session);
    if (!mySlot || !theirSlot) throw new Error('Slots not found at accept');
    if (mySlot.status !== 'SWAP_PENDING' || theirSlot.status !== 'SWAP_PENDING') throw new Error('Slots state invalid');

    // swap owners
    const aOwner = mySlot.owner;
    const bOwner = theirSlot.owner;
    mySlot.owner = bOwner;
    theirSlot.owner = aOwner;
    mySlot.status = 'BUSY';
    theirSlot.status = 'BUSY';
    await mySlot.save({ session });
    await theirSlot.save({ session });

    swapReq.status = 'ACCEPTED';
    await swapReq.save({ session });

    await session.commitTransaction();
    session.endSession();
    res.json({ ok: true, swap: swapReq });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    res.status(400).json({ error: err.message });
  }
});

// GET swap-requests (incoming & outgoing)
router.get('/swap-requests', async (req, res) => {
  try {
    const incoming = await SwapRequest.find({ receiver: req.user._id }).populate('mySlot theirSlot sender', 'title startTime endTime name email');
    const outgoing = await SwapRequest.find({ sender: req.user._id }).populate('mySlot theirSlot receiver', 'title startTime endTime name email');
    res.json({ incoming, outgoing });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
