import React from 'react'
import { Outlet, Link } from 'react-router-dom'

export default function App(){
  const token = localStorage.getItem('ss_token')
  return (
    <div className="app">
      <nav style={{padding:12, borderBottom:'1px solid #ddd'}}>
        <Link to="/dashboard">Dashboard</Link> | {' '}
        <Link to="/marketplace">Marketplace</Link> | {' '}
        <Link to="/requests">Requests</Link> | {' '}
        {token ? <button onClick={()=>{ localStorage.removeItem('ss_token'); window.location.href='/login' }}>Logout</button> : <Link to="/login">Login</Link>}
      </nav>
      <div style={{padding:12}}>
        <Outlet />
      </div>
    </div>
  )
}
