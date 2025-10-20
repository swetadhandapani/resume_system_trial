import React, { useState } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import API from '../api/api';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();

    try {
      const { data } = await API.post('/auth/login', { email, password });

      // ✅ Successful login response should contain token
      if (data?.token) {
        localStorage.setItem('userInfo', JSON.stringify(data));
        toast.success('Login successful! Redirecting...', { position: 'top-center' });

        setTimeout(() => {
          onLogin?.(data);
          navigate('/dashboard'); // 🔁 change to your desired route
        }, 1500);
      } else {
        toast.error('Unexpected response from server', { position: 'top-center' });
      }
    } catch (err) {
      const message = err?.response?.data?.message || 'Login failed';
      toast.error(message, { position: 'top-center' });
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: '#f3f4f6',
      }}
    >
      <form
        onSubmit={submit}
        style={{
          background: 'white',
          padding: '30px',
          borderRadius: '10px',
          boxShadow: '0 0 15px rgba(0,0,0,0.1)',
          width: '100%',
          maxWidth: '400px',
        }}
      >
        <h3 style={{ textAlign: 'center', fontSize: '24px', marginBottom: '20px' }}>
          Login
        </h3>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            width: '100%',
            padding: '12px',
            marginBottom: '15px',
            border: '1px solid #ccc',
            borderRadius: '6px',
          }}
          required
        />

        <div style={{ position: 'relative', marginBottom: '15px' }}>
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{
              width: '100%',
              padding: '12px',
              border: '1px solid #ccc',
              borderRadius: '6px',
              paddingRight: '40px',
            }}
            required
          />
          <span
            onClick={() => setShowPassword(!showPassword)}
            style={{
              position: 'absolute',
              right: '10px',
              top: '50%',
              transform: 'translateY(-50%)',
              cursor: 'pointer',
            }}
          >
            {showPassword ? <FiEyeOff /> : <FiEye />}
          </span>
        </div>

        <button
          type="submit"
          style={{
            width: '100%',
            padding: '12px',
            background: '#2563eb',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 'bold',
          }}
        >
          Login
        </button>

        <div style={{ textAlign: 'right', marginTop: '10px' }}>
          <button
            type="button"
            onClick={() => navigate('/forgot-password')}
            style={{
              background: 'none',
              border: 'none',
              color: '#2563eb',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            Forgot Password?
          </button>
        </div>
      </form>

      {/* ✅ Toast container for all notifications */}
      <ToastContainer />
    </div>
  );
}
