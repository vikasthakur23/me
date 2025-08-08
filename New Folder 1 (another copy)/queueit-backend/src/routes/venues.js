const express = require('express');
const router = express.Router();
const Venue = require('../models/Venue');
const Queue = require('../models/Queue');
const { auth, requireRole } = require('../middleware/auth.js');

// list venues with populated queues
router.get('/', async (req,res)=>{
  const vs = await Venue.find().populate('queues').lean();
  res.json(vs);
});

// create venue (superadmin)
router.post('/', auth, requireRole('superadmin'), async (req,res)=>{
  const v = await Venue.create({ name: req.body.name, location: req.body.location });
  res.json(v);
});

// add queue to a venue (admin)
router.post('/:id/queues', auth, requireRole('admin'), async (req,res)=>{
  const venue = await Venue.findById(req.params.id);
  if(!venue) return res.status(404).json({ message: 'Venue not found' });
  const q = await Queue.create({ name: req.body.name, venueId: venue._id, averageServiceTime: req.body.averageServiceTime || 120 });
  venue.queues.push(q._id);
  await venue.save();
  res.json(q);
});

module.exports = router;
