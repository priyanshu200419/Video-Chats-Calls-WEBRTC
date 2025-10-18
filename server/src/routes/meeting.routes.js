import { Router } from 'express';
import { Meeting } from '../models/Meeting.js';
import { newMeetingId } from '../utils/id.js';
import crypto from 'crypto';

const router = Router();
const hash = (s) => crypto.createHash('sha256').update(s).digest('hex');

router.post('/create', async (req, res) => {
  const { title, password } = req.body || {};
  const meetingId = newMeetingId();
  const passwordHash = password ? hash(password) : undefined;
  const doc = await Meeting.create({ meetingId, title, passwordHash, participants: [], waitingRoom: [] });
  res.json({ meetingId: doc.meetingId });
});

router.post('/verify', async (req, res) => {
  const { meetingId, password } = req.body || {};
  const doc = await Meeting.findOne({ meetingId });
  if (!doc) return res.status(404).json({ error: 'Not found' });
  if (doc.passwordHash && hash(password || '') !== doc.passwordHash) {
    return res.status(401).json({ error: 'Invalid password' });
  }
  res.json({ ok: true });
});

router.get('/:meetingId', async (req, res) => {
  const doc = await Meeting.findOne({ meetingId: req.params.meetingId });
  if (!doc) return res.status(404).json({ error: 'Not found' });
  res.json({ meetingId: doc.meetingId, title: doc.title, hasPassword: !!doc.passwordHash });
});

export default router;
