/**
 * Computes priorityScore dynamically.
 * Formula: priorityScore = (importance * 10) + (100 / max(daysUntilDue, 1))
 * Completed tasks always return 0.
 * Result rounded to 2 decimal places.
 *
 * @param {number} importance - Range 1-5
 * @param {Date|string} dueDate - Due date of the task
 * @param {string} status - Task status ('pending' or 'completed')
 * @returns {number} Dynamic priority score
 */
const calculatePriorityScore = (importance, dueDate, status) => {
  if (status === 'completed') {
    return 0;
  }

  const now = new Date();
  const due = new Date(dueDate);

  // Difference in milliseconds
  const diffTime = due.getTime() - now.getTime();
  
  // Calculate full days between now and dueDate.
  // Using Math.ceil ensures that partial days are counted as a full day.
  const daysUntilDue = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  // Determine the divisor ensuring a minimum value of 1.
  // Overdue tasks will also have negative daysUntilDue, resolving to divisor of 1.
  const divisor = Math.max(daysUntilDue, 1);

  // Compute scoring formula
  const score = (importance * 10) + (100 / divisor);

  // Return formatted to 2 decimal places as a number
  return parseFloat(score.toFixed(2));
};

module.exports = calculatePriorityScore;
