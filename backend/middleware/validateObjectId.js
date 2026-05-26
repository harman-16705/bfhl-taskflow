const mongoose = require('mongoose');

/**
 * Middleware to validate MongoDB ObjectId URL parameters.
 * Instantly returns 400 Bad Request if the ID is malformed.
 */
const validateObjectId = (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid task ID'
    });
  }

  next();
};

module.exports = validateObjectId;
