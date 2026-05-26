import React from 'react';

/**
 * Loading spinner component.
 * Displays a glowing glass-loader spinner during asynchronous API data fetching operations.
 */
const Loading = ({ message = 'Syncing dashboard...' }) => {
  return (
    <div className="loader-wrapper" data-testid="loading-state">
      <div className="loader-ring"></div>
      <p className="loader-text">{message}</p>
    </div>
  );
};

export default Loading;
