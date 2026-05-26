import React, { useState } from 'react';

/**
 * TaskForm component.
 * Standard form handling task creation. Features robust real-time client-side validation,
 * inline error display, loading states, and form-reset helper routines.
 */
const TaskForm = ({ onSubmit, loading }) => {
  // Helper to obtain a default future date string (tomorrow at current hour)
  const getTomorrowDateString = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const yyyy = tomorrow.getFullYear();
    const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const dd = String(tomorrow.getDate()).padStart(2, '0');
    const hh = String(tomorrow.getHours()).padStart(2, '0');
    const min = String(tomorrow.getMinutes()).padStart(2, '0');
    
    return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
  };

  const initialFormState = {
    title: '',
    description: '',
    importance: 3,
    dueDate: getTomorrowDateString()
  };

  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});

  // Client-Side validation routine
  const validateForm = () => {
    const activeErrors = {};

    // 1. Title verification
    if (!formData.title.trim()) {
      activeErrors.title = 'Title is required.';
    } else if (formData.title.length < 3) {
      activeErrors.title = 'Title must contain at least 3 characters.';
    } else if (formData.title.length > 100) {
      activeErrors.title = 'Title cannot exceed 100 characters.';
    }

    // 2. Description verification (optional)
    if (formData.description && formData.description.length > 500) {
      activeErrors.description = 'Description cannot exceed 500 characters.';
    }

    // 3. Due Date verification
    if (!formData.dueDate) {
      activeErrors.dueDate = 'Due date and time are required.';
    } else {
      const parsedDate = new Date(formData.dueDate);
      if (parsedDate <= new Date()) {
        activeErrors.dueDate = 'Due date must be in the future.';
      }
    }

    setErrors(activeErrors);
    return Object.keys(activeErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'importance' ? parseInt(value, 10) : value
    }));

    // Instantly wipe specific validation error when modifying field
    if (errors[name]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const successfullyCreated = await onSubmit(formData);
    if (successfullyCreated) {
      setFormData({
        ...initialFormState,
        dueDate: getTomorrowDateString() // reset with updated future time
      });
      setErrors({});
    }
  };

  return (
    <form className="task-form-panel glass-panel" onSubmit={handleFormSubmit} noValidate>
      <h3 className="form-title">Create Task</h3>

      {/* 1. Title field */}
      <div className="form-group">
        <label className="form-label" htmlFor="task-title">
          Title *
        </label>
        <input
          type="text"
          id="task-title"
          name="title"
          className="form-input"
          placeholder="e.g. Code Review & Refactoring"
          value={formData.title}
          onChange={handleInputChange}
          disabled={loading}
        />
        {errors.title && (
          <span className="validation-error">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="12" height="12">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            {errors.title}
          </span>
        )}
      </div>

      {/* 2. Description field */}
      <div className="form-group">
        <label className="form-label" htmlFor="task-description">
          Description
        </label>
        <textarea
          id="task-description"
          name="description"
          className="form-textarea"
          placeholder="Detailed task specifics..."
          value={formData.description}
          onChange={handleInputChange}
          disabled={loading}
        />
        {errors.description && (
          <span className="validation-error">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="12" height="12">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            {errors.description}
          </span>
        )}
      </div>

      {/* 3. Importance field */}
      <div className="form-group">
        <label className="form-label" htmlFor="task-importance">
          Importance (1 - 5)
        </label>
        <div className="importance-selector">
          <input
            type="range"
            id="task-importance"
            name="importance"
            min="1"
            max="5"
            className="importance-slider"
            value={formData.importance}
            onChange={handleInputChange}
            disabled={loading}
          />
          <div className="importance-display">{formData.importance}</div>
        </div>
      </div>

      {/* 4. Due Date field */}
      <div className="form-group">
        <label className="form-label" htmlFor="task-dueDate">
          Due Date & Time *
        </label>
        <input
          type="datetime-local"
          id="task-dueDate"
          name="dueDate"
          className="form-input"
          value={formData.dueDate}
          onChange={handleInputChange}
          disabled={loading}
        />
        {errors.dueDate && (
          <span className="validation-error">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="12" height="12">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            {errors.dueDate}
          </span>
        )}
      </div>

      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? 'Creating task...' : 'Add Task'}
      </button>
    </form>
  );
};

export default TaskForm;
