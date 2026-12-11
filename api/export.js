// GET /api/export?key=YOUR_EXPORT_KEY&format=csv   ->  every stored session, for analysis.
// Set EXPORT_KEY in your Vercel project's environment variables. Without it, export is switched off.
import { Redis } from '@upstash/redis';
import { json, TRICKS } from './_shared.js';

const COLS = ['ts','id','group','forced','t','end','returning','games','felt','guess','actual','revives','allow','paidSpins','buys','fakeX','quitBacks','leftChecked','stars','device'];
const cell = v => { const s = v === null || v === undefined ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };

export async function handle(request, redis) {
  const url = new URL(request.url);
  const key = process.env.EXPORT_KEY;
  if (!key || url.searchParams.get('key') !== key) return json({ error: 'Not allowed' }, 401);
  const rows = (await redis.lrange('sessions', 0, -1)).map(r => (typeof r === 'string' ? JSON.parse(r) : r));
  if (url.searchParams.get('format') !== 'csv') return json(rows);
  const head = [...COLS, ...TRICKS.map(t => 'n_' + t)];
  const lines = rows.map(r => [...COLS.map(c => cell(r[c])), ...TRICKS.map(t => cell((r.N || {})[t] || 0))].join(','));
  return new Response([head.join(','), ...lines].join('\n'), {
    headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="tidy-blocks-sessions.csv"' },
  });
}

export default { fetch: request => handle(request, Redis.fromEnv()) };
