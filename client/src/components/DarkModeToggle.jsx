import { useEffect, useState } from 'react';

export default function DarkModeToggle(){
  const [mode, setMode] = useState(() => localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    const root = document.documentElement;
    if (mode === 'light') root.classList.add('light'); else root.classList.remove('light');
    localStorage.setItem('theme', mode);
  }, [mode]);

  return (
    <button className="btn" onClick={() => setMode(mode === 'light' ? 'dark' : 'light')}>
      {mode === 'light' ? '🌙 Dark' : '☀️ Light'}
    </button>
  );
}
