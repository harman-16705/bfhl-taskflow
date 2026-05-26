import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import StatsCard from '../components/StatsCard';
import Filters from '../components/Filters';
import TaskForm from '../components/TaskForm';
import TaskCard from '../components/TaskCard';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';

/**
 * Home page component.
 * Core orchestration page. Feeds tasks, stats, and filter actions to subcomponents.
 * Handles network calls, UI alerts, and custom modal confirmation overrides.
 */
const Home = () => {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  
  // Filtering state
  const [filters, setFilters] = useState({
    status: '',
    minImportance: ''
  });

  // State flags for loaders and error indicators
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);

  // Custom confirmation delete modal states
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [targetDeleteId, setTargetDeleteId] = useState(null);

  // 1. Fetch task list from API based on currently set filters
  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.minImportance) params.minImportance = filters.minImportance;

      const response = await api.get('/tasks', { params });
      
      if (response.data?.success) {
        setTasks(response.data.data);
      }
      setApiError(null);
    } catch (err) {
      console.error('Error fetching tasks:', err);
      setApiError(err.customMessage || 'Failed to sync task collection.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // 2. Fetch overall metrics from the aggregation stats endpoint
  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const response = await api.get('/tasks/stats');
      if (response.data?.success) {
        setStats(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // Fetch tasks and stats on mount and whenever filters change
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // 3. Handle task creation
  const handleCreateTask = async (taskPayload) => {
    setSubmitting(true);
    setApiError(null);
    try {
      const response = await api.post('/tasks', taskPayload);
      if (response.data?.success) {
        // Fetch tasks and stats again to keep in-memory lists sorted and metrics exact
        await Promise.all([fetchTasks(), fetchStats()]);
        return true; // reports success to reset form inputs
      }
      return false;
    } catch (err) {
      console.error('Error creating task:', err);
      setApiError(err.customMessage || 'Could not save new task.');
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  // 4. Handle completing task (Patch status pending -> completed)
  const handleToggleComplete = async (taskId) => {
    setApiError(null);
    try {
      const response = await api.patch(`/tasks/${taskId}`, { status: 'completed' });
      if (response.data?.success) {
        await Promise.all([fetchTasks(), fetchStats()]);
      }
    } catch (err) {
      console.error('Error completing task:', err);
      setApiError(err.customMessage || 'Could not update task completeness.');
    }
  };

  // 5. Deletion trigger (Interminably opens custom confirm modal dialog)
  const handleTriggerDelete = (taskId) => {
    setTargetDeleteId(taskId);
    setDeleteModalOpen(true);
  };

  // 6. Execute actual task deletion after confirmation approval
  const handleExecuteDelete = async () => {
    if (!targetDeleteId) return;
    setDeleteModalOpen(false);
    setApiError(null);
    try {
      const response = await api.delete(`/tasks/${targetDeleteId}`);
      if (response.data?.success) {
        await Promise.all([fetchTasks(), fetchStats()]);
      }
    } catch (err) {
      console.error('Error deleting task:', err);
      setApiError(err.customMessage || 'Failed to remove target task.');
    } finally {
      setTargetDeleteId(null);
    }
  };

  return (
    <main className="app-container">
      {/* Brand Header */}
      <header className="app-header">
        <div className="brand-section">
          <div className="brand-logo-glow">TF</div>
          <div>
            <h1 className="app-title">TaskFlow</h1>
            <span className="app-subtitle">Smart Priority Scoring dashboard</span>
          </div>
        </div>
      </header>

      {/* Aggregation statistics board */}
      <StatsCard stats={stats} loading={statsLoading} />

      {/* Global Error Banner */}
      {apiError && (
        <div className="error-banner">
          <div className="error-banner-content">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="20" height="20">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>{apiError}</span>
          </div>
          <button className="error-banner-close" onClick={() => setApiError(null)}>
            &times;
          </button>
        </div>
      )}

      {/* Main Workspace Layout */}
      <div className="workspace-layout">
        {/* Left Side: Create Form */}
        <aside>
          <TaskForm onSubmit={handleCreateTask} loading={submitting} />
        </aside>

        {/* Right Side: Filters bar and Tasks list */}
        <section>
          <Filters filters={filters} onFilterChange={setFilters} />

          <div className="task-list-panel">
            {loading ? (
              <Loading message="Syncing tasks database..." />
            ) : tasks.length === 0 ? (
              <EmptyState
                message={
                  filters.status || filters.minImportance
                    ? 'No matching tasks found'
                    : 'Your workspace is clear'
                }
                subMessage={
                  filters.status || filters.minImportance
                    ? 'Try clearing or modifying your filter values to view other items.'
                    : 'Click "Add Task" on the left panel to begin managing your agenda.'
                }
              />
            ) : (
              tasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onToggleComplete={handleToggleComplete}
                  onDelete={handleTriggerDelete}
                />
              ))
            )}
          </div>
        </section>
      </div>

      {/* Custom Styled Premium Confirm Deletion Modal */}
      {deleteModalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card glass-panel">
            <div className="modal-icon">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <h3 className="modal-title">Delete Task?</h3>
            <p className="modal-desc">
              Are you absolute sure you want to permanently delete this task? This action is irreversible.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setDeleteModalOpen(false)}
              >
                No, Keep It
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleExecuteDelete}
              >
                Yes, Delete Task
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default Home;
