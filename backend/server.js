require('dotenv').config();
const express = require('express');
const cors = require('cors');
const errorHandler = require('./src/middleware/errorHandler');

const authRoutes = require('./src/routes/auth');
const rockRoutes = require('./src/routes/rocks');
const progressRoutes = require('./src/routes/progress');
const cardRoutes = require('./src/routes/cards');

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/rocks', rockRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/cards', cardRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`RockQuest backend running on port ${PORT}`);
});
