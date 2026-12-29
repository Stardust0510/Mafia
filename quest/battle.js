// Rules only: no drawing here, so battles can also be tested without a browser.
const MAXLV = 20, RANKS = [8, 20, 36];
const need = lv => Math.round(16 * Math.pow(lv, 1.75)); // experience from level lv to the next
const rank = c => RANKS.filter(r => (c.bond || 0) >= r).length;
const recruit = (id, lv = 1) => { const c = { id, lv, xp: 0, bond: 0, talks: 0, w: null, a: null }, s = stats(c); c.hp = s.hp; c.mp = s.mp; return c };
function stats(c) {
  const g = 1 + 0.2 * (c.lv - 1), f = 1 + 0.04 * rank(c), b = BASE[c.id].map(v => v * g * f), w = GEAR[c.w] || {}, a = GEAR[c.a] || {};
  return { hp: Math.round(b[0]), mp: Math.round(b[1]), atk: Math.round(b[2] + (w.atk || 0)), mag: Math.round(b[3] + (w.mag || 0)),
    def: Math.round(b[4] + (a.def || 0)), spd: Math.round(BASE[c.id][5] * (1 + 0.05 * (c.lv - 1))) };
}
const skillsOf = c => LEARN[c.id].filter(k => c.lv >= (SKILLS[k].lv || 1) && rank(c) >= (SKILLS[k].bond || 0));
function gainXp(c, xp) { // returns levels gained
  let up = 0; if (c.lv >= MAXLV) return 0; c.xp += xp;
  while (c.lv < MAXLV && c.xp >= need(c.lv)) { c.xp -= need(c.lv); const o = stats(c); c.lv++; up++; const n = stats(c); if (c.hp > 0) c.hp += n.hp - o.hp; c.mp += n.mp - o.mp }
  return up;
}
function newBattle(party, foeIds) {
  const heroes = party.map(c => ({ side: 0, id: c.id, c, s: stats(c), get hp() { return c.hp }, set hp(v) { c.hp = v }, get mp() { return c.mp }, set mp(v) { c.mp = v }, up: 0, down: 0, guard: false, saved: false }));
  const foes = foeIds.map((id, i) => { const [hp, atk, mag, def, spd] = FOES[id].st; return { side: 1, id, tag: foeIds.filter(x => x === id).length > 1 ? 'ABC'[foeIds.slice(0, i).filter(x => x === id).length] : '', s: { hp, atk, mag, def, spd }, hp, mp: 99, up: 0, down: 0 } });
  return { heroes, foes, queue: [], round: 0 };
}
const up = l => l.filter(u => u.hp > 0);
const outcome = B => !up(B.foes).length ? 'win' : !up(B.heroes).length ? 'lose' : null;
function nextUnit(B) {
  B.queue = B.queue.filter(u => u.hp > 0);
  if (!B.queue.length) { B.round++; B.queue = [...up(B.heroes), ...up(B.foes)].map(u => [u, u.s.spd * (0.8 + Math.random() * 0.4)]).sort((a, b) => b[1] - a[1]).map(x => x[0]) }
  const u = B.queue.shift(); u.guard = false; if (u.up) u.up--; if (u.down) u.down--; return u;
}
function strike(B, u, t, kind, pow, el, out, use) {
  const mag = kind === 'mag', coin = kind === 'coin';
  let n = (use ? u.s[use] : mag ? u.s.mag * 1.35 : u.s.atk) * pow * (u.up && !mag ? 1.4 : 1) - (coin ? 0 : t.s.def * (t.down ? 0.5 : 1) * (mag ? 0.3 : 0.6));
  const crit = !mag && Math.random() < (u.id === 'acc' ? 0.2 : 0.07), weak = t.side === 1 && el && FOES[t.id].weak === el;
  n = Math.max(1, Math.round(n * (0.88 + Math.random() * 0.24) * (crit ? 1.7 : 1) * (weak ? 1.5 : 1) * (t.guard ? 0.45 : 1)));
  // Best friends step in front of the player once per battle.
  if (n >= t.hp && t.id === 'me') { const f = B.heroes.find(h => h !== t && h.hp > 0 && rank(h.c) >= 3 && !h.saved); if (f) { f.saved = true; out.push({ t: 'cover', u: f, on: t }); return } }
  t.hp = Math.max(0, t.hp - n); out.push({ t: 'hit', on: t, n, crit, weak, el, ko: t.hp === 0 });
}
// action: {do:'attack'|'guard'|'skill'|'item', k, on, bag}. Returns a list of things that happened, for the screen to show.
function act(B, u, a) {
  const out = [], foes = u.side ? B.heroes : B.foes, own = u.side ? B.foes : B.heroes;
  let on = a.on; if (on && on.hp <= 0 && on.side !== u.side) on = up(foes)[0];
  if (a.do === 'guard') { u.guard = true; u.mp = Math.min(u.s.mp, u.mp + 2); out.push({ t: 'guard', on: u }) }
  if (a.do === 'attack') strike(B, u, on, 'phys', 1, null, out);
  if (a.do === 'move') { const [, kind, pow, el, all] = a.m; for (const t of all ? up(foes) : [on]) strike(B, u, t, kind, pow, el, out) }
  if (a.do === 'item') { a.bag[a.k]--; useItem(ITEMS[a.k], on, out) }
  if (a.do === 'skill') {
    const s = SKILLS[a.k]; u.mp -= s.mp;
    if (s.kind === 'heal') for (const t of s.all ? up(own) : [on]) { const n = Math.round(u.s.mag * s.pow * (0.9 + Math.random() * 0.2)); t.hp = Math.min(t.s.hp, t.hp + n); out.push({ t: 'heal', on: t, n }) }
    else if (s.kind === 'revive') { on.hp = Math.round(on.s.hp / 2); out.push({ t: 'heal', on, n: on.hp }) }
    else if (s.kind === 'up') for (const t of up(own)) { t.up = 4; out.push({ t: 'up', on: t }) }
    else if (s.kind === 'down') { on.down = 4; out.push({ t: 'down', on }) }
    else { if (s.kind === 'coin') a.pay(10); for (const t of s.all ? up(foes) : [on]) strike(B, u, t, s.kind, s.pow, s.el, out, s.use) }
  }
  return out;
}
function useItem(it, t, out = []) { // t needs hp, mp and s
  if (it.revive) { t.hp = Math.round(t.s.hp / 2); out.push({ t: 'heal', on: t, n: t.hp }) }
  if (it.hp) { t.hp = Math.min(t.s.hp, t.hp + it.hp); out.push({ t: 'heal', on: t, n: it.hp }) }
  if (it.mp) { t.mp = Math.min(t.s.mp, t.mp + it.mp); out.push({ t: 'mp', on: t, n: it.mp }) }
  return out;
}
function foeTurn(B, u) {
  const f = FOES[u.id], h = up(B.heroes), on = h[Math.floor(Math.random() * h.length)], angry = f.boss && u.hp < u.s.hp / 2;
  if (f.moves && Math.random() < (angry ? 0.5 : 0.33)) return { do: 'move', m: f.moves[Math.floor(Math.random() * f.moves.length)], on };
  return { do: 'attack', on };
}
