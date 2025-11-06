import React, { useEffect, useState } from 'react';
import { authFetch } from '../api';

export default function Marketplace(){
  const [slots, setSlots] = useState([]);
  const [mySwappables, setMySwappables] = useState([]);
  const [selectedTheir, setSelectedTheir] = useState(null);
  const [selectedMy, setSelectedMy] = useState(null);

  const load = async ()=> {
    try{
      const s = await authFetch('/swappable-slots', { method:'GET' });
      setSlots(s);
      const mine = await authFetch('/events', { method: 'GET' });
      setMySwappables(mine.filter(ev=>ev.status==='SWAPPABLE'));
    }catch(err){ console.error(err); alert(err.error||err.message) }
  };

  useEffect(()=>{ load() }, []);

  const requestSwap = async ()=>{
    if(!selectedTheir || !selectedMy) return alert('choose both');
    try{
      await authFetch('/swap-request', { method:'POST', body: JSON.stringify({ mySlotId: selectedMy, theirSlotId: selectedTheir }) });
      alert('Requested swap');
      setSelectedTheir(null); setSelectedMy(null);
      load();
    }catch(err){ alert(err.error||err.message) }
  };

  return (
    <div>
      <h2>Marketplace</h2>
      <div style={{display:'flex', gap:20}}>
        <div>
          <h3>Available slots</h3>
          <ul>
            {slots.map(s=>(
              <li key={s._id}>
                <input type="radio" name="their" checked={selectedTheir===s._id} onChange={()=>setSelectedTheir(s._id)} />
                <strong>{s.title}</strong> by {s.owner.name}<br/>
                {new Date(s.startTime).toLocaleString()} - {new Date(s.endTime).toLocaleString()}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Your swappable slots</h3>
          <ul>
            {mySwappables.map(m=>(
              <li key={m._id}>
                <input type="radio" name="my" checked={selectedMy===m._id} onChange={()=>setSelectedMy(m._id)} />
                <strong>{m.title}</strong><br/>
                {new Date(m.startTime).toLocaleString()} - {new Date(m.endTime).toLocaleString()}
              </li>
            ))}
          </ul>
          <button onClick={requestSwap}>Request Swap</button>
        </div>
      </div>
    </div>
  )
}
