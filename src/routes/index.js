const express = require('express');
const router = express.Router();

// Import route modules
const authRoutes = require('./authRoutes');
const listingRoutes = require('./listingRoutes');

// Mount routes
router.use('/auth', authRoutes);
router.use('/listings', listingRoutes);

// Health check
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Sale Suit API is running.',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
