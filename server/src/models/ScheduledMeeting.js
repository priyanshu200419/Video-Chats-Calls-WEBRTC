import mongoose from 'mongoose';

const scheduledSchema = new mongoose.Schema({
  title: { type: String, required: true },
  when: { type: Date, required: true },
  timezone: { type: String, default: 'UTC' },
  description: { type: String, default: '' },
  creatorEmail: { type: String, default: '' },
  meetingId: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['scheduled','completed','cancelled'], default: 'scheduled' }
});

export const ScheduledMeeting = mongoose.model('ScheduledMeeting', scheduledSchema);
