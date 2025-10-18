import { createContext, useContext, useMemo, useState } from 'react';

const C = createContext(null);
export function MeetingProvider({ children }){
  const [name, setName] = useState('');
  const value = useMemo(() => ({ name, setName }), [name]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
export function useMeeting(){
  const ctx = useContext(C);
  if (!ctx) throw new Error('useMeeting must be used within MeetingProvider');
  return ctx;
}
