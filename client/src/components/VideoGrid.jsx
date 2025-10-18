import ParticipantTile from './ParticipantTile.jsx';

export default function VideoGrid({ local, remotes }){
  return (
    <div className="grid" style={{gridTemplateColumns:'repeat(auto-fit, minmax(260px,1fr))'}}>
      {local && <ParticipantTile id="You" stream={local} />}
      {Array.from(remotes).map(([id, stream]) => (
        <ParticipantTile key={id} id={id} stream={stream} />
      ))}
    </div>
  );
}
