import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import FeedbackCard from './FeedbackCard';
import { 
  LogOut, 
  Layers, 
  Clock, 
  CheckSquare, 
  Filter, 
  MessageSquare, 
  Radio, 
  Trash2,
  X,
  MessageSquareCode,
  Sparkles
} from 'lucide-react';

export default function AdminDashboard({ onLogout }) {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all'); // all, pending, reviewed
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  
  // State for Screen 4 Delete Confirmation Modal
  const [feedbackToDelete, setFeedbackToDelete] = useState(null);

  // Fetch initial feedback
  const fetchFeedback = async () => {
    try {
      const { data, error } = await supabase
        .from('feedback')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setFeedbacks(data || []);
    } catch (err) {
      console.error('Error fetching feedback:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();

    // Subscribe to realtime changes on the feedback table
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'feedback' },
        (payload) => {
          console.log('Realtime change received:', payload);
          
          if (payload.eventType === 'INSERT') {
            setFeedbacks((prev) => [payload.new, ...prev]);
            setToastMessage(`New feedback in "${payload.new.category}"!`);
            setShowToast(true);
            setTimeout(() => setShowToast(false), 4000);
          } 
          else if (payload.eventType === 'UPDATE') {
            setFeedbacks((prev) => 
              prev.map((item) => (item.id === payload.new.id ? payload.new : item))
            );
          } 
          else if (payload.eventType === 'DELETE') {
            setFeedbacks((prev) => prev.filter((item) => item.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Update reviewed status in Supabase
  const handleToggleReviewed = async (id, isReviewed) => {
    try {
      const { error } = await supabase
        .from('feedback')
        .update({ is_reviewed: isReviewed })
        .eq('id', id);

      if (error) throw error;
      
      // Update local state immediately
      setFeedbacks((prev) =>
        prev.map((item) => (item.id === id ? { ...item, is_reviewed: isReviewed } : item))
      );
    } catch (err) {
      console.error('Error updating review status:', err.message);
    }
  };

  // Confirm and delete feedback row in Supabase
  const handleConfirmDelete = async () => {
    if (!feedbackToDelete) return;
    const id = feedbackToDelete.id;
    
    try {
      const { error } = await supabase
        .from('feedback')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      // Update local state immediately
      setFeedbacks((prev) => prev.filter((item) => item.id !== id));
      setFeedbackToDelete(null);
    } catch (err) {
      console.error('Error deleting feedback:', err.message);
    }
  };

  // Sign out handle
  const handleSignOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      onLogout();
    } catch (err) {
      console.error('Error logging out:', err.message);
    }
  };

  // Calculate statistics
  const totalCount = feedbacks.length;
  const pendingCount = feedbacks.filter((f) => !f.is_reviewed).length;
  const reviewedCount = feedbacks.filter((f) => f.is_reviewed).length;

  // Filter feedback
  const filteredFeedbacks = feedbacks.filter((feedback) => {
    const matchesCategory = categoryFilter === 'all' || feedback.category.toLowerCase() === categoryFilter.toLowerCase();
    
    let matchesStatus = true;
    if (statusFilter === 'pending') {
      matchesStatus = !feedback.is_reviewed;
    } else if (statusFilter === 'reviewed') {
      matchesStatus = feedback.is_reviewed;
    }

    return matchesCategory && matchesStatus;
  });

  return (
    <div style={{ width: '100%' }}>
      {/* Header / Navbar matching Screen 3 */}
      <header className="app-header glass" style={{ marginBottom: '20px' }}>
        <div className="logo-section">
          <div className="logo-icon">
            <MessageSquareCode size={18} />
          </div>
          <span className="logo-text desktop-only-block">Admin dashboard</span>
          <span className="logo-text mobile-only-block">Dashboard</span>
        </div>
        
        <div className="nav-right" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Live replication indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: 500 }}>
            <span className="realtime-pulse"></span>
            <span className="desktop-only-block" style={{ color: 'var(--color-text-secondary)' }}>Live</span>
          </div>
          
          <span className="desktop-only-block" style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>
            admin@test.com
          </span>
          
          <button className="btn btn-sm" onClick={handleSignOut}>
            <LogOut size={12} />
            <span>Sign out</span>
          </button>
        </div>
      </header>

      {/* Sidebar + Main Layout Container */}
      <div className="desktop-dashboard-layout">
        
        {/* Desktop Sidebar (Left side, hidden on mobile) */}
        <aside className="dashboard-sidebar">
          <p className="sidebar-title">Filters</p>
          
          <div style={{ marginTop: '10px' }}>
            <p className="sidebar-section-lbl">Status</p>
            <div className="sidebar-pills-list">
              <span 
                className={`pill ${statusFilter === 'all' ? 'pill-active' : 'pill-cat'}`}
                onClick={() => setStatusFilter('all')}
              >
                All
              </span>
              <span 
                className={`pill ${statusFilter === 'pending' ? 'pill-active' : 'pill-cat'}`}
                onClick={() => setStatusFilter('pending')}
              >
                Pending
              </span>
              <span 
                className={`pill ${statusFilter === 'reviewed' ? 'pill-active' : 'pill-cat'}`}
                onClick={() => setStatusFilter('reviewed')}
              >
                Reviewed
              </span>
            </div>
          </div>

          <div style={{ marginTop: '16px' }}>
            <p className="sidebar-section-lbl">Category</p>
            <div className="sidebar-pills-list">
              <span 
                className={`pill ${categoryFilter === 'all' ? 'pill-active' : 'pill-cat'}`}
                onClick={() => setCategoryFilter('all')}
              >
                All
              </span>
              <span 
                className={`pill ${categoryFilter === 'bug' ? 'pill-active' : 'pill-cat'}`}
                onClick={() => setCategoryFilter('bug')}
              >
                Bug
              </span>
              <span 
                className={`pill ${categoryFilter === 'idea' ? 'pill-active' : 'pill-cat'}`}
                onClick={() => setCategoryFilter('idea')}
              >
                Idea
              </span>
              <span 
                className={`pill ${categoryFilter === 'praise' ? 'pill-active' : 'pill-cat'}`}
                onClick={() => setCategoryFilter('praise')}
              >
                Praise
              </span>
              <span 
                className={`pill ${categoryFilter === 'other' ? 'pill-active' : 'pill-cat'}`}
                onClick={() => setCategoryFilter('other')}
              >
                Other
              </span>
            </div>
          </div>
        </aside>

        {/* Dashboard Main Area */}
        <main className="dashboard-main">
          
          {/* Stats Grid Widget */}
          <div className="stats-row">
            <div className="stat-c">
              <div className="stat-n">{totalCount}</div>
              <div className="stat-l">Total submissions</div>
            </div>
            
            <div className="stat-c">
              <div className="stat-n" style={{ color: '#854f0b' }}>{pendingCount}</div>
              <div className="stat-l">Pending</div>
            </div>

            <div className="stat-c">
              <div className="stat-n" style={{ color: '#3b6d11' }}>{reviewedCount}</div>
              <div className="stat-l">Reviewed</div>
            </div>
          </div>

          {/* Real-time pulse bar banner */}
          <div className="realtime-bar">
            <Radio size={12} className="realtime-pulse" style={{ background: 'none' }} />
            <span className="desktop-only-block">New submissions appear live — Supabase Realtime (R6)</span>
            <span className="mobile-only-block">Live — Supabase Realtime active</span>
          </div>

          {/* Mobile Filter Pill scrolling container */}
          <div className="mobile-filter-bar mobile-only-block">
            <div className="category-scroll-mobile">
              <span 
                className={`pill ${(statusFilter === 'all' && categoryFilter === 'all') ? 'pill-active' : 'pill-cat'}`}
                onClick={() => { setStatusFilter('all'); setCategoryFilter('all'); }}
              >
                All
              </span>
              <span 
                className={`pill ${statusFilter === 'pending' ? 'pill-active' : 'pill-cat'}`}
                onClick={() => setStatusFilter('pending')}
              >
                Pending
              </span>
              <span 
                className={`pill ${statusFilter === 'reviewed' ? 'pill-active' : 'pill-cat'}`}
                onClick={() => setStatusFilter('reviewed')}
              >
                Reviewed
              </span>
              <span 
                className={`pill ${categoryFilter === 'bug' ? 'pill-active' : 'pill-cat'}`}
                onClick={() => setCategoryFilter('bug')}
              >
                Bug
              </span>
              <span 
                className={`pill ${categoryFilter === 'idea' ? 'pill-active' : 'pill-cat'}`}
                onClick={() => setCategoryFilter('idea')}
              >
                Idea
              </span>
              <span 
                className={`pill ${categoryFilter === 'praise' ? 'pill-active' : 'pill-cat'}`}
                onClick={() => setCategoryFilter('praise')}
              >
                Praise
              </span>
              <span 
                className={`pill ${categoryFilter === 'other' ? 'pill-active' : 'pill-cat'}`}
                onClick={() => setCategoryFilter('other')}
              >
                Other
              </span>
            </div>
            <p className="annotation" style={{ marginTop: '6px' }}>Filters scroll horizontally on mobile (R3)</p>
          </div>

          <p className="section-head">Submissions — newest first</p>

          {/* Feedbacks Grid List */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-secondary)' }}>
              Loading feedback list...
            </div>
          ) : filteredFeedbacks.length === 0 ? (
            <div className="empty-state">
              <MessageSquare size={36} className="empty-icon" />
              <h3>No Feedback Found</h3>
              <p>There are no feedback submissions matching your current filters.</p>
            </div>
          ) : (
            <div className="feedback-grid">
              {filteredFeedbacks.map((feedback) => (
                <FeedbackCard
                  key={feedback.id}
                  feedback={feedback}
                  onToggleReviewed={handleToggleReviewed}
                  onDeleteClick={(fb) => setFeedbackToDelete(fb)}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Screen 4: Delete Confirmation Modal Overlay */}
      {feedbackToDelete && (
        <div className="delete-modal-overlay">
          <div className="modal-card">
            <div className="modal-trash-icon">
              <Trash2 size={16} />
            </div>
            
            {/* Responsive text matching Screen 4 wireframes */}
            <p style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-primary)', margin: '0 0 2px' }} className="desktop-only-block">
              Delete this feedback?
            </p>
            <p style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-text-primary)', margin: '0 0 2px' }} className="mobile-only-block">
              Delete feedback?
            </p>
            
            <p style={{ fontSize: '9px', color: 'var(--color-text-secondary)', margin: '0 0 12px', lineHeight: 1.4 }} className="desktop-only-block">
              This is permanent and cannot be undone. The row will be removed from the database.
            </p>
            <p style={{ fontSize: '9px', color: 'var(--color-text-secondary)', margin: '0 0 12px', lineHeight: 1.4 }} className="mobile-only-block">
              This cannot be undone.
            </p>
            
            {/* Side by side layout for desktop, auto wraps to stacked for mobile */}
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              <button 
                className="btn btn-sm btn-outline" 
                style={{ flex: '1 1 45%', order: 1 }}
                onClick={() => setFeedbackToDelete(null)}
              >
                Cancel
              </button>
              <button 
                className="btn btn-sm btn-danger-sm" 
                style={{ flex: '1 1 45%', order: 2 }}
                onClick={handleConfirmDelete}
              >
                Yes, delete
              </button>
            </div>
            
            <p className="annotation" style={{ marginTop: '10px' }}>
              delete().eq('id', id) — RLS enforces auth.role() = 'authenticated'
            </p>
          </div>
        </div>
      )}

      {/* Real-time notification toast */}
      {showToast && (
        <div className="live-toast">
          <Sparkles size={16} style={{ color: 'var(--color-primary)' }} />
          <div>
            <strong style={{ display: 'block', fontSize: '11px', color: 'var(--color-text-primary)' }}>Live Update</strong>
            <span style={{ fontSize: '10px', color: 'var(--color-text-secondary)' }}>{toastMessage}</span>
          </div>
        </div>
      )}
    </div>
  );
}
