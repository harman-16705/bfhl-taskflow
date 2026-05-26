import React from 'react';

/**
 * TaskCard component.
 * Displays individual task properties, highlights critical tasks, computes and displays a
 * human-readable due date string, and binds interactive completion toggles and delete events.
 */
const TaskCard = ({ task, onToggleComplete, onDelete }) => {
  const { _id, title, description, importance, dueDate, status, priorityScore } = task;

  // Determine if task is classified as High Priority (score >= 50)
  const isHighPriority = priorityScore >= 50 && status !== 'completed';

  // Format a friendly date
  const formatFriendlyDate = (dateString) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Computes a clean human-readable countdown string for the due date
  const getHumanReadableTime = () => {
    if (status === 'completed') return 'Completed';

    const now = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - now.getTime();
    
    // Using Math.ceil to calculate complete days remaining
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      const positiveDays = Math.abs(diffDays);
      return `Overdue by ${positiveDays} day${positiveDays > 1 ? 's' : ''}`;
    } else if (diffDays === 0) {
      return 'Due today';
    } else if (diffDays === 1) {
      return 'Due tomorrow';
    } else {
      return `Due in ${diffDays} days`;
    }
  };

  const humanReadableTime = getHumanReadableTime();
  const isOverdue = humanReadableTime.startsWith('Overdue');

  return (
    <div className={`task-card glass-panel ${status === 'completed' ? 'completed' : ''} ${isHighPriority ? 'high-priority' : ''}`}>
      
      {/* 1. Left Side: Task Content Metadata */}
      <div className="task-card-content">
        <div className="task-card-header">
          <h4 className="task-card-title">{title}</h4>
          
          {/* Priority badges */}
          {status === 'completed' ? (
            <span className="badge badge-completed">Done</span>
          ) : isHighPriority ? (
            <span className="badge badge-danger-glow">High Priority</span>
          ) : null}
        </div>

        {description && <p className="task-card-description">{description}</p>}

        <div className="task-meta-bar">
          {/* Calendar Display */}
          <div className="task-meta-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" strokeWidth="2" />
              <line x1="16" y1="2" x2="16" y2="6" strokeWidth="2" />
              <line x1="8" y1="2" x2="8" y2="6" strokeWidth="2" />
              <line x1="3" y1="10" x2="21" y2="10" strokeWidth="2" />
            </svg>
            <span>{formatFriendlyDate(dueDate)}</span>
          </div>

          {/* Time Remaining Countdown Display */}
          <div className="task-meta-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="12" cy="12" r="10" strokeWidth="2" />
              <polyline points="12 6 12 12 16 14" strokeWidth="2" />
            </svg>
            <span className={isOverdue ? 'meta-days-highlight' : ''}>{humanReadableTime}</span>
          </div>

          {/* Importance Level */}
          <div className="task-meta-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" strokeWidth="2" />
            </svg>
            <span>
              Importance: <span className="meta-importance-value">{importance}</span>/5
            </span>
          </div>
        </div>
      </div>

      {/* 2. Right Side: Metric Visualizer & Actions */}
      <div className="task-card-actions-wrapper">
        <div className="score-badge">
          <span className="score-value">{priorityScore}</span>
          <span className="score-label">Priority Score</span>
        </div>

        <div className="task-actions">
          {/* Toggle Complete Button (only if status is pending) */}
          {status === 'pending' && (
            <button
              onClick={() => onToggleComplete(_id)}
              className="action-btn complete"
              title="Mark Complete"
              aria-label="Mark task as complete"
            >
              <svg viewBox="0 0 24 24" stroke="currentColor">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </button>
          )}

          {/* Delete Action Trigger */}
          <button
            onClick={() => onDelete(_id)}
            className="action-btn delete"
            title="Delete Task"
            aria-label="Delete task"
          >
            <svg viewBox="0 0 24 24" stroke="currentColor">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              <line x1="10" y1="11" x2="10" y2="17" />
              <line x1="14" y1="11" x2="14" y2="17" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
