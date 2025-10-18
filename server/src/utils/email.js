import nodemailer from 'nodemailer';
import { SMTP } from '../config.js';

export async function sendReminderEmail(to, subject, text) {
  if (!SMTP.host || !SMTP.user || !SMTP.pass) return;
  const transporter = nodemailer.createTransport({
    host: SMTP.host,
    port: SMTP.port,
    secure: false,
    auth: { user: SMTP.user, pass: SMTP.pass }
  });
  await transporter.sendMail({ from: `Meetings <${SMTP.user}>`, to, subject, text });
}
