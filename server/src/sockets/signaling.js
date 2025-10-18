import { Meeting } from '../models/Meeting.js';
import { MEETING_WAITING_ROOM } from '../config.js';

export function initSignaling(io) {
  io.on('connection', (socket) => {
    socket.on('meeting:create:host', async ({ meetingId, name }) => {
      await Meeting.updateOne({ meetingId }, { $set: { hostSocketId: socket.id } }, { upsert: false });
      socket.join(meetingId);
      io.to(socket.id).emit('meeting:host:ready');
    });

    socket.on('meeting:join', async ({ meetingId, name }) => {
      const doc = await Meeting.findOne({ meetingId });
      if (!doc) return socket.emit('error', 'Meeting not found');

      const hostId = doc.hostSocketId;
      if (MEETING_WAITING_ROOM && hostId && hostId !== socket.id) {
        await Meeting.updateOne({ meetingId }, { $push: { waitingRoom: { socketId: socket.id, name } } });
        io.to(hostId).emit('waiting-room:join-request', { socketId: socket.id, name });
        return;
      }

      socket.join(meetingId);
      await Meeting.updateOne({ meetingId }, { $push: { participants: { socketId: socket.id, name } } });
      socket.to(meetingId).emit('participant:joined', { socketId: socket.id, name });
      io.to(socket.id).emit('meeting:joined', { peers: getPeers(io, meetingId, socket.id) });
    });

    socket.on('waiting-room:approve', async ({ meetingId, targetId, name }) => {
      const room = io.sockets.adapter.rooms.get(meetingId);
      if (!room) return;
      io.sockets.sockets.get(targetId)?.join(meetingId);
      await Meeting.updateOne({ meetingId }, {
        $pull: { waitingRoom: { socketId: targetId } },
        $push: { participants: { socketId: targetId, name } }
      });
      io.to(meetingId).emit('participant:joined', { socketId: targetId, name });
      io.to(targetId).emit('meeting:joined', { peers: getPeers(io, meetingId, targetId) });
    });

    // WebRTC relay
    socket.on('webrtc:offer', ({ targetId, sdp }) => io.to(targetId).emit('webrtc:offer', { from: socket.id, sdp }));
    socket.on('webrtc:answer', ({ targetId, sdp }) => io.to(targetId).emit('webrtc:answer', { from: socket.id, sdp }));
    socket.on('webrtc:ice', ({ targetId, candidate }) => io.to(targetId).emit('webrtc:ice', { from: socket.id, candidate }));

    // Chat
    socket.on('chat:message', ({ meetingId, name, text }) => io.to(meetingId).emit('chat:message', { id: cryptoRandom(), name, text, at: Date.now() }));

    // Admin commands
    socket.on('admin:command', ({ meetingId, targetId, action }) => {
      io.to(targetId).emit('admin:command', { action });
    });

    socket.on('disconnecting', async () => {
      for (const meetingId of socket.rooms) {
        if (meetingId === socket.id) continue;
        await Meeting.updateOne({ meetingId }, { $pull: { participants: { socketId: socket.id }, waitingRoom: { socketId: socket.id } } });
        socket.to(meetingId).emit('participant:left', { socketId: socket.id });
      }
    });
  });
}

function getPeers(io, meetingId, exclude) {
  const room = io.sockets.adapter.rooms.get(meetingId);
  if (!room) return [];
  return Array.from(room).filter(id => id !== exclude);
}

function cryptoRandom() { return Math.random().toString(36).slice(2); }
