require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const fs = require('fs');
const path = require('path');
const pool = require('./db');
const riskRoutes = require('./routes/riskRoutes');
const app = express();

app.use(helmet());
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

// Routes

app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/analysis', require('./src/routes/analysis'));
app.use('/api/reports', require('./src/routes/reports'));
app.use('/api/analytics', require('./src/routes/analytics'));
app.use('/api/alerts', require('./src/routes/alerts'));
app.use('/api/segments', require('./src/routes/segments'));
app.use('/api/seed', require('./src/routes/seed'));

// Init DB schema
async function initDB() {
  const sql = fs.readFileSync(path.join(__dirname, 'models/schema.sql'), 'utf8');
  await pool.query(sql);
  console.log('DB schema ready');
}

const PORT = process.env.PORT || 4000;
initDB().then(() => {
  app.listen(PORT, () => console.log(`Backend running on :${PORT}`));
}).catch(err => {
  console.error('DB init failed:', err);
  process.exit(1);
});