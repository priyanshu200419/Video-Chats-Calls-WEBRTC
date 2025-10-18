import { Outlet, Link } from 'react-router-dom';
import DarkModeToggle from './components/DarkModeToggle.jsx';

export default function App(){
  return (
    <div className="grid" style={{padding: 20}}>
      <header className="row" style={{justifyContent:'space-between'}}>
        <div className="row" style={{gap:8}}>
          <span style={{fontWeight:800}}>WebRTC MERN</span>
          <span className="muted">video calls • chat • screenshare</span>
        </div>
        <nav className="row" style={{gap:8}}>
          <Link className="btn" to="/">Home</Link>
          <Link className="btn" to="/schedule">Schedule</Link>
        </nav>
        <div className="row" style={{gap:8}}>
          <DarkModeToggle />
        </div>
      </header>
      <Outlet />
    </div>
  );
}
