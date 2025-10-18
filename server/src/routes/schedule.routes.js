import { Router } from 'express';
import { ScheduledMeeting } from '../models/ScheduledMeeting.js';
import { newMeetingId } from '../utils/id.js';
import { sendReminderEmail } from '../utils/email.js';

const router = Router();

// Create a scheduled meeting
router.post('/', async (req, res) => {
  const { title, when, timezone = 'UTC', description = '', creatorEmail = '' } = req.body || {};
  if (!title || !when) return res.status(400).json({ error: 'title and when are required' });

  const date = new Date(when);
  if (isNaN(date.getTime())) return res.status(400).json({ error: 'invalid date' });

  const meetingId = req.body.meetingId || newMeetingId();
  const doc = await ScheduledMeeting.create({ title, when: date, timezone, description, creatorEmail, meetingId });

  if (creatorEmail) {
    sendReminderEmail(
      creatorEmail,
      'Meeting scheduled',
      `"${title}" at ${date.toLocaleString('en-US', { timeZone: timezone })}\nMeeting ID: ${meetingId}`
    );
  }
  res.json({ ok: true, meetingId, scheduledId: doc._id });
});

// List my meetings (or all if no email)
router.get('/mine', async (req, res) => {
  const { email } = req.query || {};
  const q = email ? { creatorEmail: email } : {};
  const items = await ScheduledMeeting.find(q).sort({ when: 1 });
  res.json(items);
});

// Upcoming (next N hours)
router.get('/upcoming', async (req, res) => {
  const hours = Number(req.query.hours || 48);
  const now = new Date();
  const to = new Date(now.getTime() + hours * 60 * 60 * 1000);
  const items = await ScheduledMeeting.find({ when: { $gte: now, $lte: to }, status: 'scheduled' }).sort({ when: 1 });
  res.json(items);
});

// Update status
router.patch('/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  if (!['scheduled','completed','cancelled'].includes(status)) return res.status(400).json({ error: 'bad status' });
  await ScheduledMeeting.updateOne({ _id: id }, { $set: { status } });
  res.json({ ok: true });
});

export default router;
