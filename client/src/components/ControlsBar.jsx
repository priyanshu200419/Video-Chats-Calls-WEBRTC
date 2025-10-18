export default function ControlsBar({
  muted, setMuted, videoOff, setVideoOff, onShare, onLeave, onStartRec, onStopRec, recording
}){
  return (
    <div className="row card" style={{justifyContent:'space-between'}}>
      <div className="row">
        <button className="btn" onClick={()=>setMuted(!muted)}>{muted? 'Unmute' : 'Mute'}</button>
        <button className="btn" onClick={()=>setVideoOff(!videoOff)}>{videoOff? 'Start Video' : 'Stop Video'}</button>
        <button className="btn" onClick={onShare}>Share Screen</button>
      </div>
      <div className="row">
        {!recording && <button className="btn" onClick={onStartRec}>Start Rec</button>}
        {recording && <button className="btn" onClick={onStopRec}>Stop Rec</button>}
        <button className="btn" onClick={onLeave}>Leave</button>
      </div>
    </div>
  );
}
