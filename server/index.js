// server/index.js
const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const cors = require('cors');

dotenv.config();

const app = express();

// =========================
// MIDDLEWARE
// =========================
app.use(cors());
app.use(express.json());

// =========================
// ROUTES (ОДИН РАЗ)
// =========================
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const weatherRoutes = require('./routes/weather');
const newsRoutes = require('./routes/news');
const currencyRoutes = require('./routes/currency');

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/currency', currencyRoutes);

// =========================
// STATIC FILES
// =========================
app.use(express.static(path.join(__dirname, '../public')));

// =========================
// DB + SERVER START
// =========================
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(process.env.PORT || 5000, () => {
      console.log(`🚀 Server running on port ${process.env.PORT || 5000}`);
    });
  })
  .catch(err => {
    console.error('❌ MongoDB error:', err.message);
    process.exit(1);
  });
