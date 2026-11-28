import test from 'node:test';
import assert from 'node:assert/strict';
import { GET } from '../api/backend/supabase-keepalive.js';

const env = { CRON_SECRET: 'test-cron', SUPABASE_KEEPALIVE_SECRET: 'test-upstream', SUPABASE_KEEPALIVE_URL: 'https://example.test/probe' };
const request = () => new Request('https://website.test/api/backend/supabase-keepalive', { headers: { authorization: 'Bearer test-cron' } });

test('rejects unauthenticated calls before contacting upstream', async () => {
  const response = await GET(new Request('https://website.test'), { env, fetchImpl: () => assert.fail('Unexpected fetch') });
  assert.equal(response.status, 401);
});
test('requires a secure configured endpoint and upstream secret', async () => {
  for (const override of [{ SUPABASE_KEEPALIVE_URL: 'http://example.test' }, { SUPABASE_KEEPALIVE_URL: '' }, { SUPABASE_KEEPALIVE_SECRET: '' }]) {
    assert.equal((await GET(request(), { env: { ...env, ...override }, fetchImpl: () => assert.fail('Unexpected fetch') })).status, 503);
  }
});
test('passes server-only authorization and requires a confirmed probe', async () => {
  const response = await GET(request(), { env, fetchImpl: async (url, options) => {
    assert.equal(String(url), env.SUPABASE_KEEPALIVE_URL);
    assert.equal(options.headers.Authorization, 'Bearer test-upstream');
    assert.equal(options.redirect, 'error');
    return Response.json({ ok: true });
  } });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await response.json(), { ok: true });
});
test('upstream errors do not disclose bodies or credentials', async () => {
  for (const fetchImpl of [async () => Response.json({ ok: false }), async () => new Response('private details', { status: 500 }), async () => { throw new Error('private details'); }]) {
    const response = await GET(request(), { env, fetchImpl });
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), { error: 'keepalive_failed' });
  }
});
