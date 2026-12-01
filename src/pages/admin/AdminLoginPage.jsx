import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthService } from '../../data/auth.js';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    try {
      AuthService.login(email, password);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed.');
    }
  };

  return (
    <div style={{ padding: '80px 20px', maxWidth: '440px', margin: '0 auto' }}>
      <Link to="/" className="text-link" style={{ display: 'inline-block', marginBottom: '28px', fontSize: '10px' }}>
        ← Back to site
      </Link>

      <div style={{ backgroundColor: '#141115', border: '1px solid var(--line)', borderRadius: '8px', padding: '36px' }}>
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <span className="wordmark">BLACKPINK CRAVE</span>
          <span style={{ fontSize: '10px', letterSpacing: '.18em', color: 'var(--pink)', textTransform: 'uppercase', display: 'block', marginTop: '8px', fontWeight: 700 }}>
            ADMIN PAGE
          </span>
        </div>

        {error && (
          <div style={{ padding: '10px 14px', backgroundColor: 'rgba(239, 68, 68, 0.15)', border: '1px solid #f87171', color: '#f87171', fontSize: '12px', borderRadius: '4px', marginBottom: '18px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '10px', letterSpacing: '.12em', color: '#c9bfc6', marginBottom: '6px', textTransform: 'uppercase', fontWeight: 600 }}>
              EMAIL
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email"
              style={{
                width: '100%',
                padding: '10px 12px',
                background: '#1b151c',
                border: '1px solid #362933',
                borderRadius: '4px',
                color: '#fff',
                fontSize: '13px',
                outline: 0
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '10px', letterSpacing: '.12em', color: '#c9bfc6', marginBottom: '6px', textTransform: 'uppercase', fontWeight: 600 }}>
              PASSWORD
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              style={{
                width: '100%',
                padding: '10px 12px',
                background: '#1b151c',
                border: '1px solid #362933',
                borderRadius: '4px',
                color: '#fff',
                fontSize: '13px',
                outline: 0
              }}
            />
          </div>

          <button type="submit" className="button button-pink" style={{ justifyContent: 'center', marginTop: '6px' }}>
            Enter Admin Page <span>↗</span>
          </button>
        </form>
      </div>
    </div>
  );
}
