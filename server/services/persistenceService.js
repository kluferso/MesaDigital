
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const EVENTS_FILE = path.join(DATA_DIR, 'events.json');
const SETLISTS_FILE = path.join(DATA_DIR, 'setlists.json');

function readJson(file) {
  try {
    if (!fs.existsSync(file)) return [];
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    console.error(`Erro ao ler ${file}:`, err.message);
    return [];
  }
}

function writeJson(file, data) {
  try {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
    return true;
  } catch (err) {
    console.error(`Erro ao escrever ${file}:`, err.message);
    return false;
  }
}

module.exports = { readJson, writeJson, EVENTS_FILE, SETLISTS_FILE };
