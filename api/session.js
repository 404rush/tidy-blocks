// POST /api/session  ->  stores one consenting player's anonymous session and updates the running totals.
import { Redis } from '@upstash/redis';
import { cleanRecord, json, GUESS_X10 } from './_shared.js';

export async function handle(request, redis) {
  if (request.method !== 'POST') return json({ error: 'POST only' }, 405);
  let body;
  try { body = await request.json(); } catch { return json({ error: 'Bad JSON' }, 400); }
  const r = cleanRecord(body);
  if (!r) return json({ error: 'Invalid record' }, 400);
  if (!(await redis.sadd('ids', r.id))) return json({ error: 'Already submitted' }, 409);

  const p = redis.pipeline();
  p.lpush('sessions', JSON.stringify(r));
  p.hset('idgroup', { [r.id]: r.group });
  // Test sessions opened with #tricks or #clean are kept in the raw data but left out of the public totals.
  if (!r.forced) {
    const k = 'agg:' + r.group, inc = (f, n = 1) => { if (n) p.hincrby(k, f, n); };
    inc('n'); inc('t_sum', r.t); inc('games_sum', r.games);
    inc(r.end === 'quit' || r.end === 'stop' ? 'quit' : r.end === 'cap' ? 'cap' : 'other');
    if (r.returning) inc('wandered');
    if (r.felt) inc('felt_' + r.felt);
    if (r.guess !== null) { inc('guess_n'); inc('guess_x10', GUESS_X10[r.guess]); }
    inc('actual_sum', r.actual);
    if (r.revives) inc('revive_any'); if (r.allow) inc('allow'); if (r.paidSpins) inc('paidspin_any');
    if (r.buys) inc('buy_any'); if (r.fakeX) inc('fakex_any'); if (r.quitBacks) inc('quitback_any');
    if (r.leftChecked) inc('checked');
    for (const [t, n] of Object.entries(r.N)) inc('k_' + t, n);
  }
  await p.exec();
  const n = await redis.scard('ids');
  return json({ ok: true, n });
}

export default { fetch: request => handle(request, Redis.fromEnv()) };
