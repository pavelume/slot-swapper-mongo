import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Signup(){
  const [name,setName]=useState(''); const [email,setEmail]=useState(''); const [password,setPassword]=useState('');
  const nav = useNavigate();

  const submit = async e=>{
    e.preventDefault();
    try{
      const res = await fetch('http://localhost:4000/api/auth/signup', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ name, email, password })
      });
      const j = await res.json();
      if (!res.ok) throw j;
      localStorage.setItem('ss_token', j.token);
      nav('/dashboard');
    }catch(err){
      alert(err.error || err.message || 'Signup failed');
    }
  }

  return (
    <div>
      <h2>Sign up</h2>
      <form onSubmit={submit}>
        <div><input required placeholder="Name" value={name} onChange={e=>setName(e.target.value)} /></div>
        <div><input required placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} /></div>
        <div><input required type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} /></div>
        <button type="submit">Sign up</button>
      </form>
    </div>
  )
}
