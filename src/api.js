const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export async function authFetch(url, opts = {}) {
  const token = localStorage.getItem('ss_token');
  opts.headers = {
    'Content-Type': 'application/json',
    ...(opts.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
  const res = await fetch(API_URL + url, opts);
  if (!res.ok) {
    const err = await res.json().catch(()=>({ error: res.statusText }));
    throw err;
  }
  return res.json();
}
