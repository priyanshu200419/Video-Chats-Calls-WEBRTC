import express from 'express';
import http from 'http';
import cors from 'cors';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import { PORT, CLIENT_ORIGIN, MONGO_URI } from './config.js';
import meetingRoutes from './routes/meeting.routes.js';
import scheduleRoutes from './routes/schedule.routes.js';
import { initSignaling } from './sockets/signaling.js';

const app = express();
app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

app.get('/', (_req, res) => res.json({ ok: true }));
app.use('/api/meeting', meetingRoutes);
app.use('/api/schedule', scheduleRoutes);

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: CLIENT_ORIGIN, methods: ['GET', 'POST'] } });
initSignaling(io);

mongoose.connect(MONGO_URI).then(() => {
  console.log('Mongo connected');
  server.listen(PORT, () => console.log(`Server on :${PORT}`));
});
