// run: node src/seed.js (ensure MONGO_URI in .env)
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Queue = require('./models/Queue');
const Venue = require('./models/Venue');
const User = require('./models/User');

async function run(){
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/queueit');
  await Queue.deleteMany({});
  await Venue.deleteMany({});
  await User.deleteMany({});
  const superadmin = await User.create({ name: 'Super Admin', email: 'super@local', passwordHash: await bcrypt.hash('superpass',10), role: 'superadmin' });
  const admin = await User.create({ name: 'Admin', email: 'admin@local', passwordHash: await bcrypt.hash('adminpass',10), role: 'admin' });
  const venue = await Venue.create({ name: 'Main Cafeteria', location: 'Block A' });
  const q1 = await Queue.create({ name: 'Veg Counter', venueId: venue._id });
  const q2 = await Queue.create({ name: 'Non-Veg Counter', venueId: venue._id });
  venue.queues.push(q1._id, q2._id);
  await venue.save();
  console.log('Seeded:', { superadmin: superadmin.email, admin: admin.email, venue: venue._id.toString(), q1: q1._id.toString(), q2: q2._id.toString() });
  process.exit(0);
}

run().catch(e=>{ console.error(e); process.exit(1); });
