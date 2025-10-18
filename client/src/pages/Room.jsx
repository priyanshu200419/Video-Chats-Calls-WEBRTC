import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { getMeeting, verifyMeeting } from '../api.js';
import { PeersManager } from '../webrtc/peers.js';
import { getDisplay, getUserMedia } from '../webrtc/media.js';
import VideoGrid from '../components/VideoGrid.jsx';
import ChatPanel from '../components/ChatPanel.jsx';
import ControlsBar from '../components/ControlsBar.jsx';
import { saveAs } from '../utils/saveFile.js';

const API = import.meta.env.VITE_API || 'http://localhost:8080';

let mediaRecorderRef = null;
let recordedChunksRef = [];

export default function Room(){
  const { meetingId } = useParams();
  const [sp] = useSearchParams();
  const host = sp.get('host') === '1';

  const [name, setName] = useState('');
  const [pwd, setPwd] = useState('');

  const [local, setLocal] = useState(null);
  const [remotes, setRemotes] = useState(new Map());
  const [muted, setMuted] = useState(false);
  const [videoOff, setVideoOff] = useState(false);
  const [recording, setRecording] = useState(false);

  const pm = useMemo(()=> new PeersManager(API), []);

  useEffect(() => { pm.attachSocketHandlers(); }, [pm]);

  useEffect(() => {
    const run = async () => {
      if (!meetingId) return;
      const info = await getMeeting(meetingId);
      if (info.hasPassword && !pwd) return; // wait for user input

      if (info.hasPassword) await verifyMeeting(meetingId, pwd);

      const stream = await getUserMedia();
      setLocal(stream);
      pm.setLocalStream(stream);

      if (host) pm.server.emit('meeting:create:host', { meetingId, name: name || 'Host' });
      pm.server.emit('meeting:join', { meetingId, name: name || 'Guest' });

      pm.server.on('meeting:joined', ({ peers }) => {
        peers.forEach(id => pm.callPeer(id));
      });
      pm.server.on('participant:joined', ({ socketId }) => pm.callPeer(socketId));

      pm.onRemoteTrack = (id, stream) => {
        setRemotes(prev => new Map(prev).set(id, stream));
      };
      pm.onPeerLeft = (id) => setRemotes(prev => { const m = new Map(prev); m.delete(id); return m; });
    };
    run();
  }, [meetingId, pwd, name, host, pm]);

  useEffect(() => {
    if (local) local.getAudioTracks().forEach(t => t.enabled = !muted);
  }, [muted, local]);

  useEffect(() => {
    if (local) local.getVideoTracks().forEach(t => t.enabled = !videoOff);
  }, [videoOff, local]);

  async function share(){
    const display = await getDisplay();
    const sender = findVideoSender();
    if (sender) sender.replaceTrack(display.getVideoTracks()[0]);
  }

  function findVideoSender(){
    for (const pc of pm.pcMap.values()){
      const s = pc.getSenders().find(s => s.track && s.track.kind === 'video');
      if (s) return s;
    }
    return null;
  }

  async function startRecording(){
    if (!local && remotes.size === 0) return alert('Need at least one stream to record');
    const mix = new MediaStream();

    // Choose a primary video track (remote preferred)
    const firstRemote = remotes.values().next().value;
    const videoSource = firstRemote || local;
    if (videoSource && videoSource.getVideoTracks()[0]) mix.addTrack(videoSource.getVideoTracks()[0]);

    // Mix audio tracks
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    const dest = ac.createMediaStreamDestination();
    const addAudio = (s) => { if (!s) return; const t = s.getAudioTracks(); if (!t || t.length===0) return; const src = ac.createMediaStreamSource(s); src.connect(dest); };
    addAudio(local);
    remotes.forEach(s => addAudio(s));

    if (dest.stream.getAudioTracks()[0]) mix.addTrack(dest.stream.getAudioTracks()[0]);

    const mr = new MediaRecorder(mix, { mimeType: 'video/webm;codecs=vp9,opus' });
    mediaRecorderRef = mr; recordedChunksRef = [];
    mr.ondataavailable = e => { if (e.data && e.data.size) recordedChunksRef.push(e.data); };
    mr.onstop = () => { const blob = new Blob(recordedChunksRef, { type:'video/webm' }); const ts = new Date().toISOString().replace(/[:.]/g,'-'); saveAs(blob, `meeting-${meetingId}-${ts}.webm`); setRecording(false); };
    mr.start(1000); setRecording(true);
  }

  function stopRecording(){ if (mediaRecorderRef && mediaRecorderRef.state !== 'inactive') mediaRecorderRef.stop(); }

  function leave(){
    pm.server.disconnect();
    window.location.href = '/';
  }

  if (!meetingId) return null;

  return (
    <div className="grid" style={{gridTemplateColumns:'2fr 1fr', gap:16}}>
      <div className="grid" style={{gap:16}}>
        <div className="card row" style={{gap:8}}>
          <input placeholder="Your name" value={name} onChange={e=>setName(e.target.value)} />
          <input placeholder="Password (if any)" value={pwd} onChange={e=>setPwd(e.target.value)} />
        </div>
        <VideoGrid local={local} remotes={remotes} />
        <ControlsBar
          muted={muted} setMuted={setMuted}
          videoOff={videoOff} setVideoOff={setVideoOff}
          onShare={share} onLeave={leave}
          onStartRec={startRecording} onStopRec={stopRecording} recording={recording}
        />
      </div>
      <ChatPanel io={pm.server} meetingId={meetingId} name={name || 'Guest'} />
    </div>
  );
}
