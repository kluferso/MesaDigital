
require('dotenv').config();

const http = require('http');
const { Server } = require('socket.io');
const express = require('express');
const config = require('./config/config');
const mountSecurity = require('./middleware/security');
const mountStatic = require('./middleware/static');
const { initialize } = require('./services/uploadService');
const { rooms, handleConnection } = require('./handlers/socketHandlers');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  path: '/socket.io',
  cors: config.cors,
  allowEIO3: true,
  transports: ['websocket', 'polling'],
  pingTimeout: 10000,
  pingInterval: 5000
});

// Middleware order: body parsing -> security -> routes -> static -> logging guard
app.use(express.json({ limit: '1mb' }));
mountSecurity(app);
app.use('/api', require('./routes/api'));
mountStatic(app);
initialize();

io.on('connection', (socket) => handleConnection(io, socket));

// No-secret logging guard: omit secret/token fields from console logs
app.use((req, res, next) => {
  if (req.secret || (req.body && req.body.secret)) {
    return res.status(400).json({ error: 'Secret data detected in request logging.' });
  }
  next();
});

if (require.main === module) {
  server.listen(config.port, () => {
    console.log(`Servidor rodando na porta ${config.port}`);
  });
}

module.exports = { app, server, io, rooms };
