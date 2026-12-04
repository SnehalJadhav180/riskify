const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();

// CORS
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes

app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/analysis', require('./src/routes/analysis'));
app.use('/api/reports', require('./src/routes/reports'));
app.use('/api/analytics', require('./src/routes/analytics'));
app.use('/api/alerts', require('./src/routes/alerts'));
app.use('/api/segments', require('./src/routes/segments'));
app.use('/api/seed', require('./src/routes/seed'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    ts: Date.now()
  });
});

// MongoDB connection
mongoose.connect(
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/riskify'
)
.then(() => {
  console.log('MongoDB connected');

  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`Backend running on port ${PORT}`);
  });
})
.catch((err) => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

module.exports = app;

