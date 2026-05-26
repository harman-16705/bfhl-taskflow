const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [3, 'Task title must be at least 3 characters long'],
      maxlength: [100, 'Task title cannot exceed 100 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: ''
    },
    importance: {
      type: Number,
      required: [true, 'Importance score is required'],
      min: [1, 'Importance must be between 1 and 5'],
      max: [5, 'Importance must be between 1 and 5'],
      validate: {
        validator: Number.isInteger,
        message: 'Importance must be an integer value'
      }
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
      validate: {
        validator: function (value) {
          // Only validate that dueDate is in the future during creation
          if (this.isNew) {
            return value > new Date();
          }
          return true;
        },
        message: 'Due date must be a future date'
      }
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'completed'],
        message: 'Status must be either pending or completed'
      },
      default: 'pending'
    }
  },
  {
    timestamps: true
  }
);

// Prevent priorityScore from being stored if anyone tries to assign it
taskSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('Task', taskSchema);
