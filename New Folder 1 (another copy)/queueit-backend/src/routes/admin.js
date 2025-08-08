const express = require('express');
const router = express.Router();
const Queue = require('../models/Queue');
const { auth, requireRole } = require('../middleware/auth');
const createCsvWriter = require('csv-writer').createObjectCsvStringifier;

// serve current token -> mark first waiting as served
router.patch('/queues/:id/serve', auth, requireRole('admin'), async (req,res)=>{
  const queue = await Queue.findById(req.params.id);
  if(!queue) return res.status(404).json({ message: 'Queue not found' });
  const idx = queue.queue.findIndex(q => q.status === 'waiting');
  if(idx === -1) return res.status(400).json({ message: 'No waiting users' });
  queue.queue[idx].status = 'served';
  queue.queue[idx].servedAt = new Date();
  queue.nowServing = queue.queue[idx].tokenNumber;
  await queue.save();
  req.app.get('io').to(String(queue._id)).emit('queue_update', queue);
  res.json({ ok: true, served: queue.queue[idx] });
});

// skip current
router.patch('/queues/:id/skip', auth, requireRole('admin'), async (req,res)=>{
  const queue = await Queue.findById(req.params.id);
  if(!queue) return res.status(404).json({ message: 'Queue not found' });
  const idx = queue.queue.findIndex(q => q.status === 'waiting');
  if(idx === -1) return res.status(400).json({ message: 'No waiting users' });
  queue.queue[idx].status = 'skipped';
  await queue.save();
  req.app.get('io').to(String(queue._id)).emit('queue_update', queue);
  res.json({ ok: true, skipped: queue.queue[idx] });
});

// pause/resume
router.patch('/queues/:id/pause', auth, requireRole('admin'), async (req,res)=>{
  const queue = await Queue.findById(req.params.id);
  if(!queue) return res.status(404).json({ message: 'Queue not found' });
  queue.paused = !queue.paused;
  await queue.save();
  req.app.get('io').to(String(queue._id)).emit('queue_update', queue);
  res.json({ paused: queue.paused });
});

// export CSV of queue
router.get('/queues/:id/export', auth, requireRole('admin'), async (req,res)=>{
  const q = await Queue.findById(req.params.id);
  if(!q) return res.status(404).json({ message: 'Queue not found' });
  const csvStringifier = createCsvWriter({
    header: [
      { id:'tokenNumber', title:'Token' },
      { id:'name', title:'Name' },
      { id:'status', title:'Status' },
      { id:'joinedAt', title:'JoinedAt' },
      { id:'servedAt', title:'ServedAt' }
    ]
  });
  const records = q.queue.map(x => ({ tokenNumber: x.tokenNumber, name: x.name, status: x.status, joinedAt: x.joinedAt, servedAt: x.servedAt || '' }));
  const csv = csvStringifier.getHeaderString() + csvStringifier.stringifyRecords(records);
  res.setHeader('Content-disposition', 'attachment; filename=queue_' + q._id + '.csv');
  res.set('Content-Type', 'text/csv');
  res.send(csv);
});

module.exports = router;
