import React from 'react';

/**
 * EmptyState component.
 * Displays a clean visual fallback block when no tasks match active filters or when database is empty.
 */
const EmptyState = ({
  message = 'No tasks in this category',
  subMessage = 'Get started by creating a new task using the form on the left.'
}) => {
  return (
    <div className="empty-wrapper glass-panel" data-testid="empty-state">
      <div className="empty-icon-glow">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
          />
        </svg>
      </div>
      <h3 className="empty-title">{message}</h3>
      <p className="empty-desc">{subMessage}</p>
    </div>
  );
};

export default EmptyState;
