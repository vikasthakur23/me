const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const HistorySchema = new Schema({
  queueId: { type: Schema.Types.ObjectId, ref: 'Queue' },
  tokenNumber: Number,
  status: String,
  servedAt: Date
}, { _id: false });

const UserSchema = new Schema({
  name: String,
  email: { type: String, unique: true, sparse: true },
  passwordHash: String,
  role: { type: String, enum: ['user','admin','superadmin'], default: 'user' },
  fcmToken: String,
  history: [HistorySchema]
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
