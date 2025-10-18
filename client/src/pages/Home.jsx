import { useState } from 'react';
import { createMeeting } from '../api.js';

export default function Home(){
  const [title, setTitle] = useState('My Meeting');
  const [password, setPassword] = useState('');
  const [joinId, setJoinId] = useState('');

  async function onCreate(){
    const { meetingId } = await createMeeting(title, password || undefined);
    window.location.href = `/meet/${meetingId}?host=1`;
  }

  function onJoin(){
    if (joinId.trim()) window.location.href = `/meet/${joinId}`;
  }

  return (
    <div className="grid" style={{gridTemplateColumns:'2fr 1fr', gap:16}}>
      <div className="card">
        <h2>Create a Meeting</h2>
        <div className="grid">
          <input placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
          <input placeholder="Password (optional)" value={password} onChange={e=>setPassword(e.target.value)} />
          <button className="btn" onClick={onCreate}>Create</button>
        </div>
      </div>
      <div className="card">
        <h2>Join a Meeting</h2>
        <div className="grid">
          <input placeholder="Meeting ID" value={joinId} onChange={e=>setJoinId(e.target.value.toUpperCase())} />
          <button className="btn" onClick={onJoin}>Join</button>
        </div>
      </div>
    </div>
  );
}
