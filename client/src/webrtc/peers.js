import { io } from 'socket.io-client';

export class PeersManager {
  constructor(serverUrl){
    this.pcMap = new Map();
    this.server = io(serverUrl, { transports:['websocket'] });
    this.local = null;
    this.onRemoteTrack = null;
    this.onPeerLeft = null;
  }

  attachSocketHandlers(){
    this.server.on('webrtc:offer', async ({ from, sdp }) => {
      const pc = this.ensurePeer(from);
      await pc.setRemoteDescription(new RTCSessionDescription(sdp));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      this.server.emit('webrtc:answer', { targetId: from, sdp: pc.localDescription });
    });
    this.server.on('webrtc:answer', async ({ from, sdp }) => {
      const pc = this.pcMap.get(from);
      if (pc) await pc.setRemoteDescription(new RTCSessionDescription(sdp));
    });
    this.server.on('webrtc:ice', async ({ from, candidate }) => {
      const pc = this.pcMap.get(from);
      if (pc && candidate) await pc.addIceCandidate(candidate);
    });
    this.server.on('participant:left', ({ socketId }) => {
      const pc = this.pcMap.get(socketId);
      if (pc) pc.close();
      this.pcMap.delete(socketId);
      if (this.onPeerLeft) this.onPeerLeft(socketId);
    });
  }

  setLocalStream(stream){
    this.local = stream;
  }

  ensurePeer(id){
    let pc = this.pcMap.get(id);
    if (pc) return pc;

    pc = new RTCPeerConnection({
      iceServers: [ { urls: 'stun:stun.l.google.com:19302' } ]
    });

    if (this.local) this.local.getTracks().forEach(t => pc.addTrack(t, this.local));

    pc.onicecandidate = (e) => {
      if (e.candidate) this.server.emit('webrtc:ice', { targetId: id, candidate: e.candidate });
    };
    pc.ontrack = (e) => {
      const stream = e.streams[0];
      if (this.onRemoteTrack) this.onRemoteTrack(id, stream);
    };

    this.pcMap.set(id, pc);
    return pc;
  }

  async callPeer(id){
    const pc = this.ensurePeer(id);
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    this.server.emit('webrtc:offer', { targetId: id, sdp: pc.localDescription });
  }
}
