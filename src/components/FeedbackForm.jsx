import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { 
  Bug, 
  Lightbulb, 
  Heart, 
  MoreHorizontal, 
  Send, 
  CheckCircle2, 
  Lock, 
  Menu, 
  X,
  MessageSquareCode
} from 'lucide-react';

export default function FeedbackForm({ onShowLogin }) {
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState('bug');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    setLoading(true);
    setError(null);

    try {
      // Map display name to DB category standard (lowercase)
      const dbCategory = category.toLowerCase() === 'suggestion' ? 'idea' : category.toLowerCase();
      
      const { error: insertError } = await supabase
        .from('feedback')
        .insert([{ message: message.trim(), category: dbCategory }]);

      if (insertError) throw insertError;

      setSubmitted(true);
      setMessage('');
      setCategory('bug');
      
      // Auto reset success message after 5 seconds
      setTimeout(() => {
        setSubmitted(false);
      }, 5000);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to submit feedback. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ width: '100%' }}>
      {/* Header / Navbar matching Wireframe Screen 1 */}
      <header className="app-header glass">
        <div className="logo-section">
          <div className="logo-icon">
            <MessageSquareCode size={18} />
          </div>
          <span className="logo-text">Feedback Box</span>
        </div>
        
        {/* Desktop Links (≥768px) */}
        <div className="nav-links desktop-only-flex">
          <span className="nav-link" onClick={() => setCategory('bug')}>Home</span>
          <button className="btn btn-sm btn-outline" onClick={onShowLogin}>Admin sign in</button>
        </div>

        {/* Mobile Hamburger (<768px) */}
        <button 
          className="hamburger-icon mobile-only-block" 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </header>

      {/* Mobile dropdown menu */}
      {mobileMenuOpen && (
        <div className="mobile-dropdown glass" style={{ padding: '12px', borderRadius: 'var(--border-radius-md)', marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span className="nav-link" style={{ padding: '6px 0' }} onClick={() => { setMobileMenuOpen(false); }}>Home</span>
          <button className="btn btn-sm btn-outline" style={{ justifyContent: 'center' }} onClick={() => { setMobileMenuOpen(false); onShowLogin(); }}>Admin sign in</button>
        </div>
      )}

      {/* Form Container */}
      <div className="form-card glass">
        {submitted ? (
          <div style={{ textAlign: 'center', padding: '10px 0' }}>
            <div className="success-confirm" style={{ justifyContent: 'center', width: '100%' }}>
              <CheckCircle2 size={16} />
              <span>Submitted! Thank you.</span>
            </div>
            <p className="annotation" style={{ marginTop: '12px', textAlign: 'center' }}>
              Visual confirmation (R1)
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-header">
              <h2>Share your feedback</h2>
              <p>100% anonymous — no account needed.</p>
            </div>

            {error && (
              <div className="error-banner">
                <span>{error}</span>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Category</label>
              
              {/* Mobile category pills scroll list */}
              <div className="category-scroll-mobile">
                <span 
                  className={`pill ${category === 'bug' ? 'pill-active' : 'pill-cat'}`}
                  onClick={() => setCategory('bug')}
                >
                  Bug
                </span>
                <span 
                  className={`pill ${category === 'idea' ? 'pill-active' : 'pill-cat'}`}
                  onClick={() => setCategory('idea')}
                >
                  Suggestion
                </span>
                <span 
                  className={`pill ${category === 'praise' ? 'pill-active' : 'pill-cat'}`}
                  onClick={() => setCategory('praise')}
                >
                  Praise
                </span>
                <span 
                  className={`pill ${category === 'other' ? 'pill-active' : 'pill-cat'}`}
                  onClick={() => setCategory('other')}
                >
                  Other
                </span>
              </div>

              {/* Desktop 4-column category grid */}
              <div className="category-grid-desktop">
                <div 
                  className={`cat-grid-item ${category === 'bug' ? 'active' : ''}`}
                  onClick={() => setCategory('bug')}
                >
                  <Bug size={16} />
                  <span>Bug</span>
                </div>
                <div 
                  className={`cat-grid-item ${category === 'idea' ? 'active' : ''}`}
                  onClick={() => setCategory('idea')}
                >
                  <Lightbulb size={16} />
                  <span>Idea</span>
                </div>
                <div 
                  className={`cat-grid-item ${category === 'praise' ? 'active' : ''}`}
                  onClick={() => setCategory('praise')}
                >
                  <Heart size={16} />
                  <span>Praise</span>
                </div>
                <div 
                  className={`cat-grid-item ${category === 'other' ? 'active' : ''}`}
                  onClick={() => setCategory('other')}
                >
                  <MoreHorizontal size={16} />
                  <span>Other</span>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="message-input">Your message</label>
              <textarea
                id="message-input"
                className="form-textarea"
                placeholder="Share your thoughts, suggestions, or report issues here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                disabled={loading}
              />
            </div>
            
            <p className="annotation">Message + category required (R1)</p>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '12px' }}
              disabled={loading || !message.trim()}
            >
              {loading ? 'Submitting...' : 'Submit feedback'}
            </button>
          </form>
        )}
      </div>

      <div className="footer-nav">
        <p className="annotation" style={{ textAlign: 'center', border: 'none', margin: '0 0 4px' }}>
          Discreet admin link (R2)
        </p>
        <button className="admin-link-btn" onClick={onShowLogin}>
          Admin? <span style={{ textDecoration: 'underline', fontWeight: 600 }}>Sign in →</span>
        </button>
      </div>
    </div>
  );
}
