import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import config from '../vite.config.js';

test('only an authenticated local settings request can enable an exact test host', async () => {
  let middleware;
  const server = { config: { server: { port: 19106 } }, middlewares: { use(fn) { middleware = fn; } } };
  config.plugins.find(plugin => plugin.name === 'local-meta-test-host').configureServer(server);
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    if (url.endsWith('/meta/dev-host-safety')) return new Response(JSON.stringify({ public_test_allowed: true }), { status: 200 });
    assert.equal(options.headers.Authorization, 'Bearer example');
    return new Response(JSON.stringify({ https_origin: 'https://first.ngrok-free.app', public_test_allowed: true }), { status: 200 });
  };
  async function call({ host, origin, method = 'GET', url = '/', body = '', authorization }) {
    const req = Readable.from(body ? [body] : []);
    Object.assign(req, { method, url, headers: { host, origin, authorization } });
    let status = 0, passed = false;
    const res = { writeHead(code) { status = code; return this; }, end() {} };
    await middleware(req, res, () => { passed = true; });
    return { status, passed };
  }
  try {
    assert.equal((await call({ host: 'first.ngrok-free.app' })).status, 403);
    const input = JSON.stringify({ workspace: '11111111-1111-1111-1111-111111111111' });
    assert.equal((await call({ host: 'localhost:19106', origin: 'https://malicious.example', method: 'POST', url: '/__studio/meta-test-host', body: input, authorization: 'Bearer example' })).status, 403);
    assert.equal((await call({ host: 'localhost:19106', origin: 'http://localhost:19106', method: 'POST', url: '/__studio/meta-test-host', body: input, authorization: 'Bearer example' })).status, 200);
    assert.equal((await call({ host: 'first.ngrok-free.app' })).passed, true);
    assert.equal((await call({ host: 'other.ngrok-free.app' })).status, 403);
    globalThis.fetch = async url => new Response(JSON.stringify(url.endsWith('/meta/dev-host-safety') ? { public_test_allowed: true } : { https_origin: 'https://second.ngrok-free.app', public_test_allowed: true }), { status: 200 });
    assert.equal((await call({ host: 'localhost:19106', origin: 'http://localhost:19106', method: 'POST', url: '/__studio/meta-test-host', body: input, authorization: 'Bearer example' })).status, 200);
    assert.equal((await call({ host: 'first.ngrok-free.app' })).status, 403);
    assert.equal((await call({ host: 'second.ngrok-free.app' })).passed, true);
    globalThis.fetch = async () => new Response(JSON.stringify({ https_origin: 'https://third.ngrok-free.app', public_test_allowed: false }), { status: 200 });
    assert.equal((await call({ host: 'localhost:19106', origin: 'http://localhost:19106', method: 'POST', url: '/__studio/meta-test-host', body: input, authorization: 'Bearer example' })).status, 409);
    assert.equal((await call({ host: 'third.ngrok-free.app' })).status, 403);
    globalThis.fetch = async () => new Response(JSON.stringify({ public_test_allowed: false }), { status: 200 });
    assert.equal((await call({ host: 'second.ngrok-free.app' })).status, 503);
  } finally { globalThis.fetch = originalFetch; }
});
