require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const materialsRoutes = require('./routes/materials');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (_req, res) => {
  res.json({ status: 'ok', message: 'ElimuNet backend running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/materials', materialsRoutes);

app.use((err, req, res, _next) => {
  console.error(err);
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'File too large.' });
  }
  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`ElimuNet backend listening on http://localhost:${PORT}`);
});
