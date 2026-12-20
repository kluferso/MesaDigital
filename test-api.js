const { spawn } = require('child_process');
const assert = require('assert');

const PORT = process.env.TEST_API_PORT || '5056';
const base = `http://127.0.0.1:${PORT}`;

function startServer() {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['server/index.js'], {
      cwd: __dirname,
      env: { ...process.env, PORT, NODE_ENV: 'test' },
      stdio: ['ignore', 'pipe', 'pipe']
    });
    let out = '';
    const timer = setTimeout(() => reject(new Error(`server did not start: ${out}`)), 15000);
    child.stdout.on('data', (chunk) => {
      out += chunk.toString();
      if (out.includes('Servidor rodando')) {
        clearTimeout(timer);
        resolve(child);
      }
    });
    child.stderr.on('data', (chunk) => { out += chunk.toString(); });
    child.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`server exited early (${code}): ${out}`));
    });
  });
}

async function run() {
  const child = await startServer();
  try {
    const health = await fetch(`${base}/api/health`).then((r) => r.json());
    assert.strictEqual(health.ok, true);

    const eventsBefore = await fetch(`${base}/api/events`).then((r) => r.json());
    assert.ok(Array.isArray(eventsBefore));

    const eventId = `test-${Date.now()}`;
    const createdEvent = await fetch(`${base}/api/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: eventId, title: 'Teste API', start: '2026-12-20T20:00:00.000Z', end: '2026-12-20T21:00:00.000Z' })
    }).then((r) => r.json());
    assert.strictEqual(createdEvent.id, eventId);
    let events = await fetch(`${base}/api/events`).then((r) => r.json());
    assert.ok(events.some((e) => e.id === eventId));
    await fetch(`${base}/api/events/${eventId}`, { method: 'DELETE' });
    events = await fetch(`${base}/api/events`).then((r) => r.json());
    assert.ok(!events.some((e) => e.id === eventId));

    const setlistId = `test-${Date.now()}`;
    const createdSetlist = await fetch(`${base}/api/setlists`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: setlistId, name: 'Teste API', songs: [] })
    }).then((r) => r.json());
    assert.strictEqual(createdSetlist.id, setlistId);
    const setlists = await fetch(`${base}/api/setlists`).then((r) => r.json());
    assert.ok(Array.isArray(setlists) && setlists.some((s) => s.id === setlistId));
    await fetch(`${base}/api/setlists/${setlistId}`, { method: 'DELETE' });

    const musicStatus = (await fetch(`${base}/api/music/search?q=test`)).status;
    assert.strictEqual(musicStatus, 501);

    console.log('API OK');
  } finally {
    child.kill();
  }
}

run().then(() => process.exit(0)).catch((err) => {
  console.error('API FAILED:', err.message);
  process.exit(1);
});
