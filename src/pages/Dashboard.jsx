import React, { useEffect, useState } from 'react';
import { authFetch } from '../api';

export default function Dashboard(){
  const [events, setEvents] = useState([]);
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  const load = async ()=> {
    try{
      const j = await authFetch('/events', { method: 'GET' });
      setEvents(j);
    }catch(err){ console.error(err); alert(err.error||err.message) }
  };

  useEffect(()=>{ load() }, []);

  const create = async e=>{
    e.preventDefault();
    try{
      await authFetch('/events', { method:'POST', body: JSON.stringify({ title, startTime, endTime }) });
      setTitle(''); setStartTime(''); setEndTime('');
      load();
    }catch(err){ alert(err.error||err.message) }
  };

  const toggleSwappable = async (ev) => {
    const newStatus = ev.status === 'SWAPPABLE' ? 'BUSY' : 'SWAPPABLE';
    try{
      await authFetch('/events/' + ev._id, { method:'PATCH', body: JSON.stringify({ status: newStatus }) });
      load();
    }catch(err){ alert(err.error||err.message) }
  };

  return (
    <div>
      <h2>Your Events</h2>
      <form onSubmit={create}>
        <input placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} required/>
        <input placeholder="Start (ISO)" value={startTime} onChange={e=>setStartTime(e.target.value)} required/>
        <input placeholder="End (ISO)" value={endTime} onChange={e=>setEndTime(e.target.value)} required/>
        <button type="submit">Create</button>
      </form>

      <ul>
        {events.map(ev=>(
          <li key={ev._id}>
            <strong>{ev.title}</strong> ({new Date(ev.startTime).toLocaleString()} - {new Date(ev.endTime).toLocaleString()})
            <br/> Status: {ev.status}
            <br/>
            <button onClick={()=>toggleSwappable(ev)}>{ev.status === 'SWAPPABLE' ? 'Unset Swappable' : 'Make Swappable'}</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
