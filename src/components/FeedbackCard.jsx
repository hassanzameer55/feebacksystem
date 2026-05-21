import React, { useState } from 'react';
import { Trash2, Check, RotateCcw } from 'lucide-react';

export default function FeedbackCard({ feedback, onToggleReviewed, onDeleteClick }) {
  const [actionLoading, setActionLoading] = useState(false);

  const getCategoryLabel = (cat) => {
    if (!cat) return 'Other';
    switch (cat.toLowerCase()) {
      case 'bug': return 'Bug';
      case 'idea': return 'Idea';
      case 'praise': return 'Praise';
      default: return 'Other';
    }
  };

  const formatRelativeTime = (dateString) => {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffInSeconds = Math.floor((now - date) / 1000);
      
      if (diffInSeconds < 10) return 'just now';
      if (diffInSeconds < 60) return `${diffInSeconds}s ago`;
      
      const diffInMinutes = Math.floor(diffInSeconds / 60);
      if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
      
      const diffInHours = Math.floor(diffInMinutes / 60);
      if (diffInHours < 24) return `${diffInHours}h ago`;
      
      const diffInDays = Math.floor(diffInHours / 24);
      if (diffInDays === 1) return 'yesterday';
      if (diffInDays < 7) return `${diffInDays}d ago`;
      
      return date.toLocaleDateString(undefined, { 
        month: 'short', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } catch (e) {
      return 'unknown date';
    }
  };

  const handleToggle = async () => {
    if (actionLoading) return;
    setActionLoading(true);
    await onToggleReviewed(feedback.id, !feedback.is_reviewed);
    setActionLoading(false);
  };

  return (
    <div className="fb-row" style={{ opacity: actionLoading ? 0.72 : 1, textAlign: 'left' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', alignItems: 'flex-start' }}>
        <p className="fb-msg" style={{ margin: 0 }}>
          {feedback.message}
        </p>
        <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-end' }}>
          {feedback.is_reviewed ? (
            <span className="pill pill-reviewed">Reviewed</span>
          ) : (
            <span className="pill pill-pending">Pending</span>
          )}
          <span className="pill pill-cat">
            {getCategoryLabel(feedback.category)}
          </span>
          <span className="desktop-only-block" style={{ fontSize: '9px', color: 'var(--color-text-secondary)' }}>
            {formatRelativeTime(feedback.created_at)}
          </span>
        </div>
      </div>
      
      <div className="mobile-only-block" style={{ marginTop: '4px' }}>
        <span style={{ fontSize: '9px', color: 'var(--color-text-secondary)' }}>
          {formatRelativeTime(feedback.created_at)}
        </span>
      </div>

      <div className="fb-actions" style={{ marginTop: '8px', display: 'flex', gap: '6px' }}>
        {feedback.is_reviewed ? (
          <button 
            className="btn btn-sm btn-outline" 
            onClick={handleToggle}
            disabled={actionLoading}
            style={{ fontSize: '9px', padding: '3px 8px' }}
          >
            <RotateCcw size={10} />
            <span>Unmark</span>
          </button>
        ) : (
          <button 
            className="btn btn-sm btn-success-sm" 
            onClick={handleToggle}
            disabled={actionLoading}
            style={{ fontSize: '9px', padding: '3px 8px' }}
          >
            <Check size={10} />
            <span>Reviewed</span>
          </button>
        )}
        <button 
          className="btn btn-sm btn-danger-sm" 
          onClick={() => onDeleteClick(feedback)}
          disabled={actionLoading}
          style={{ fontSize: '9px', padding: '3px 8px' }}
        >
          <Trash2 size={10} />
          <span>Delete</span>
        </button>
      </div>
    </div>
  );
}
