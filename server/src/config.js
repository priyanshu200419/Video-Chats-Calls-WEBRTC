import dotenv from 'dotenv';
dotenv.config();

export const PORT = Number(process.env.PORT || 8080);
export const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
export const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/webrtc_mern';
export const SMTP = {
  host: process.env.SMTP_HOST || '',
  port: Number(process.env.SMTP_PORT || 587),
  user: process.env.SMTP_USER || '',
  pass: process.env.SMTP_PASS || ''
};
export const MEETING_REQUIRE_PASSWORD = (process.env.MEETING_REQUIRE_PASSWORD || 'true') === 'true';
export const MEETING_WAITING_ROOM = (process.env.MEETING_WAITING_ROOM || 'true') === 'true';
