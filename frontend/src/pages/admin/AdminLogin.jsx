

import React, { useState } from 'react';
import AdminNavbar from './AdminNavbar';
import { API_BASE_URL } from '../../config/api.js';

const AdminLogin = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    if (!username.trim() || !password.trim()) {
      setError('Username and password are required.');
      return false;
    }
    if (username.length < 3) {
      setError('Username must be at least 3 characters.');
      return false;
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ username, password })
      });
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('admin_token', data.access_token);
        onLogin();
      } else {
        setError('Invalid username or password');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div style={{minHeight:'100vh',position:'relative',overflow:'hidden'}}>
      {/* Animated Gradient Background */}
      <div style={{
        position:'absolute',zIndex:0,top:0,left:0,width:'100%',height:'100%',
        background:'linear-gradient(120deg,#a1c4fd 0%,#c2e9fb 100%)',
        animation:'bgMove 10s ease-in-out infinite alternate',
        backgroundSize:'200% 200%'
      }} />
      <style>{`
        @keyframes bgMove {
          0% { background-position: 0% 50%; }
          100% { background-position: 100% 50%; }
        }
      `}</style>
      <div style={{position:'relative',zIndex:1}}>
        <AdminNavbar />
        <div className="container py-5 d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
          <form className="p-5 shadow-lg rounded-4 bg-white" style={{ minWidth: 340, maxWidth: 400 }} onSubmit={handleSubmit}>
            <h2 className="mb-4 text-center fw-bold" style={{letterSpacing:1}}>Admin Login</h2>
            {error && <div className="alert alert-danger text-center">{error}</div>}
            <div className="mb-3">
              <label className="form-label fw-semibold">Username</label>
              <input type="text" className="form-control form-control-lg" value={username} onChange={e => setUsername(e.target.value)} autoFocus required minLength={3} />
            </div>
            <div className="mb-3">
              <label className="form-label fw-semibold">Password</label>
              <input type="password" className="form-control form-control-lg" value={password} onChange={e => setPassword(e.target.value)} required minLength={4} />
            </div>
            <button className="btn btn-gradient-primary w-100 py-2 fw-bold" type="submit" disabled={loading} style={{background:'linear-gradient(90deg,#007bff,#00c6ff)',border:'none'}}>
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
