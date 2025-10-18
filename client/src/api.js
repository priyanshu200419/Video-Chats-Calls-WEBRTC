const API = import.meta.env.VITE_API || 'http://localhost:8080';

export async function createMeeting(title, password){
  const res = await fetch(`${API}/api/meeting/create`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ title, password })});
  return res.json();
}

export async function verifyMeeting(meetingId, password){
  const res = await fetch(`${API}/api/meeting/verify`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ meetingId, password })});
  return res.json();
}

export async function getMeeting(meetingId){
  const res = await fetch(`${API}/api/meeting/${meetingId}`);
  return res.json();
}

export async function scheduleMeeting(payload){
  const res = await fetch(`${API}/api/schedule`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload)});
  return res.json();
}

export async function myMeetings(email){
  const res = await fetch(`${API}/api/schedule/mine?email=${encodeURIComponent(email)}`);
  return res.json();
}

export async function upcomingMeetings(hours=48){
  const res = await fetch(`${API}/api/schedule/upcoming?hours=${hours}`);
  return res.json();
}
