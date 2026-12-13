import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-secret-with-at-least-32-characters';
const { default: app } = await import('./server.js');
const { default: adminOnly } = await import('./middleware/adminMiddleware.js');
let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test('health endpoint reports API availability without exposing configuration', async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok', service: 'jharkhand-civicguard-api' });
});

test('unknown API paths return a safe JSON 404', async () => {
  const response = await fetch(`${baseUrl}/api/not-a-route`);
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { success: false, message: 'API route not found.' });
});

test('malformed JSON is rejected with a client error', async () => {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{'
  });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { success: false, message: 'Request body must be valid JSON.' });
});

test('complaints, AI analysis, notifications, and feedback require authentication', async () => {
  for (const [path, method] of [
    ['/api/complaints', 'GET'],
    ['/api/ai/analyze', 'POST'],
    ['/api/notifications', 'GET'],
    ['/api/feedback', 'GET']
  ]) {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: method === 'POST' ? { 'Content-Type': 'application/json' } : {},
      ...(method === 'POST' ? { body: '{}' } : {})
    });
    assert.equal(response.status, 401, `${method} ${path} should reject anonymous requests`);
  }
});

test('registration rejects invalid input before database access', async () => {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'A', email: 'bad-email', password: 'short' })
  });
  assert.equal(response.status, 400);
});

test('admin authorization rejects citizens and admits administrators', () => {
  const response = { statusCode: 200, body: null, status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; return this; } };
  let continued = false;
  adminOnly({ user: { role: 'citizen' } }, response, () => { continued = true; });
  assert.equal(response.statusCode, 403);
  assert.equal(continued, false);
  adminOnly({ user: { role: 'admin' } }, response, () => { continued = true; });
  assert.equal(continued, true);
});
