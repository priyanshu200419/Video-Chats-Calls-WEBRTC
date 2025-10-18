import mongoose from 'mongoose';

const participantSchema = new mongoose.Schema({
  socketId: String,
  name: String,
  muted: { type: Boolean, default: false },
  videoOff: { type: Boolean, default: false }
}, { _id: false });

const meetingSchema = new mongoose.Schema({
  meetingId: { type: String, unique: true },
  title: String,
  passwordHash: String,
  hostSocketId: String,
  participants: [participantSchema],
  waitingRoom: [{ socketId: String, name: String }],
  createdAt: { type: Date, default: Date.now }
});

export const Meeting = mongoose.model('Meeting', meetingSchema);
