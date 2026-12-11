
const express = require('express');
const { readJson, writeJson, EVENTS_FILE, SETLISTS_FILE } = require('../services/persistenceService');
const { rooms } = require('../handlers/socketHandlers');
const router = express.Router();

// Health check endpoint
router.get('/health', (req, res) => {
  try {
    const uptime = process.uptime();
    const port = process.env.PORT || 5000;
    const nodeVersion = process.version;
    const roomCount = rooms.size;
    const buildStatus = require.resolve('../build');

    res.json({
      ok: true,
      uptime: uptime.toFixed(2),
      port,
      node_version: nodeVersion,
      rooms: roomCount,
      build_status: buildStatus ? 'ok' : 'missing'
    });
  } catch (error) {
    console.error('Health check error:', error);
    res.status(500).json({ ok: false, error: 'Health check failed' });
  }
});

// Existing routes...
module.exports = router;
router.get('/events', (req, res) => res.json(readJson(EVENTS_FILE)));
// ... (rest of the routes remain unchanged)
