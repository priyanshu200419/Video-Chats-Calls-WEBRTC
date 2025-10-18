export default function ParticipantTile({ id, stream, muted, videoOff }){
  return (
    <div className={`card ${muted? 'muted':''}`}>
      <video playsInline autoPlay ref={el => el && (el.srcObject = stream)} muted={muted} />
      <div style={{marginTop:8, display:'flex', justifyContent:'space-between'}}>
        <strong>{(id || '').toString().slice(0,6)}</strong>
        <span>{muted? '🔇':''}{videoOff? '📷✖':''}</span>
      </div>
    </div>
  );
}
