const express = require('express');
const router = express.Router();
const Queue = require('../models/Queue');
const { auth } = require('../middleware/auth');

// join queue
router.post('/:id/join', auth, async (req,res)=>{
  const queue = await Queue.findById(req.params.id);
  if(!queue) return res.status(404).json({ message: 'Queue not found' });
  if(queue.paused) return res.status(400).json({ message: 'Queue is paused' });

  const lastToken = queue.queue.length ? queue.queue[queue.queue.length-1].tokenNumber : queue.nowServing;
  const tokenNumber = lastToken + 1;
  const item = { userId: req.user._id, name: req.user.name, tokenNumber };
  queue.queue.push(item);
  await queue.save();

  // notify via socket
  const io = req.app.get('io');
  io.to(String(queue._id)).emit('queue_update', queue);

  res.json({ tokenNumber, position: queue.queue.filter(x=>x.status==='waiting').length });
});

// leave queue
router.delete('/:id/leave', auth, async (req,res)=>{
  const queue = await Queue.findById(req.params.id);
  if(!queue) return res.status(404).json({ message: 'Queue not found' });
  const before = queue.queue.length;
  queue.queue = queue.queue.filter(q => !(q.userId && String(q.userId) === String(req.user._id) && q.status === 'waiting'));
  await queue.save();
  req.app.get('io').to(String(queue._id)).emit('queue_update', queue);
  res.json({ removed: before - queue.queue.length });
});

// status
router.get('/:id/status', async (req,res)=>{
  const queue = await Queue.findById(req.params.id);
  if(!queue) return res.status(404).json({ message: 'Queue not found' });
  res.json({ nowServing: queue.nowServing, length: queue.queue.filter(q=>q.status==='waiting').length, queue });
});

// I'm late -> move user's token to end
router.post('/:id/late', auth, async (req,res)=>{
  const { tokenNumber } = req.body;
  const q = await Queue.findById(req.params.id);
  if(!q) return res.status(404).json({ message: 'Queue not found' });
  const idx = q.queue.findIndex(x => x.tokenNumber === tokenNumber && String(x.userId) === String(req.user._id));
  if(idx === -1) return res.status(400).json({ message: 'Token not found or not yours' });
  const item = q.queue.splice(idx,1)[0];
  item.joinedAt = new Date();
  q.queue.push(item);
  await q.save();
  req.app.get('io').to(String(q._id)).emit('queue_update', q);
  res.json({ ok: true });
});

module.exports = router;
