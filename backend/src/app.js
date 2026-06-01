// app.js — Entry point. Creates Express app + connects routes.

const express = require('express');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/profiles', require('./routes/profiles'));

// Routes
app.use('/health', require('./routes/health'));
app.use('/calculate', require('./routes/calculate'));

module.exports = app;

// Start the server ONLY when run directly
if (require.main === module) {
  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}