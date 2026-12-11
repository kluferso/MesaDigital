
const express = require('express');
const path = require('path');
const config = require('../config/config');

module.exports = function mountStatic(app) {
  app.use(express.json({ limit: '2mb' }));
  app.use(express.static(config.buildDir));
  app.use('/uploads', express.static(config.uploadDir));
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
  });
  // SPA fallback (depois das rotas /api e /uploads)
  app.get('*', (req, res) => {
    res.sendFile(path.join(config.buildDir, 'index.html'), (err) => {
      if (err && !res.headersSent) res.status(404).send('Build do React nao encontrado');
    });
  });
};
