// server/config/database.js
// MongoDB connection helper (Mongoose)

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      autoIndex: true,
      serverSelectionTimeoutMS: 5000,
    });

    console.log(`
╔═══════════════════════════════════════════════╗
║   ✅ MongoDB CONNECTED                        ║
╠═══════════════════════════════════════════════╣
║   Host: ${conn.connection.host.padEnd(33)}║
║   DB:   ${conn.connection.name.padEnd(33)}║
╚═══════════════════════════════════════════════╝
    `);

    // ===============================
    // CONNECTION EVENTS
    // ===============================
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB reconnected');
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('🛑 MongoDB connection closed (app terminated)');
      process.exit(0);
    });

  } catch (error) {
    console.error(`
╔═══════════════════════════════════════════════╗
║   ❌ MongoDB CONNECTION FAILED                ║
╠═══════════════════════════════════════════════╣
║   ${error.message.padEnd(43)}║
╚═══════════════════════════════════════════════╝
    `);
    process.exit(1);
  }
};

module.exports = connectDB;
