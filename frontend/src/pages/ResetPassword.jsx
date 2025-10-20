import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/api';
import { FiEye, FiEyeOff } from 'react-icons/fi';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [strength, setStrength] = useState({ label: '', color: '', score: 0 });

  // Function to check password strength
  const checkStrength = (pwd) => {
    let score = 0;
    if (pwd.length >= 6) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    let label = '', color = '';
    switch (score) {
      case 0:
      case 1:
        label = 'Very Weak';
        color = 'red';
        break;
      case 2:
        label = 'Weak';
        color = 'orange';
        break;
      case 3:
        label = 'Good';
        color = 'blue';
        break;
      case 4:
        label = 'Strong';
        color = 'green';
        break;
      default:
        label = '';
    }
    setStrength({ label, color, score });
  };

  useEffect(() => {
    checkStrength(password);
  }, [password]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');

    // Prevent submission if password is weak
    if (strength.score < 3) {
      setErr('Password is too weak. Make it stronger.');
      return;
    }

    try {
      const { data } = await API.post(`/auth/reset-password/${token}`, { password });
      setMsg(data.message);
      setTimeout(() => navigate('/login'), 2000);
    } catch (error) {
      setErr(error?.response?.data?.message || 'Failed to reset password');
    }
  };

  return (
    <div style={{
      display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f3f4f6'
    }}>
      <form onSubmit={handleSubmit} style={{
        background: 'white', padding: '30px', borderRadius: '10px', boxShadow: '0 0 15px rgba(0,0,0,0.1)', width: '100%', maxWidth: '400px'
      }}>
        <h3 style={{ textAlign: 'center', fontSize: '24px', marginBottom: '20px' }}>Reset Password</h3>

        <div style={{ position: 'relative', marginBottom: '8px' }}>
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter new password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{
              width: '100%', padding: '12px', border: '1px solid #ccc', borderRadius: '6px', paddingRight: '40px'
            }}
            required
          />
          <span
            onClick={() => setShowPassword(!showPassword)}
            style={{
              position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer'
            }}
          >
            {showPassword ? <FiEyeOff /> : <FiEye />}
          </span>
        </div>

        {/* Password Strength Indicator */}
        {password && (
          <div style={{ color: strength.color, marginBottom: '10px', fontWeight: 'bold' }}>
            {strength.label} {strength.score < 3 && '(Too weak)'}
          </div>
        )}

        <button
          type="submit"
          style={{
            width: '100%', padding: '12px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer'
          }}
        >
          Reset Password
        </button>

        {msg && <div style={{ color: 'green', marginTop: '10px' }}>{msg}</div>}
        {err && <div style={{ color: 'red', marginTop: '10px' }}>{err}</div>}
      </form>
    </div>
  );
}
