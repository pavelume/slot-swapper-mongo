import React, { useEffect, useState } from 'react';
import { authFetch } from '../api';

export default function Requests(){
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);

  const load = async ()=> {
    try{
      const j = await authFetch('/swap-requests', { method: 'GET' });
      setIncoming(j.incoming);
      setOutgoing(j.outgoing);
    }catch(err){ console.error(err); alert(err.error||err.message) }
  };

  useEffect(()=>{ load() }, []);

  const respond = async (id, accept) => {
    try{
      await authFetch('/swap-response/' + id, { method: 'POST', body: JSON.stringify({ accept }) });
      load();
    }catch(err){ alert(err.error||err.message) }
  };

  return (
    <div>
      <h2>Incoming Requests</h2>
      <ul>
        {incoming.map(r=>(
          <li key={r._id}>
            From: {r.sender.name || r.sender.email} - offering their "{r.theirSlot.title}" for your "{r.mySlot.title}"<br/>
            Status: {r.status}
            <br/>
            {r.status==='PENDING' && <>
              <button onClick={()=>respond(r._id, true)}>Accept</button>
              <button onClick={()=>respond(r._id, false)}>Reject</button>
            </>}
          </li>
        ))}
      </ul>

      <h2>Outgoing Requests</h2>
      <ul>
        {outgoing.map(r=>(
          <li key={r._id}>
            To: {r.receiver.name || r.receiver.email} - your "{r.mySlot.title}" for their "{r.theirSlot.title}"<br/>
            Status: {r.status}
          </li>
        ))}
      </ul>
    </div>
  )
}
