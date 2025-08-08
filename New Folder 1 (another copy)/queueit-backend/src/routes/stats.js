const express = require('express');
const router = express.Router();
const Queue = require('../models/Queue');

router.get('/queue/:id', async (req,res)=>{
  const q = await Queue.findById(req.params.id);
  if(!q) return res.status(404).json({ message: 'Queue not found' });
  const served = q.queue.filter(x => x.status === 'served').length;
  const skipped = q.queue.filter(x => x.status === 'skipped').length;
  res.json({ served, skipped, totalQueued: q.queue.length, avgTime: q.averageServiceTime });
});

module.exports = router;
