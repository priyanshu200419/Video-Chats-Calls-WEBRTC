import { useState } from 'react';
import { myMeetings, scheduleMeeting } from '../api.js';

export default function Schedule(){
  const [title, setTitle] = useState('Team Sync');
  const [when, setWhen] = useState('');
  const [email, setEmail] = useState('');
  const [items, setItems] = useState([]);
  const [timezone, setTimezone] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [description, setDescription] = useState('');

  async function onSchedule(){
    if (!when || !email) return alert('Provide date/time and email');
    await scheduleMeeting({ title, when, creatorEmail: email, timezone, description });
    const list = await myMeetings(email);
    setItems(list);
  }

  return (
    <div className="grid" style={{gridTemplateColumns:'1fr 2fr', gap:16}}>
      <div className="card">
        <h2>Schedule a Meeting (Enhanced)</h2>
        <div className="grid">
          <input placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
          <input type="datetime-local" value={when} onChange={e=>setWhen(e.target.value)} />
          <input placeholder="Your Email" value={email} onChange={e=>setEmail(e.target.value)} />
          <input placeholder="Time Zone" value={timezone} onChange={e=>setTimezone(e.target.value)} />
          <input placeholder="Description (optional)" value={description} onChange={e=>setDescription(e.target.value)} />
          <button className="btn" onClick={onSchedule}>Schedule</button>
        </div>
      </div>
      <div className="card">
        <h2>My Meetings</h2>
        <div className="grid">
          {items.map(x => (
            <div key={x._id} className="card">
              <strong>{x.title}</strong>
              <div>{new Date(x.when).toLocaleString()}</div>
              <div><small>Zone: {x.timezone || 'UTC'}</small></div>
              <div>Meeting ID: <code>{x.meetingId}</code></div>
              {x.description && <div className="muted">{x.description}</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
