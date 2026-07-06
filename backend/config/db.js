const mongoose = require('mongoose');

let isConnected = false;

const connect = async () => {
  if (isConnected) return;

  const uri = process.env.MONGO_URI;
  
  if (!uri) throw new Error('MONGO_URI is not defined in environment variables');

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  isConnected = true;
  console.log(`✅  MongoDB connected: ${mongoose.connection.host}`);

  mongoose.connection.on('disconnected', () => {
    isConnected = false;
    console.warn('⚠️  MongoDB disconnected');
  });

  mongoose.connection.on('error', (err) => {
    console.error('❌  MongoDB error:', err.message);
  });
};

module.exports = { connect };