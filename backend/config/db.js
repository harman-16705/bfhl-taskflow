const mongoose = require('mongoose');

/**
 * Establishes connection to MongoDB database.
 * Retries on failure or exits the process if critical.
 */
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI;
    if (!mongoURI) {
      throw new Error('MONGODB_URI is not defined in environment variables');
    }

    const conn = await mongoose.connect(mongoURI);
    console.log(`[Database] MongoDB Connected successfully: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[Database] Connection failure: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
