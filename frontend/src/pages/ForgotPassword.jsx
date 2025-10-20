import React, { useState } from 'react';
import API from '../api/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [err, setErr] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    setMessage('');
    try {
      const { data } = await API.post('/auth/forgot-password', { email });
      setMessage(data.message);
    } catch (error) {
      setErr(error?.response?.data?.message || 'Failed to send reset email');
    }
  };

  return (
    <div style={{
      display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f3f4f6'
    }}>
      <form onSubmit={handleSubmit} style={{
        background: 'white', padding: '30px', borderRadius: '10px', boxShadow: '0 0 15px rgba(0,0,0,0.1)', width: '100%', maxWidth: '400px'
      }}>
        <h3 style={{ textAlign: 'center', fontSize: '24px', marginBottom: '20px' }}>Forgot Password</h3>
        <input
          type="email"
          placeholder="Enter your registered email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ccc', borderRadius: '6px'
          }}
          required
        />
        <button
          type="submit"
          style={{
            width: '100%', padding: '12px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer'
          }}
        >
          Send Reset Link
        </button>
        {message && <div style={{ color: 'green', marginTop: '10px' }}>{message}</div>}
        {err && <div style={{ color: 'red', marginTop: '10px' }}>{err}</div>}
      </form>
    </div>
  );
}
