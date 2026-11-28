// Account maintenance stays with this Vercel project so existing Secret variables
// and the daily schedule survive the website split. No credentials enter Astro.
const reply = (status, body) => Response.json(body, {
  status, headers: { 'Cache-Control': 'no-store' },
});

export async function GET(request, { env = process.env, fetchImpl = fetch } = {}) {
  if (!env.CRON_SECRET || request.headers.get('authorization') !== `Bearer ${env.CRON_SECRET}`) {
    return reply(401, { error: 'unauthorized' });
  }
  if (request.method !== 'GET') return reply(405, { error: 'method_not_allowed' });
  let endpoint;
  try {
    endpoint = new URL(env.SUPABASE_KEEPALIVE_URL);
    if (endpoint.protocol !== 'https:' || endpoint.username || endpoint.password || endpoint.hash || !env.SUPABASE_KEEPALIVE_SECRET) {
      throw new Error('Invalid maintenance configuration');
    }
  } catch {
    return reply(503, { error: 'keepalive_unconfigured' });
  }
  try {
    const upstream = await fetchImpl(endpoint, {
      method: 'GET',
      headers: { Authorization: `Bearer ${env.SUPABASE_KEEPALIVE_SECRET}` },
      cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10_000),
    });
    if (!upstream.ok || (await upstream.json())?.ok !== true) {
      return reply(502, { error: 'keepalive_failed' });
    }
    return reply(200, { ok: true });
  } catch {
    return reply(502, { error: 'keepalive_failed' });
  }
}
