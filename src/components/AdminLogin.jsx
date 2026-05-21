import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { Lock, Mail, AlertTriangle, ArrowLeft, Eye, EyeOff, MessageSquareCode } from 'lucide-react';

export default function AdminLogin({ onBack, onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const { data, error: loginError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password.trim(),
      });

      if (loginError) throw loginError;
      
      onLoginSuccess(data.session);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Invalid credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ width: '100%' }}>
      {/* Header / Navbar matching Screen 2 mobile layout */}
      <header className="app-header glass mobile-only-block" style={{ marginBottom: '20px' }}>
        <div className="logo-section">
          <div className="logo-icon">
            <Lock size={16} />
          </div>
          <span className="logo-text">Admin access</span>
        </div>
      </header>

      {/* Centered container on Desktop */}
      <div className="admin-login-desktop-overlay">
        <div className="login-card glass">
          <div style={{ textSelf: 'center', textAlign: 'center', marginBottom: '16px' }}>
            <div style={{ 
              width: '32px', 
              height: '32px', 
              borderRadius: '50%', 
              background: '#eeedfe', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              margin: '0 auto 8px' 
            }}>
              <Lock size={16} style={{ color: '#534ab7' }} />
            </div>
            <h2 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text-primary)', margin: '0 0 2px' }}>Admin sign in</h2>
            <p style={{ fontSize: '10px', color: 'var(--color-text-secondary)' }}>One account. No public sign-up.</p>
          </div>

          {error && (
            <div style={{ 
              background: '#FCEBEB', 
              border: '0.5px solid #F7C1C1', 
              borderRadius: 'var(--border-radius-md)', 
              padding: '6px 8px', 
              marginBottom: '12px', 
              display: 'flex', 
              gap: '6px', 
              alignItems: 'center' 
            }}>
              <AlertTriangle size={14} style={{ color: '#A32D2D', flexShrink: 0 }} />
              <span style={{ fontSize: '9px', color: '#A32D2D', fontWeight: 500 }}>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="email-input">Email</label>
              <input
                id="email-input"
                type="email"
                className="form-input"
                placeholder="admin@test.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label className="form-label" htmlFor="password-input">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="password-input"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                  style={{ paddingRight: '36px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ 
                    position: 'absolute', 
                    right: '10px', 
                    top: '50%', 
                    transform: 'translateY(-50%)', 
                    background: 'none', 
                    border: 'none', 
                    color: 'var(--color-text-secondary)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                  tabIndex="-1"
                >
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            <p className="annotation" style={{ marginBottom: '12px' }}>
              signInWithPassword() — no sign-up
            </p>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '8px' }}
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="divider" style={{ margin: '14px 0 10px' }}></div>
          
          <div style={{ textAlign: 'center' }}>
            <button 
              className="admin-link-btn" 
              onClick={onBack}
              style={{ fontSize: '10px', textDecoration: 'none' }}
            >
              <ArrowLeft size={12} /> Back to feedback form
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
