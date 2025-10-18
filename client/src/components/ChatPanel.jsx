import { useEffect, useRef, useState } from 'react';

export default function ChatPanel({ io, meetingId, name }){
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    const onMsg = (m) => setMsgs(x => [...x, m]);
    io.on('chat:message', onMsg);
    return () => { io.off('chat:message', onMsg); };
  }, [io]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior:'smooth' }); }, [msgs]);

  function send(){
    if (!text.trim()) return;
    io.emit('chat:message', { meetingId, name, text });
    setText('');
  }

  return (
    <div className="card">
      <h3>Chat</h3>
      <div className="chat">
        {msgs.map(m => <div key={m.id}><strong>{m.name}:</strong> {m.text}</div>)}
        <div ref={endRef} />
      </div>
      <div className="row" style={{marginTop:8}}>
        <input value={text} onChange={e=>setText(e.target.value)} placeholder="Type a message" />
        <button className="btn" onClick={send}>Send</button>
      </div>
    </div>
  );
}
