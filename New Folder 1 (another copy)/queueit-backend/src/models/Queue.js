const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const UserQueueSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: false },
  name: String,
  tokenNumber: Number,
  joinedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['waiting','served','skipped','left'], default: 'waiting' },
  notified: { type: Boolean, default: false },
  servedAt: Date
}, { _id: false });

const QueueSchema = new Schema({
  name: String,
  venueId: { type: Schema.Types.ObjectId, ref: 'Venue' },
  isActive: { type: Boolean, default: true },
  averageServiceTime: { type: Number, default: 120 },
  nowServing: { type: Number, default: 0 },
  queue: [UserQueueSchema],
  paused: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Queue', QueueSchema);
