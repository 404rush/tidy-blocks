// Shared helpers for the Tidy Blocks study API. Files starting with _ are not deployed as functions.
export const GROUPS = ['tricks', 'clean'];
export const FELT = ['yes', 'no', 'unsure'];
export const ENDS = ['quit', 'stop', 'cap', 'backdoor', 'returning'];
// Midpoint of each guess bucket ("0", "1 or 2", "3 to 5", "6 to 10", "11 to 20", "more than 20"), times 10.
export const GUESS_X10 = [0, 15, 40, 80, 155, 250];
export const TRICKS = ['lucky','squeeze','goal','countdown','gift','expire','flatter','shame','coins','near','revive','idle','streak','daily','players','delay','tab','buzz','spin','sale','decoy','buy','friends','ladder','rating','notify','fakeX','precheck','endowed','interstitial','fomo'];
export const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } });
const int = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(v) || 0)));
export const validId = id => typeof id === 'string' && /^[A-Za-z0-9-]{6,64}$/.test(id);

// Keep only known fields, clamp every number. Returns null if the record is unusable.
export function cleanRecord(b) {
  if (!b || typeof b !== 'object') return null;
  if (!validId(b.id) || !GROUPS.includes(b.group) || !ENDS.includes(b.end)) return null;
  const N = {};
  if (b.group === 'tricks' && b.N && typeof b.N === 'object') for (const k of TRICKS) N[k] = int(b.N[k], 0, 999);
  return {
    v: 1, id: b.id, group: b.group, forced: !!b.forced, t: int(b.t, 0, 7200), end: b.end, returning: !!b.returning,
    games: int(b.games, 0, 99), felt: FELT.includes(b.felt) ? b.felt : null,
    guess: Number.isInteger(b.guess) && b.guess >= 0 && b.guess < GUESS_X10.length ? b.guess : null,
    actual: b.group === 'clean' ? 0 : int(b.actual, 0, 9999), N,
    revives: int(b.revives, 0, 99), allow: !!b.allow, paidSpins: int(b.paidSpins, 0, 99), buys: int(b.buys, 0, 99),
    fakeX: int(b.fakeX, 0, 99), quitBacks: int(b.quitBacks, 0, 99), leftChecked: !!b.leftChecked, stars: int(b.stars, 0, 5),
    device: b.device === 'touch' ? 'touch' : 'mouse', ts: new Date().toISOString(),
  };
}
