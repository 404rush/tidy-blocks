// POST /api/return  ->  counts a consenting player coming back on a later day (once per player).
import { Redis } from '@upstash/redis';
import { json, validId } from './_shared.js';

export async function handle(request, redis) {
  if (request.method !== 'POST') return json({ error: 'POST only' }, 405);
  let body;
  try { body = await request.json(); } catch { return json({ error: 'Bad JSON' }, 400); }
  if (!validId(body && body.id)) return json({ error: 'Invalid id' }, 400);
  const group = await redis.hget('idgroup', body.id);
  if (!group) return json({ error: 'Unknown player' }, 404);
  if (await redis.sadd('returned', body.id)) await redis.hincrby('agg:' + group, 'returned', 1);
  return json({ ok: true });
}

export default { fetch: request => handle(request, Redis.fromEnv()) };
