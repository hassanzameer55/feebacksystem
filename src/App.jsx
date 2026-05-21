import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import FeedbackForm from './components/FeedbackForm';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';
import { MessageSquareCode } from 'lucide-react';

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState('feedback-form'); // 'feedback-form', 'admin-login', 'admin-dashboard'

  useEffect(() => {
    // Check initial authentication session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) {
        setCurrentView('admin-dashboard');
      }
      setLoading(false);
    });

    // Listen for auth changes (sign in, sign out, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        setCurrentView('admin-dashboard');
      } else {
        // If logged out and on dashboard, redirect to home
        setCurrentView((prev) => prev === 'admin-dashboard' ? 'feedback-form' : prev);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLoginSuccess = (newSession) => {
    setSession(newSession);
    setCurrentView('admin-dashboard');
  };

  const handleLogout = () => {
    setSession(null);
    setCurrentView('feedback-form');
  };

  if (loading) {
    return (
      <div className="app-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '3px solid rgba(255,255,255,0.1)',
            borderTop: '3px solid var(--primary)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1rem'
          }} />
          <p style={{ fontSize: '0.9rem' }}>Initializing connection...</p>
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Background blobs for premium styling */}
      <div className="bg-blob blob-primary"></div>
      <div className="bg-blob blob-secondary"></div>



      {/* View router */}
      <main style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
        {currentView === 'feedback-form' && (
          <FeedbackForm onShowLogin={() => setCurrentView('admin-login')} />
        )}
        
        {currentView === 'admin-login' && (
          <AdminLogin 
            onBack={() => setCurrentView('feedback-form')} 
            onLoginSuccess={handleLoginSuccess}
          />
        )}
        
        {currentView === 'admin-dashboard' && (
          <AdminDashboard onLogout={handleLogout} />
        )}
      </main>
    </div>
  );
}
