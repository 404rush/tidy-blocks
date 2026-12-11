// GET /api/stats  ->  running totals for both groups (only players who said yes).
import { Redis } from '@upstash/redis';
import { json } from './_shared.js';

export async function handle(request, redis) {
  if (request.method !== 'GET') return json({ error: 'GET only' }, 405);
  const [tricks, clean] = await Promise.all([redis.hgetall('agg:tricks'), redis.hgetall('agg:clean')]);
  const num = o => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, Number(v) || 0]));
  return json({ tricks: num(tricks), clean: num(clean) }, 200, { 'cache-control': 'public, s-maxage=30, stale-while-revalidate=60' });
}

export default { fetch: request => handle(request, Redis.fromEnv()) };
