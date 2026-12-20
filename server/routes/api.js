const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const { readJson, writeJson, EVENTS_FILE, SETLISTS_FILE } = require('../services/persistenceService');
const { upload } = require('../services/uploadService');
const { rooms } = require('../handlers/socketHandlers');

const router = express.Router();
const buildDir = path.join(__dirname, '..', '..', 'build');

function asArray(file) {
  const data = readJson(file);
  return Array.isArray(data) ? data : [];
}

function makeId() {
  return typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function registerCollection(route, file) {
  router.get(`/${route}`, (req, res) => res.json(asArray(file)));

  router.post(`/${route}`, (req, res) => {
    const item = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : null;
    if (!item) return res.status(400).json({ error: 'Payload invalido' });
    const list = asArray(file);
    const saved = { ...item, id: item.id || makeId() };
    const idx = list.findIndex((entry) => entry && entry.id === saved.id);
    if (idx >= 0) list[idx] = saved;
    else list.push(saved);
    if (!writeJson(file, list)) return res.status(500).json({ error: 'Falha ao salvar' });
    return res.status(idx >= 0 ? 200 : 201).json(saved);
  });

  router.put(`/${route}/:id`, (req, res) => {
    const list = asArray(file);
    const idx = list.findIndex((entry) => entry && String(entry.id) === req.params.id);
    if (idx < 0) return res.status(404).json({ error: 'Nao encontrado' });
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    list[idx] = { ...list[idx], ...body, id: list[idx].id };
    if (!writeJson(file, list)) return res.status(500).json({ error: 'Falha ao salvar' });
    return res.json(list[idx]);
  });

  router.delete(`/${route}/:id`, (req, res) => {
    const list = asArray(file);
    const next = list.filter((entry) => !entry || String(entry.id) !== req.params.id);
    if (next.length === list.length) return res.status(404).json({ error: 'Nao encontrado' });
    if (!writeJson(file, next)) return res.status(500).json({ error: 'Falha ao salvar' });
    return res.json({ ok: true });
  });
}

router.get('/health', (req, res) => {
  res.json({
    ok: true,
    uptime: process.uptime().toFixed(2),
    port: process.env.PORT || 5000,
    node_version: process.version,
    rooms: rooms.size,
    build_status: fs.existsSync(path.join(buildDir, 'index.html')) ? 'ok' : 'missing'
  });
});

registerCollection('events', EVENTS_FILE);
registerCollection('setlists', SETLISTS_FILE);

router.post('/upload', (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message || 'Falha no upload' });
    if (!req.file) return res.status(400).json({ error: 'Arquivo nao enviado' });
    return res.status(201).json({
      url: `/uploads/${req.file.filename}`,
      filename: req.file.originalname,
      size: req.file.size
    });
  });
});

router.get('/music/search', (req, res) => res.status(501).json({ erro: 'em breve' }));
router.get('/music/stream/:id', (req, res) => res.status(501).json({ erro: 'em breve' }));

module.exports = router;
