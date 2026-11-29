import { test } from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/time.js';
import { onRequest } from '../functions/api/time.js';

function call(method) {
  const headers = {};
  const response = {
    statusCode: 200, body: null, ended: false,
    setHeader(key, value) { headers[key.toLowerCase()] = value; },
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = value; return this; },
    end() { this.ended = true; return this; }
  };
  handler({ method }, response);
  return { headers, response };
}
test('GET returns the current UTC epoch without caching', () => {
  const before = Date.now();
  const { headers, response } = call('GET');
  assert.equal(response.statusCode, 200);
  assert.ok(response.body.unixMs >= before && response.body.unixMs <= Date.now());
  assert.match(headers['cache-control'], /no-store/);
  assert.equal(response.body.source, 'server');
});
test('HEAD returns no response body', () => {
  const { response } = call('HEAD');
  assert.equal(response.statusCode, 200);
  assert.equal(response.body, null);
  assert.equal(response.ended, true);
});
test('write methods are rejected', () => {
  const { headers, response } = call('POST');
  assert.equal(response.statusCode, 405);
  assert.equal(headers.allow, 'GET, HEAD');
});
test('Cloudflare Pages Function handles GET, HEAD, and 405', async () => {
  const before = Date.now();
  const getRes = onRequest({ request: new Request('https://worldtime.othrys.be/api/time', { method: 'GET' }) });
  assert.equal(getRes.status, 200);
  assert.match(getRes.headers.get('cache-control') || '', /no-store/);
  const body = await getRes.json();
  assert.ok(body.unixMs >= before && body.unixMs <= Date.now());
  assert.equal(body.source, 'server');

  const headRes = onRequest({ request: new Request('https://worldtime.othrys.be/api/time', { method: 'HEAD' }) });
  assert.equal(headRes.status, 200);
  assert.equal(await headRes.text(), '');

  const postRes = onRequest({ request: new Request('https://worldtime.othrys.be/api/time', { method: 'POST' }) });
  assert.equal(postRes.status, 405);
  assert.equal(postRes.headers.get('allow'), 'GET, HEAD');
});
