const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const VenueSchema = new Schema({
  name: String,
  location: String,
  queues: [{ type: Schema.Types.ObjectId, ref: 'Queue' }]
}, { timestamps: true });

module.exports = mongoose.model('Venue', VenueSchema);
