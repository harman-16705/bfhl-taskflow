import React from 'react';

/**
 * Filters component.
 * Allows users to dynamically slice task collections by completion status and importance ratings.
 */
const Filters = ({ filters, onFilterChange }) => {
  const handleStatusChange = (newStatus) => {
    onFilterChange({
      ...filters,
      status: newStatus
    });
  };

  const handleImportanceChange = (e) => {
    const value = e.target.value;
    onFilterChange({
      ...filters,
      minImportance: value
    });
  };

  return (
    <div className="filters-bar glass-panel">
      {/* 1. Status Filter Tabs */}
      <div className="filter-group">
        <span className="filter-label">Status</span>
        <div className="status-tabs" role="group" aria-label="Filter status selector">
          <button
            type="button"
            className={`status-tab ${filters.status === '' ? 'active' : ''}`}
            onClick={() => handleStatusChange('')}
          >
            All
          </button>
          <button
            type="button"
            className={`status-tab ${filters.status === 'pending' ? 'active' : ''}`}
            onClick={() => handleStatusChange('pending')}
          >
            Pending
          </button>
          <button
            type="button"
            className={`status-tab ${filters.status === 'completed' ? 'active' : ''}`}
            onClick={() => handleStatusChange('completed')}
          >
            Completed
          </button>
        </div>
      </div>

      {/* 2. Minimum Importance Filter */}
      <div className="filter-group">
        <label className="filter-label" htmlFor="minImportanceSelect">
          Min Importance
        </label>
        <select
          id="minImportanceSelect"
          className="form-select importance-filter-input"
          value={filters.minImportance}
          onChange={handleImportanceChange}
        >
          <option value="">All levels</option>
          <option value="1">1 (Very Low)</option>
          <option value="2">2 (Low)</option>
          <option value="3">3 (Medium)</option>
          <option value="4">4 (High)</option>
          <option value="5">5 (Critical)</option>
        </select>
      </div>
    </div>
  );
};

export default Filters;
