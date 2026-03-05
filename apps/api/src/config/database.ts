import mongoose from 'mongoose';

import { env } from './env';

export async function connectDatabase(): Promise<void> {
  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(env.MONGO_URI, {
      dbName: env.MONGO_DB_NAME,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    mongoose.connection.on('connected', () => {
      console.log('✅  Connected to MongoDB');
    });
    mongoose.connection.on('error', (err) => {
      console.error('❌  MongoDB connection error:', err);
    });
    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️  MongoDB disconnected');
    });
  } catch (err) {
    console.error('❌  Failed to connect to MongoDB:', err);
    process.exit(1);
  }
}

export async function disconnectDatabase(): Promise<void> {
  try {
    await mongoose.disconnect();
    console.log('✅  Disconnected from MongoDB');
  } catch (err) {
    console.error('❌  Failed to disconnect from MongoDB:', err);
  }
}
