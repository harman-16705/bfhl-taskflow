import React from 'react';

/**
 * StatsCard component.
 * Renders a row of metric cards summarizing overall statistics fetched from the MongoDB aggregation query.
 */
const StatsCard = ({ stats, loading }) => {
  const getDisplayVal = (value) => {
    if (loading) return '...';
    return value !== undefined ? value : 0;
  };

  return (
    <div className="stats-grid">
      <div className="stats-card glass-panel total">
        <span className="stats-label">Total Tasks</span>
        <span className="stats-value">{getDisplayVal(stats?.totalTasks)}</span>
      </div>
      
      <div className="stats-card glass-panel pending">
        <span className="stats-label">Pending Tasks</span>
        <span className="stats-value">{getDisplayVal(stats?.pendingTasks)}</span>
      </div>
      
      <div className="stats-card glass-panel completed">
        <span className="stats-label">Completed Tasks</span>
        <span className="stats-value">{getDisplayVal(stats?.completedTasks)}</span>
      </div>
      
      <div className="stats-card glass-panel overdue">
        <span className="stats-label">Overdue Tasks</span>
        <span className="stats-value">{getDisplayVal(stats?.overdueTasks)}</span>
      </div>
      
      <div className="stats-card glass-panel average">
        <span className="stats-label">Avg Importance</span>
        <span className="stats-value">
          {loading ? '...' : stats?.averageImportance !== undefined ? `${stats.averageImportance}` : '0.00'}
        </span>
      </div>
    </div>
  );
};

export default StatsCard;
