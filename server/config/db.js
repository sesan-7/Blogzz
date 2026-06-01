const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    console.warn('\x1b[33m%s\x1b[0m', '⚠️  WARNING: MONGODB_URI is not defined in .env!');
    console.warn('\x1b[36m%s\x1b[0m', 'ℹ️  INFO: Gracefully falling back to high-fidelity local JSON database (server/data/*.json)');
    isConnected = false;
    return false;
  }

  try {
    // Attempt connecting to MongoDB with a short timeout to prevent hanging the server start
    mongoose.set('strictQuery', false);
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 3000, // 3 seconds timeout
    });
    console.log('\x1b[32m%s\x1b[0m', '🚀 Connected to MongoDB successfully!');
    isConnected = true;
    return true;
  } catch (error) {
    console.warn('\x1b[33m%s\x1b[0m', `⚠️  WARNING: Failed to connect to MongoDB: ${error.message}`);
    console.warn('\x1b[36m%s\x1b[0m', 'ℹ️  INFO: Gracefully falling back to high-fidelity local JSON database (server/data/*.json)');
    isConnected = false;
    return false;
  }
};

const isMongooseConnected = () => {
  return isConnected && mongoose.connection.readyState === 1;
};

module.exports = {
  connectDB,
  isMongooseConnected
};
