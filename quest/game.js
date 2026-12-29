{
const $ = q => document.querySelector(q), KEY = 'deadline-quest-1', dock = $('#dock'), cv = $('#view'), cx = cv.getContext('2d');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const sleep = ms => new Promise(r => setTimeout(r, G.fast ? ms / 3 : ms)), rnd = n => Math.floor(Math.random() * n);
const W = 240, H = 176, OPP = { up: 'down', down: 'up', left: 'right', right: 'left' }, DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

// ---------- state ----------
const fresh = () => ({ map: 'village', x: 9, y: 5, dir: 'down', party: ['me'], all: { me: recruit('me') }, gold: 40, bag: { potion: 3 }, gear: {}, got: [], flags: {}, name: '', look: null, fast: false });
let L = 'mn', mute = false, G = fresh(), hasSave = false;
try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) { L = d.L === 'en' ? 'en' : 'mn'; mute = !!d.mute; if (d.G && MAPS[d.G.map] && d.G.all.me) { G = { ...fresh(), ...d.G }; hasSave = true } } } catch { }
const store = () => { if (net.role === 'guest') return; try { localStorage.setItem(KEY, JSON.stringify({ L, mute, G: hasSave ? G : null })) } catch { } };
const t = a => typeof a === 'string' ? a : a[L === 'mn' ? 0 : 1];
// Playing together. The host runs the whole game; guests see it, walk around and choose for one hero.
const net = { role: null, code: '', peer: null, guests: [], host: null, hero: null, spots: [], names: {}, wait: null, heard: '' };
const claimed = id => net.names[id];
const nameOf = id => id === 'me' && G.name ? G.name : claimed(id) || t(HEROES[id].name);
const party = () => G.party.map(id => G.all[id]);
const add = (bag, k, n = 1) => { bag[k] = (bag[k] || 0) + n };
const DEF_LOOK = { body: 'f', skin: '#f0c19c', hair: '#5a2e1c', cloth: '#2f6fb3', style: 'braid' };
const wear = () => Object.assign(HEROES.me, G.look || {});

// ---------- sound ----------
let ac; const SFX = { step: [], ok: [[660, .05]], hit: [[170, .07, 'sawtooth'], [90, .08, 'sawtooth']], heal: [[520, .08], [780, .12]], magic: [[880, .06, 'triangle'], [1180, .06, 'triangle'], [1560, .1, 'triangle']], down: [[300, .1], [200, .16]], win: [[523, .1], [659, .1], [784, .1], [1047, .25]], start: [[220, .06, 'sawtooth'], [330, .06, 'sawtooth'], [440, .06, 'sawtooth'], [587, .12, 'sawtooth']] };
function sfx(k) { if (mute) return; try { ac ||= new AudioContext(); let at = ac.currentTime; for (const [f, d, w = 'square'] of SFX[k]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = w; o.frequency.value = f; g.gain.setValueAtTime(.05, at); g.gain.exponentialRampToValueAtTime(.001, at + d); o.connect(g).connect(ac.destination); o.start(at); o.stop(at + d); at += d * .8 } } catch { } }

// ---------- panel under the picture ----------
// panel() shows HTML and waits for a button with data-v. It redraws itself when the language changes.
let cur = null, myTurn = false;
function show(focus = true) {
  if (!cur) return; dock.innerHTML = cur.html(); dock.dataset.kind = cur.kind || '';
  if (focus) { const b = dock.querySelector('input,[data-first],button[data-v]:not(:disabled)'); if (b) b.focus({ preventScroll: true }) }
}
const panel = (html, o = {}) => new Promise(res => { cur = { html, ...o, ...(myTurn ? { kind: 'mine' } : {}), done: v => { cur = null; res(v) } }; show() });
dock.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b && !b.disabled && cur) { sfx('ok'); cur.done(b.dataset.v) } });
dock.addEventListener('submit', e => { e.preventDefault(); if (cur) cur.done(new FormData(e.target).get('name').trim()) });
dock.addEventListener('focusin', e => { hot = e.target.dataset.foe ?? null }); dock.addEventListener('pointerover', e => { const b = e.target.closest('[data-foe]'); if (b) hot = b.dataset.foe });
let hot = null;
const btn = (v, txt, o = {}) => `<button data-v="${v}" ${o.off ? 'disabled' : ''} ${o.x || ''}><span>${txt}</span>${o.r ? `<small>${o.r}</small>` : ''}</button>`;
const back = () => btn('back', t(['Буцах', 'Back']), { x: 'data-back' });
const say = async (who, ...lines) => { for (const l of lines) { tell(who, l); await panel(() => `${who ? `<p class="who">${esc(typeof who === 'string' ? nameOf(who) : t(who))}</p>` : ''}<p class="say">${esc(t(l))}</p>${btn('ok', t(['Цааш', 'Next']), { x: 'class="go"' })}`) } };
const ask = async (who, q, opts) => +await panel(() => `${who ? `<p class="who">${esc(typeof who === 'string' ? nameOf(who) : t(who))}</p>` : ''}<p class="say">${esc(t(q))}</p><div class="list">${opts.map((o, i) => btn(i, esc(t(o)))).join('')}</div>`);
const bar = (v, m, c) => `<i class="bar ${c}"><b style="width:${Math.max(0, Math.min(100, v / m * 100))}%"></b></i>`;
const hearts = c => c.id === 'me' ? '' : `<span class="hearts" role="img" aria-label="${t(['Нөхөрлөл', 'Friendship'])} ${rank(c)}/3">${c.heart === 'love' ? `<em class="love">${t(['Хос', 'Together'])}</em>` : ''}${'♥'.repeat(rank(c))}<s>${'♥'.repeat(3 - rank(c))}</s></span>`;
const strip = active => `<div class="strip">${party().map(c => { const s = stats(c); return `<div class="${c.hp <= 0 ? 'ko' : ''} ${active === c.id ? 'on' : ''}"><b>${esc(nameOf(c.id))}</b><span>${t(['Амь', 'HP'])} ${c.hp}/${s.hp}</span>${bar(c.hp, s.hp, 'hp')}<span>${t(['Ид', 'MP'])} ${c.mp}/${s.mp}</span>${bar(c.mp, s.mp, 'mp')}</div>` }).join('')}</div>`;

// ---------- picture ----------
let k = 2, mode = 'title', B = null, fx = [], pos = { x: G.x, y: G.y, fx: G.x, fy: G.y, t: 1 }, held = [], fade = 0, clock = 0;
function size() { const r = $('#screen').getBoundingClientRect(), d = devicePixelRatio || 1, z = Math.min(r.width / W, r.height / H), f = Math.floor(z * d) / d, fit = f / z > .9 ? f : z; k = Math.max(1, Math.ceil(fit * d - .01)); cv.width = W * k; cv.height = H * k; cv.style.width = W * fit + 'px'; cv.style.height = H * fit + 'px' }
new ResizeObserver(size).observe($('#screen'));
const img = (s, x, y, z = 1, flip) => { cx.save(); cx.translate(Math.round(x), Math.round(y)); if (flip) { cx.translate(s.width * z, 0); cx.scale(-1, 1) } cx.drawImage(s, 0, 0, s.width * z, s.height * z); cx.restore() };
const at = (x, y) => MAPS[G.map].rows[y]?.[x] ?? '#';
const chestId = (x, y) => MAPS[G.map].rows.slice(0, y).join('').split('c').length - 1 + MAPS[G.map].rows[y].slice(0, x).split('c').length - 1;
const PEOPLE = { e: { skin: '#e8b48c', hair: '#e6e2da', cloth: '#7b4a8c', style: 'long', gear: 'none', beard: true }, v: { skin: '#c98a62', hair: '#2b1512', cloth: '#b0713a', style: 'bob', gear: 'none' } };
const WHO = { b: 'boss', h: 'hr', d: 'des', s: 'sales', a: 'acc', i: 'it' }, BOSS = { forest: 'treant', cave: 'golem', castle: 'dragon' };
function ent(ch) { // who stands on this map letter right now
  if (ch === 'c') return 'chest'; if (ch === 'm') return G.flags[BOSS[G.map]] ? null : 'boss';
  if (PEOPLE[ch]) return 'npc'; if (WHO[ch]) return G.all[WHO[ch]] ? null : 'hero'; return null }
const solid = (x, y) => { const c = at(x, y); return '#~LRHPWSI'.includes(c) || !!ent(c) };
function drawMap(now) {
  const m = MAPS[G.map], w = m.rows[0].length, h = m.rows.length, px = pos.fx + (pos.x - pos.fx) * pos.t, py = pos.fy + (pos.y - pos.fy) * pos.t;
  const ox = Math.round(Math.max(0, Math.min(w * 16 - W, px * 16 + 8 - W / 2))), oy = Math.round(Math.max(0, Math.min(h * 16 - H, py * 16 + 8 - H / 2))), f = Math.floor(now / 450) % 2, tall = [];
  for (let y = oy >> 4; y <= (oy + H) >> 4; y++) for (let x = ox >> 4; x <= (ox + W) >> 4; x++) {
    const c = at(x, y), v = Math.floor(Art.noise(x, y) * 5), tree = c === '#' && m.ground === 'grass', X = x * 16 - ox, Y = y * 16 - oy, flat = /[a-z]/.test(c) || tree ? '.' : c;
    img(Art.tile(flat, m.ground, '~L'.includes(c) ? 0 : v, '~LW'.includes(c) ? f : 0), X, Y);
    if (tree) tall.push([y * 16 + 14, () => img(Art.tile('T', 'grass', v % 2, 0), X, Y - 8)]);
    const e = ent(c);
    if (e === 'chest') tall.push([y * 16, () => img(Art.chest(G.got.includes(G.map + chestId(x, y))), X, Y - 1)]);
    if (e === 'npc' || e === 'hero') tall.push([y * 16 + 12, () => { shadow(X, Y); img(Art.person(e === 'npc' ? PEOPLE[c] : HEROES[WHO[c]], 'down', Math.floor(now / 600 + x) % 2), X, Y - 4); if (e === 'hero') { cx.fillStyle = '#17111f'; cx.fillRect(X + 6, Y - 14 + f, 4, 9); cx.fillStyle = '#ffd23e'; cx.fillRect(X + 7, Y - 13 + f, 2, 4); cx.fillRect(X + 7, Y - 8 + f, 2, 2) } }]);
    if (e === 'boss') { const s = Art.foe(BOSS[G.map]); tall.push([y * 16 + 15, () => img(s, X + 8 - s.width / 2, Y + 15 - s.height + f)]) }
  }
  tall.push([py * 16 + 13, () => { const X = px * 16 - ox, Y = py * 16 - oy; shadow(X, Y); img(Art.person(HEROES[net.hero || 'me'], G.dir === 'right' ? 'left' : G.dir, pos.t < 1 ? Math.floor(now / 130) % 2 : 0), X, Y - 4, 1, G.dir === 'right') }]);
  for (const o of net.spots) if (HEROES[o.id]) { const X = o.px * 16 - ox, Y = o.py * 16 - oy, mv = Math.abs(o.px - o.x) + Math.abs(o.py - o.y) > .05; tall.push([o.py * 16 + 12, () => { shadow(X, Y); img(Art.person(HEROES[o.id], o.dir === 'right' ? 'left' : o.dir, mv ? Math.floor(now / 130) % 2 : 0), X, Y - 4, 1, o.dir === 'right'); tag(nameOf(o.id), X, Y) }]) }
  tall.sort((a, b) => a[0] - b[0]).forEach(a => a[1]());
}
const tag = (n, x, y) => { cx.font = '600 9px Handjet,monospace'; cx.textAlign = 'center'; cx.lineWidth = 2.5; cx.lineJoin = 'round'; cx.strokeStyle = '#17111f'; cx.fillStyle = '#fff'; cx.strokeText(n, x + 8, y - 7); cx.fillText(n, x + 8, y - 7) };
const shadow = (x, y) => { cx.fillStyle = '#0004'; cx.fillRect(Math.round(x) + 3, Math.round(y) + 12, 10, 3) };
const SPOT = [[[36, 60]], [[4, 44], [66, 84]], [[4, 36], [70, 66], [6, 106]]];
const spot = u => { if (!u.side) { const i = B.heroes.indexOf(u), n = B.heroes.length; return [186 + (i % 2) * 14, 84 - n * 6 + i * 27, 32, 36] } const s = Art.foe(u.id), i = B.foes.indexOf(u); if (FOES[u.id].boss) return [u.id === 'dragon' ? 2 : 24, 170 - s.height * 2, s.width * 2, s.height * 2]; return [...SPOT[B.foes.length - 1][i], 64, 64] };
function drawBattle(now) {
  img(Art.scene(G.map), 0, 0); const f = Math.floor(now / 500) % 2;
  for (const u of [...B.foes, ...B.heroes]) {
    let [x, y] = spot(u); const hit = fx.find(e => e.u === u && e.k === 'hit' && now - e.at < 380), go = fx.find(e => e.u === u && e.k === 'go' && now - e.at < 330);
    if (u.side && u.hp <= 0 && !(hit)) continue; if (hit && Math.floor((now - hit.at) / 60) % 2) continue;
    if (hit) x += u.side ? -3 : 3; if (go) x += Math.sin((now - go.at) / 330 * Math.PI) * (u.side ? 14 : -18);
    if (u.side) { const s = Art.foe(u.id); cx.fillStyle = '#0004'; cx.fillRect(x + s.width * .3, y + s.height * 2 - 5, s.width * 1.4, 5); img(s, x, y + (FOES[u.id].boss ? 0 : f * 2), 2);
      if (hot !== null && B.foes[hot] === u) { cx.fillStyle = '#17111f'; cx.fillRect(x + s.width - 6, y - 11 + f, 13, 10); cx.fillStyle = '#ffd23e'; for (let i = 0; i < 5; i++) cx.fillRect(x + s.width - 4 + i, y - 9 + i + f, 9 - i * 2, 1) } }
    else { const o = HEROES[u.id], g = GEAR[u.c.w], down = u.hp <= 0; cx.fillStyle = '#0004'; cx.fillRect(x + 4, y + 31, 26, 5);
      if (down) { cx.save(); cx.translate(x + 34, y + 12); cx.rotate(Math.PI / 2); img(Art.person(o, 'left', 0), -4, -2, 1.5); cx.restore(); continue }
      const wp = Art.weapon(USES[u.id], g ? Math.min(3, Math.floor((g.atk + (g.mag || 0)) / 6)) : 0); img(Art.person(o, 'left', now % 1000 < 500 ? 0 : 1), x, y, 2); img(wp, x - 13, y + (USES[u.id] === 'blade' ? -7 : -2), 1.5 );
      if (turn === u) { cx.fillStyle = '#17111f'; cx.fillRect(x + 10, y - 10 + f, 13, 9); cx.fillStyle = '#7fe3ff'; for (let i = 0; i < 5; i++) cx.fillRect(x + 12 + i, y - 8 + i + f, 9 - i * 2, 1) }
      if (u.up) { cx.fillStyle = '#ff9a3c'; cx.fillRect(x + 33, y + 4 + f, 3, 8) } if (u.guard) { cx.fillStyle = '#7fc4e8'; cx.fillRect(x - 6, y + 8, 3, 22) } }
  }
  const EL = { fire: ['#ffd23e', '#f0672c', '#c8324a'], ice: ['#e9f8ff', '#8fd6ff', '#4c93dd'], bolt: ['#fff8b8', '#ffe04a', '#b9a2ff'], holy: ['#ffffff', '#fff1a8', '#ffd1f0'], heal: ['#c9ffc0', '#6fe39a', '#ffffff'] };
  fx = fx.filter(e => now - e.at < 900);
  for (const e of fx) { if (!e.u) continue; const [x, y, w, h] = spot(e.u), a = now - e.at;
    if (e.el && a < 520) { const c = EL[e.el]; for (let i = 0; i < 26; i++) { const q = Art.noise(i, e.seed), r = Art.noise(e.seed, i + 9), up2 = e.el === 'ice' || e.el === 'bolt' ? -1 : 1; cx.fillStyle = c[i % 3]; const s = e.el === 'bolt' ? 2 : 3; cx.fillRect(Math.round(x + q * w), Math.round(y + h * r - up2 * a / 520 * 26), s, e.el === 'bolt' ? 9 : s) } }
    if (e.txt) { cx.font = `700 ${e.big ? 17 : 14}px Handjet,monospace`; cx.textAlign = 'center'; cx.lineWidth = 3; cx.lineJoin = 'round'; cx.strokeStyle = '#17111f'; cx.fillStyle = e.c; const X = Math.min(W - 16, x + w / 2), Y = Math.max(16, y + h * .4) - Math.min(1, a / 260) * 14; cx.strokeText(e.txt, X, Y); cx.fillText(e.txt, X, Y) } }
}
function drawTitle(now) {
  img(Art.scene('castle'), 0, 0); img(Art.foe('dragon'), 4, 20 + Math.round(Math.sin(now / 700) * 2), 2);
  Object.keys(HEROES).forEach((id, i) => img(Art.person(HEROES[id], 'left', Math.floor(now / 400 + i) % 2), 176 + (i % 2) * 28, 40 + i * 17, 2));
}
let turn = null, last = 0;
function frame(now) {
  const dt = Math.min(50, now - last); last = now;
  if (mode === 'map') walk(dt); for (const o of net.spots) { const q = Math.min(1, dt / 90); if (Math.abs(o.x - o.px) + Math.abs(o.y - o.py) > 3) { o.px = o.x; o.py = o.y } o.px += (o.x - o.px) * q; o.py += (o.y - o.py) * q }
  cx.setTransform(k, 0, 0, k, 0, 0); cx.imageSmoothingEnabled = false; cx.fillStyle = '#17111f'; cx.fillRect(0, 0, W, H);
  if (mode === 'battle' && B) drawBattle(now); else if (mode === 'title') drawTitle(now); else drawMap(now);
  if (fade > 0) { cx.fillStyle = '#17111f'; const n = Math.ceil(fade * 8); for (let y = 0; y < H; y += 8) cx.fillRect(0, y, W, n) }
  requestAnimationFrame(frame);
}
async function wipe(fn) { for (let i = 1; i <= 8; i++) { fade = i / 8; await sleep(28) } fn(); for (let i = 7; i >= 0; i--) { fade = i / 8; await sleep(28) } }

// ---------- walking ----------
let busy = true, calm = 6;
function walk(dt) {
  if (pos.t < 1) { pos.t = Math.min(1, pos.t + dt / 150); if (pos.t === 1) arrive(); if (pos.t < 1 || busy) return }
  if (busy || !held.length) return;
  const d = held[held.length - 1], [a, b] = DIR[d], x = G.x + a, y = G.y + b; G.dir = d;
  if (y < 0 || y >= MAPS[G.map].rows.length || solid(x, y) || net.role === 'guest' && '<>'.includes(at(x, y))) return;
  pos = { fx: G.x, fy: G.y, x, y, t: 0 }; G.x = x; G.y = y;
}
function arrive() {
  if (net.role === 'guest') return;
  const m = MAPS[G.map], ex = m.exits[at(G.x, G.y)];
  if (ex) return event(() => wipe(() => { [G.map, G.x, G.y, G.dir] = ex; settle(); calm = 5 }));
  if (m.foes && --calm < 0 && Math.random() < m.rate) { calm = 6; const n = G.party.length < 2 ? 1 + (Math.random() < .3) : 1 + rnd(3); event(() => battle(Array.from({ length: n }, () => m.foes[rnd(m.foes.length)]))) }
}
const settle = () => { pos = { x: G.x, y: G.y, fx: G.x, fy: G.y, t: 1 } };
async function event(fn) { if (busy) return; busy = true; try { await fn() } finally { explore() } }
function goal() {
  const f = G.flags;
  if (f.dragon) return ['Хугацаа дууслаа. Та бүхэн чөлөөтэй!', 'The deadline has passed. You are all free!'];
  if (!f.elder) return ['Тосгоны ахлагчтай ярь.', 'Talk to the village elder.'];
  if (G.party.length < 2) return ['Тосгоноос ажлын хамтрагчаа ол.', 'Find your colleagues in the village.'];
  if (!f.treant) return ['Тосгоны зүүн талын ойд Ойн эзнийг ял.', 'Beat the Forest lord in the forest to the east.'];
  if (!f.golem) return ['Агуйн гүн дэх Тайлангийн големийг ял.', 'Beat the Report golem deep in the cave.'];
  return ['Цайзад хүрч, Хугацаа луутай тулалд.', 'Reach the keep and face the dragon Deadline.'];
}
function explore() {
  seat(); store(); busy = false; held = held.filter(d => !d.startsWith('!')); mode = 'map';
  panel(() => `<p class="goal"><b>${esc(t(MAPS[G.map].n))}</b> ${esc(t(goal()))}</p>${strip()}<div class="pad">${['up', 'left', 'right', 'down'].map(d => `<button class="arrow ${d}" data-dir="${d}" aria-label="${t({ up: ['Дээш', 'Up'], down: ['Доош', 'Down'], left: ['Зүүн', 'Left'], right: ['Баруун', 'Right'] }[d])}">${{ up: '▲', down: '▼', left: '◀', right: '▶' }[d]}</button>`).join('')}</div><div class="acts"><button data-act="use" class="go">${t(['Ярих / Нээх', 'Talk / Open'])}</button><button data-act="menu">${t(['Цэс', 'Menu'])}</button></div><p class="keys">${t(['Сум эсвэл WASD: алхах. Enter: ярих, нээх. Esc: цэс.', 'Arrows or WASD: walk. Enter: talk, open. Esc: menu.'])}</p>`, { kind: 'map' });
  document.activeElement.blur(); net.heard = ''; snap();
}
const wake = () => { if (cur?.kind === 'map') cur = null };
function use() {
  if (busy || pos.t < 1) return; const [a, b] = DIR[G.dir], x = G.x + a, y = G.y + b, c = at(x, y), e = ent(c); let fn;
  if (e === 'chest') fn = () => openChest(x, y); else if (e === 'npc') fn = c === 'e' ? elder : villager; else if (e === 'hero') fn = () => join(WHO[c]);
  else if (e === 'boss') fn = bossFight; else if (c === 'S') fn = shop; else if (c === 'I') fn = inn; else if (c === 'W') fn = () => camp(true);
  if (fn) { wake(); sfx('ok'); event(fn) }
}

// ---------- people ----------
const ELDER = ['Ахлагч', 'Elder'];
async function elder() {
  if (G.flags.dragon) return say(ELDER, ['Тэнгэр цэлмэг байна. Хүссэн үедээ эндээс гарч болно. Эсвэл үдийн цай уугаад явна уу.', 'The sky is clear. You can go home whenever you like. Or stay for lunch.']);
  if (!G.flags.elder) { await say(ELDER, ['Чи оффисоос ирсэн үү? Бүгд л тэгдэг. «Хугацаа» нэртэй луу та нарыг энд татаж авчирсан.', 'From an office, are you? They all are. A dragon named Deadline dragged you here.'],
    ['Чиний хамтрагчид энэ нутгаар тарсан. Энд тэд баатрууд болжээ.', 'Your colleagues are scattered across this land. Here, they have become heroes.'],
    ['Тэднийг ол. Гал дээр хамт сууж, нөхөрлө. Хүчтэй нөхөрлөл шинэ чадвар нээдэг.', 'Find them. Sit by the fire together and become friends. Strong friendships unlock new powers.'],
    ['Май, замдаа хэрэглээрэй.', 'Here, for the road.']); G.flags.elder = 1; add(G.bag, 'potion', 2); add(G.bag, 'pie', 1); return say('', ['2 улаан эм, 1 хуушуур авлаа.', 'You got 2 red potions and 1 khuushuur.']) }
  await say(ELDER, goal(), ['Мангас бүрд сул тал бий. Мод галаас, араг яс ариун гэрлээс, цаасан голем аянгаас айдаг.', 'Every monster has a weakness. Trees fear fire, skeletons fear holy light, paper golems fear lightning.']);
}
const villager = () => say(['Тосгоны оршин суугч', 'Villager'], ['Хуушуур бэлэглэвэл хүн бүр найз болдог. Дэлгүүрээс аваарай.', 'Give someone a khuushuur and you have a friend. The shop sells them.'], ['Гал дээр амарсны дараа нэг хүнтэй ярилцаж болно.', 'After resting at a campfire, you can talk with one friend.']);
const JOIN = {
  boss: [[['{me}? Чи ч бас энд үү! Намайг хуягтай болгочихож. Хурлын өрөө ч алга.', "{me}? You're here too! They put me in armour. There isn't even a meeting room."], ['Би багаа гэрт нь хүргэх ёстой. Замаа зааж өг, би урд нь явъя.', 'I have to get my team home. Show me the way and I will walk in front.']], [['Хамт явцгаая!', "Let's go together!"], ['Удахгүй эргэж ирье.', "I'll come back soon."]]],
  hr: [[['Өө, {me}! Чи өлсөж байна уу? Хаана нэг газраа шалбалсан уу?', '{me}! Are you hungry? Are you hurt anywhere?'], ['Миний гар гэрэлтээд байгаа. Барихаар шарх эдгэдэг болчихож.', 'My hands keep glowing. When I touch a wound, it heals.']], [['Бидэнд чи хэрэгтэй байна.', 'We need you.'], ['Түр хүлээж байгаарай.', 'Wait here a little.']]],
  des: [[['Зогс! ...Аа, {me}. Чиний нөмрөг энэ ойн өнгөтэй огт зохихгүй байна.', 'Halt! ...Oh, {me}. Your cloak clashes with this entire forest.'], ['Би энэ нумыг өөрөө засаж зассан. Одоо хэзээ ч алдахгүй.', 'I redesigned this bow myself. It never misses now.']], [['Чиний нарийн нүд хэрэгтэй.', 'We could use your sharp eyes.'], ['Дараа ирье.', 'Maybe later.']]],
  sales: [[['ХАХА! {me}! Чи миний сүхийг хар! Яг хямдралтай байсан юм!', 'HAHA! {me}! Look at my axe! It was on sale!'], ['Луутай хэлэлцээр хийх гэж байна уу? Би ЗААВАЛ явна.', 'You are going to negotiate with a dragon? I am coming, no question.']], [['Чамгүйгээр болохгүй.', "Couldn't do it without you."], ['Одоохондоо үгүй.', 'Not just yet.']]],
  acc: [[['Зогс. Энэ агуй руу хэн зөвшөөрсөн бэ? ...{me} юм уу.', 'Stop. Who approved this cave visit? ...Oh, {me}.'], ['Би явъя. Гэхдээ урьдчилгаа 50 алт. Баримт өгнө.', 'I will come. My advance is 50 gold. You will get a receipt.']], [['50 алт төлөх', 'Pay 50 gold'], ['Мөнгөө бодъё.', 'Let me check the budget.']]],
  it: [[['Наад хаалгаа хаа, аянга нэвтэрнэ. {me}? Чи асуудалтай юу?', 'Close the door, you are letting the lightning out. {me}? Do you have a problem?'], ['Луу уу? Унтраагаад асааж үзсэн үү?', 'A dragon? Have you tried turning it off and on again?']], [['Унтраах гэж л байна. Тусална уу?', "That's the plan. Will you help switch it off?"], ['Дараа эргэж ирье.', "I'll come back later."]]],
};
const me = l => l.map(x => x.replace('{me}', G.name || t(HEROES.me.name)));
async function join(id) {
  const [lines, opts] = JOIN[id]; await say(id, ...lines.map(me));
  if (await ask(id, [t(HEROES[id].cls) + '. ' + t(['Багт авах уу?', 'Take them along?']), t(HEROES[id].cls) + '. ' + t(['Багт авах уу?', 'Take them along?'])], opts)) return;
  if (id === 'acc') { if (G.gold < 50) return say(id, ['Төсөв хүрэлцэхгүй байна. 50 алттай ирээрэй.', 'Insufficient funds. Come back with 50 gold.']); G.gold -= 50 }
  G.all[id] = recruit(id, Math.max(1, G.all.me.lv - (G.all.me.lv > 3 ? 1 : 0))); const full = G.party.length >= 4; if (!full) G.party.push(id); sfx('win');
  await say('', [`${nameOf(id)} багт нэгдлээ!` + (full ? ' Баг дүүрэн тул нөөцөд байна. Цэс, Баг хэсгээс солино.' : ''), `${nameOf(id)} joined you!` + (full ? ' Your team is full, so they wait in reserve. Swap in Menu, Team.' : '')]);
}
async function openChest(x, y) {
  const n = chestId(x, y), key = G.map + n, it = MAPS[G.map].chests[n]; if (G.got.includes(key)) return say('', ['Хоосон байна.', 'It is empty.']);
  G.got.push(key); add(ITEMS[it] ? G.bag : G.gear, it); sfx('win'); const N = (ITEMS[it] || GEAR[it]).n;
  await say('', [`Олсон зүйл: ${N[0]}.` + (GEAR[it] ? ' Цэс, Зэвсэг хэсгээс өмсөнө.' : ''), `You found: ${N[1]}.` + (GEAR[it] ? ' Put it on in Menu, Gear.' : '')]);
}
async function bossFight() {
  const id = BOSS[G.map], n = FOES[id].n; await say(n, { treant: ['Уншаагүй имэйл 9999... Хэн ч гарч чадахгүй...', '9,999 unread emails... none shall leave...'], golem: ['ТАЙЛАН. ГУРВАН ХУВЬ. ТАМГАТАЙ.', 'REPORT. IN TRIPLICATE. STAMPED.'], dragon: ['Би бол Хугацаа. Надаас хэн ч зугтаж чадаагүй. Та нар ХОЦОРСОН.', 'I am Deadline. No one has ever escaped me. You are LATE.'] }[id]);
  if (await ask(n, ['Тулалдах уу?', 'Fight?'], [['Тулалдъя!', 'Fight!'], ['Эхлээд бэлдье.', 'Prepare first.']])) return;
  if (!await battle([id])) return; G.flags[id] = 1;
  if (id === 'treant') await say('', ['Ойн зүүн урд зам нээгдлээ. Дэлгүүрт шинэ бараа ирлээ.', 'The way south is open. The shop has new stock.']);
  if (id === 'golem') await say('', ['Цайзын шат нээгдлээ. Дэлгүүрт шинэ бараа ирлээ.', 'The stairs to the keep are open. The shop has new stock.']);
  if (id === 'dragon') await ending();
}
async function ending() {
  await say(FOES.dragon.n, ['Би... хоцорлоо...', 'I am... overdue...']); const fr = Object.values(G.all).filter(c => c.id !== 'me');
  const best = fr.sort((a, b) => (b.heart === 'love') - (a.heart === 'love') || b.bond - a.bond)[0];
  await say('', ['Луу утаа болон замхарч, тэнгэр цэлмэв. Хол газар оффисын кофены машин дуугарна.', 'The dragon fades into smoke and the sky clears. Far away, the office coffee machine beeps.']);
  if (best) await say(best.id, best.heart === 'love' ? ['Маргааш болзоонд явах уу? Энэ удаад луугүйгээр.', 'Will you go on a date with me tomorrow? No dragons this time.'] : rank(best) >= 3 ? ['Маргааш ажил дээрээ хамт хоол идэх үү? Өдөр бүр ч болно.', 'Lunch together tomorrow, back at work? Every day is fine too.'] : rank(best) >= 1 ? ['Чамтай хамт байхад сайхан байлаа. Маргааш уулзъя.', 'It was good to have you there. See you tomorrow.'] : ['Бид бараг ярилцсангүй. Маргааш кофе ууя?', 'We hardly talked. Coffee tomorrow?']);
  await panel(() => `<h2>${t(['Төгсгөл', 'The End'])}</h2><p>${t(['Хугацаа ялагдлаа. Түвшин', 'Deadline is defeated. Level'])} ${G.all.me.lv}.</p><ul class="plain">${fr.map(c => `<li><b>${esc(nameOf(c.id))}</b> ${hearts(c)}</li>`).join('')}</ul>${btn('ok', t(['Үргэлжлүүлэн тоглох', 'Keep playing']), { x: 'class="go"' })}`);
}

// ---------- rest and friendship ----------
const refill = () => Object.values(G.all).forEach(c => { const s = stats(c); c.hp = s.hp; c.mp = s.mp });
async function befriend(c, n) { const r = rank(c); c.bond += n; if (rank(c) > r) { sfx('win'); const sk = LEARN[c.id].find(x => (SKILLS[x].bond || 0) === rank(c)), nm = nameOf(c.id);
  await say('', [`${nm}: нөхөрлөл ${rank(c)}/3 болов! Бүх үзүүлэлт нэмэгдлээ.` + (sk ? ` Шинэ чадвар: ${SKILLS[sk].n[0]}.` : '') + (rank(c) === 3 ? ' Одоо таныг үхлийн цохилтоос хамгаална.' : ''), `${nm}: friendship is now ${rank(c)}/3! All stats went up.` + (sk ? ` New power: ${SKILLS[sk].n[1]}.` : '') + (rank(c) === 3 ? ' They will now shield you from a killing blow.' : '')]) } }
async function camp() {
  await wipe(refill); sfx('heal'); store();
  const taken = Object.values(G.all).some(c => c.heart === 'love'), dream = c => c.talks >= 3 && rank(c) >= 3 && !c.heart && !taken && HEROES[c.id].love && !claimed(c.id);
  const free = Object.values(G.all).filter(c => c.id !== 'me' && (c.talks < 3 && rank(c) >= c.talks || dream(c))), any = Object.keys(G.all).length > 1;
  if (!free.length) return say('', any ? ['Бүгд амарч, амь, ид дүүрлээ. Дахин ярилцахын тулд хамт тулалдаж эсвэл хуушуур бэлэглэж дотносоорой.', 'Everyone is rested and healed. To talk more, grow closer by fighting together or sharing khuushuur.'] : ['Та амарлаа. Амь, ид дүүрлээ.', 'You rest. HP and MP are full.']);
  const i = await ask('', ['Бүгд амарч, амь, ид дүүрлээ. Хэнтэй хамт суух вэ?', 'Everyone is rested and healed. Who do you sit with?'], [...free.map(c => { const n = `${nameOf(c.id)}, ${t(HEROES[c.id].job)}`; return [n, n] }), ['Унтъя', 'Just sleep']]);
  const c = free[i]; if (!c) return;
  if (dream(c)) return stars(c);
  const [line, ...ans] = HEROES[c.id].talks[c.talks], o = ans.map((a, j) => [Math.random(), a]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
  const p = o[await ask(c.id, line, o.map(a => a[0]))]; await say(c.id, p[1]); c.talks++;
  if (p[2]) await say('', [`${nameOf(c.id)}: нөхөрлөл +${p[2]}`, `${nameOf(c.id)}: friendship +${p[2]}`]); await befriend(c, p[2]);
}
// Being more than friends is the player's choice, and saying nothing keeps the question open.
async function stars(c) {
  const n = nameOf(c.id); await say('', ['Бусад нь унтжээ. Тэнгэрт од түгсэн байна.', 'The others are asleep. The sky is full of stars.']);
  const i = await ask('', [`${n} чиний хажууд сууж байна. Юу хэлэх вэ?`, `${n} is sitting next to you. What do you say?`], [['Чи надад найзаас илүү санагддаг.', 'You mean more to me than a friend.'], ['Чам шиг найзтай болсондоо баяртай байна.', "I'm so glad you're my friend."], ['Зүгээр л од харъя.', "Let's just watch the stars."]]);
  if (i === 0) { c.heart = 'love'; await say(c.id, HEROES[c.id].love); sfx('win'); await say('', [`Та ${n} хоёр хос боллоо.`, `You and ${n} are together now.`]) }
  if (i === 1) { c.heart = 'friend'; await say(c.id, ['Би ч бас. Үргэлж ийм байгаарай.', 'Me too. Always stay like this.']) }
  if (i === 2) await say('', ['Та хоёр удаан дуугүй суулаа. Сайхан чимээгүй байлаа.', 'You sit quietly for a long time. It is a good kind of quiet.']);
}
async function inn() { if (await ask(['Буудлын эзэн', 'Innkeeper'], ['Өрөө 10 алт. Цай үнэгүй.', 'A room is 10 gold. The tea is free.'], [['Амрах (10 алт)', 'Rest (10 gold)'], ['Дараа', 'Not now']])) return; if (G.gold < 10) return say(['Буудлын эзэн', 'Innkeeper'], ['Мөнгө хүрэхгүй байна уу? За, өнөөдөр үнэгүй.', "Short on gold? All right, it's free tonight."], ['Дараа төлөөрэй.', 'Pay me back some day.']).then(camp); G.gold -= 10; await camp() }
const effect = g => [g.atk && `${t(['Довтолгоо', 'Attack'])} +${g.atk}`, g.mag && `${t(['Шид', 'Magic'])} +${g.mag}`, g.def && `${t(['Хамгаалалт', 'Defence'])} +${g.def}`].filter(Boolean).join(', ');
const users = g => Object.keys(G.all).filter(id => !g.kind || USES[id] === g.kind).map(nameOf).join(', ');
async function shop() {
  const f = G.flags, list = ['potion', 'pie', 'ether', 'feather', ...(f.treant ? ['hipotion'] : []), 'ironblade', 'oakbow', 'ashstaff', 'leather', ...(f.treant ? ['chain'] : []), ...(f.golem ? ['steelblade', 'hornbow', 'runestaff'] : f.treant ? ['steelblade'] : [])];
  for (let msg = ''; ;) {
    const v = await panel(() => `<p class="who">${t(['Дэлгүүр', 'Shop'])}<span class="gold">${G.gold} ${t(['алт', 'gold'])}</span></p>${msg ? `<p role="status">${esc(t(msg))}</p>` : ''}<div class="list">${list.map(i => { const it = ITEMS[i] || GEAR[i]; return btn(i, `<b>${t(it.n)}</b><em>${ITEMS[i] ? t(it.d) : `${effect(it)}. ${esc(users(it)) || t(['Одоохондоо хэрэглэх хүнгүй', 'Nobody can use it yet'])}`}</em>`, { r: `${it.cost}`, off: G.gold < it.cost }) }).join('')}</div>${back()}`);
    if (v === 'back') return; const it = ITEMS[v] || GEAR[v]; G.gold -= it.cost; add(ITEMS[v] ? G.bag : G.gear, v); msg = [`${it.n[0]}: авлаа.` + (GEAR[v] ? ' Цэс, Зэвсэг хэсгээс өмсөнө.' : ''), `Bought: ${it.n[1]}.` + (GEAR[v] ? ' Put it on in Menu, Gear.' : '')]
  }
}

// ---------- menu ----------
const STAT = { hp: ['Амь', 'HP'], mp: ['Ид', 'MP'], atk: ['Довтолгоо', 'Attack'], mag: ['Шид', 'Magic'], def: ['Хамгаалалт', 'Defence'], spd: ['Хурд', 'Speed'] };
const face = id => `<img alt="" src="${Art.person(HEROES[id], 'down', 0).toDataURL()}">`;
const card = c => `${face(c.id)}<b>${esc(nameOf(c.id))}</b> ${hearts(c)}<em>${t(HEROES[c.id].cls)}, ${t(['түвшин', 'level'])} ${c.lv}. ${t(HEROES[c.id].job)}</em>`;
const chooseHero = (title, l, right = () => '') => panel(() => `<h2>${t(title)}</h2><div class="list faces">${l.map(c => btn(c.id, card(c), { r: right(c) })).join('')}</div>${back()}`);
async function menu() {
  for (; ;) {
    const v = await panel(() => `<h2>${t(['Цэс', 'Menu'])}<span class="gold">${G.gold} ${t(['алт', 'gold'])}</span></h2><div class="grid">${[['team', ['Баг', 'Team']], ['gear', ['Зэвсэг', 'Gear']], ['items', ['Эд зүйл', 'Items']], ['magic', ['Эдгээх', 'Heal']], ['net', ['Хамт тоглох', 'Play together']], ['fast', G.fast ? ['Тулаан: хурдан', 'Battles: fast'] : ['Тулаан: энгийн', 'Battles: normal']], ['mute', mute ? ['Дуу: хаалттай', 'Sound: off'] : ['Дуу: нээлттэй', 'Sound: on']]].map(([a, b]) => btn(a, t(b))).join('')}</div>${btn('back', t(['Тоглоом руу буцах', 'Back to the game']), { x: 'data-back class="go"' })}`);
    if (v === 'back') return; if (v === 'fast') G.fast = !G.fast; if (v === 'mute') { mute = !mute; store() }
    if (v === 'net') await room(); if (v === 'team') await team(); if (v === 'gear') await gear(); if (v === 'items') await items(); if (v === 'magic') await healMenu();
  }
}
async function team() {
  for (; ;) {
    const id = await chooseHero(['Баг', 'Team'], Object.values(G.all), c => G.party.includes(c.id) ? t(['Тулаанд', 'Fighting']) : t(['Нөөцөд', 'Reserve'])); if (id === 'back') return;
    const c = G.all[id], s = stats(c), inP = G.party.includes(id);
    const v = await panel(() => `<p class="card">${card(c)}</p><p>${t(['Туршлага', 'Experience'])} ${c.lv >= MAXLV ? t(['дээд', 'max']) : `${c.xp}/${need(c.lv)}`}${id !== 'me' && rank(c) < 3 ? `. ${t(['Нөхөрлөл', 'Friendship'])} ${c.bond}/${RANKS[rank(c)]}` : ''}</p><dl>${Object.keys(STAT).map(x => `<div><dt>${t(STAT[x])}</dt><dd>${s[x]}</dd></div>`).join('')}</dl><ul class="plain">${LEARN[id].map(x => { const z = SKILLS[x], ok = skillsOf(c).includes(x); return `<li class="${ok ? '' : 'dim'}"><b>${t(z.n)}</b> ${ok ? `${z.mp} ${t(['ид', 'MP'])}` : z.bond ? `${t(['нөхөрлөл', 'friendship'])} ${z.bond}/3` : `${t(['түвшин', 'level'])} ${z.lv}`}</li>` }).join('')}</ul>${id === 'me' ? '' : btn('swap', inP ? t(['Нөөцөд шилжүүлэх', 'Move to reserve']) : t(['Тулаанд оруулах', 'Bring into battle']), { off: !inP && G.party.length >= 4 || claimed(id) })}${claimed(id) ? `<p>${t(['Энэ баатрыг өөр тоглогч удирдаж байна.', 'Another player is controlling this hero.'])}</p>` : ''}${!inP && G.party.length >= 4 ? `<p>${t(['Баг 4 хүнтэй байна. Эхлээд нэгийг нөөцөд шилжүүлнэ үү.', 'The team already has 4. Move someone to reserve first.'])}</p>` : ''}${back()}`);
    if (v === 'swap') G.party = inP ? G.party.filter(x => x !== id) : [...G.party, id];
  }
}
async function gear() {
  for (; ;) {
    const id = await chooseHero(['Зэвсэг', 'Gear'], Object.values(G.all)); if (id === 'back') return; const c = G.all[id];
    for (; ;) {
      const v = await panel(() => { const own = Object.keys(G.gear).filter(g => G.gear[g] > 0 && (!GEAR[g].kind || GEAR[g].kind === USES[id])); return `<p class="card">${card(c)}</p><p>${t(['Зэвсэг', 'Weapon'])}: <b>${c.w ? t(GEAR[c.w].n) : t(['эхлэгчийн', 'beginner'])}</b>. ${t(['Хуяг', 'Armour'])}: <b>${c.a ? t(GEAR[c.a].n) : t(['ажлын хувцас', 'office clothes'])}</b></p>${own.length ? `<div class="list">${own.map(g => btn(g, `<b>${t(GEAR[g].n)}</b><em>${effect(GEAR[g])}</em>`, { r: `×${G.gear[g]}` })).join('')}</div>` : `<p>${t(['Өмсөх өөр зүйл алга. Дэлгүүр, авдар шалгаарай.', 'Nothing else to wear. Try the shop or look for chests.'])}</p>`}${back()}` });
      if (v === 'back') break; const s = GEAR[v].slot; if (c[s]) add(G.gear, c[s]); c[s] = v; G.gear[v]--;
    }
  }
}
const live = c => ({ s: stats(c), get hp() { return c.hp }, set hp(v) { c.hp = v }, get mp() { return c.mp }, set mp(v) { c.mp = v } });
const vit = c => { const s = stats(c); return `${c.hp}/${s.hp}<br>${c.mp}/${s.mp}` };
const fits = (it, c) => it.revive ? c.hp <= 0 : c.hp > 0 && (it.gift && c.id !== 'me' || it.hp && c.hp < stats(c).hp || it.mp && c.mp < stats(c).mp);
async function items() {
  for (; ;) {
    const own = Object.keys(ITEMS).filter(i => G.bag[i] > 0);
    const v = await panel(() => `<h2>${t(['Эд зүйл', 'Items'])}</h2>${own.length ? `<div class="list">${own.map(i => btn(i, `<b>${t(ITEMS[i].n)}</b><em>${t(ITEMS[i].d)}</em>`, { r: `×${G.bag[i]}` })).join('')}</div>` : `<p>${t(['Уут хоосон байна.', 'Your bag is empty.'])}</p>`}${back()}`); if (v === 'back') return;
    const l = Object.values(G.all).filter(c => fits(ITEMS[v], c)); if (!l.length) { await say('', ['Одоо хэнд ч хэрэггүй.', 'Nobody needs that right now.']); continue }
    const id = await chooseHero(ITEMS[v].n, l, vit); if (id === 'back') continue; G.bag[v]--; useItem(ITEMS[v], live(G.all[id])); sfx('heal'); if (ITEMS[v].gift && id !== 'me') await befriend(G.all[id], ITEMS[v].gift);
  }
}
async function healMenu() {
  for (; ;) {
    const h = G.all.hr, need2 = Object.values(G.all).filter(c => c.hp > 0 && c.hp < stats(c).hp); if (!h || h.hp <= 0) return say('', ['Эдгээгч алга. Улаан эм хэрэглээрэй.', 'You have no healer. Use a red potion.']);
    if (!need2.length) return say('', ['Бүгд эрүүл байна.', 'Everyone is healthy.']); if (h.mp < 5) return say('hr', ['Ид дууслаа. Гал дээр амаръя.', "I'm out of magic. Let's rest at a campfire."]);
    const id = await chooseHero(['Хэнийг эдгээх вэ? (5 ид)', 'Heal who? (5 MP)'], need2, vit); if (id === 'back') return; h.mp -= 5; const c = G.all[id]; c.hp = Math.min(stats(c).hp, c.hp + Math.round(stats(h).mag * 2.6)); sfx('heal');
  }
}

// ---------- battle ----------
const foeName = u => t(FOES[u.id].n) + (u.tag ? ' ' + u.tag : ''), unitName = u => u.side ? foeName(u) : nameOf(u.id);
const log = txt => { tell('', txt()); cur = { html: () => `<p class="say" role="status">${esc(t(txt()))}</p>${strip()}`, kind: 'log', done() { } }; show(false) };
const burst = z => { fx.push(z); if (net.role === 'host') { const { u, at, ...r } = z; cast({ t: 'fx', u: [u.side, (u.side ? B.foes : B.heroes).indexOf(u)], ...r }) } };
async function battle(ids) {
  sfx('start'); if (party().every(c => c.hp <= 0)) refill(); await wipe(() => { mode = 'battle'; B = newBattle(party(), ids); fx = [] });
  log(() => { const n = B.foes.map(foeName).join(', '); return [`Дайсан гарч ирлээ: ${n}!`, `Enemies appear: ${n}!`] }); await sleep(900); let fled = false;
  while (!outcome(B) && !fled) {
    const u = nextUnit(B); if (!u || u.hp <= 0) continue; let a;
    if (u.side) a = foeTurn(B, u); else { turn = u; a = await (claimed(u.id) ? remote(u) : command(u)); turn = null; hot = null }
    if (a.do === 'run') { if (Math.random() < .65) { fled = true; log(() => ['Та зугтаж чадлаа!', 'You got away!']); await sleep(700) } else { log(() => ['Зугтаж чадсангүй!', "You couldn't get away!"]); await sleep(700) } continue }
    const what = a.do === 'attack' ? ['довтоллоо', 'attacks'] : a.do === 'guard' ? ['хамгаалж байна', 'is guarding'] : a.do === 'skill' ? SKILLS[a.k].n : a.do === 'item' ? ITEMS[a.k].n : a.m[0];
    log(() => [`${unitName(u)}: ${what[0]}`, a.do === 'attack' || a.do === 'guard' ? `${unitName(u)} ${what[1]}` : `${unitName(u)}: ${what[1]}`]);
    const T = () => performance.now(); burst({ u, k: 'go', at: T() }); await sleep(280); a.pay = n => { G.gold = Math.max(0, G.gold - n) }; a.bag = G.bag;
    for (const e of act(B, u, a)) {
      const z = { u: e.on, at: T(), seed: rnd(99) };
      if (e.t === 'hit') { Object.assign(z, { k: 'hit', txt: String(e.n), big: e.crit || e.weak, c: e.weak ? '#ffd23e' : e.crit ? '#ff9a3c' : '#ffffff', el: e.el }); sfx(e.el ? 'magic' : 'hit') }
      if (e.t === 'heal' || e.t === 'mp') { Object.assign(z, { k: 'heal', txt: '+' + e.n, c: e.t === 'mp' ? '#7fc4ff' : '#8df29a', el: 'heal' }); sfx('heal') }
      if (e.t === 'up' || e.t === 'down') { Object.assign(z, { k: e.t, txt: e.t === 'up' ? '▲' : '▼', c: e.t === 'up' ? '#ff9a3c' : '#7fc4ff' }); sfx('magic') }
      if (e.t === 'cover') { Object.assign(z, { u: e.u, k: 'hit', txt: '♥', big: 1, c: '#ff7d9c' }); sfx('heal'); log(() => [`${nameOf(e.u.id)} урдуур орж таныг хамгааллаа!`, `${nameOf(e.u.id)} jumps in front to protect you!`]); burst(z); await sleep(1100); continue }
      burst(z); show(false); snap(); await sleep(e.ko ? 330 : 170); if (e.ko) sfx('down');
      if (e.weak) { log(() => [`${unitName(e.on)}: сул талыг нь оллоо!`, `${unitName(e.on)}: weak spot!`]); await sleep(300) }
    }
    await sleep(430);
  }
  const r = outcome(B), foes = B.foes;
  if (r === 'lose') { await say('', ['Бүгд унав... Та тосгоны буудалд сэрлээ. Алтныхаа дөрөвний нэгийг алджээ.', 'Everyone has fallen... You wake up at the village inn, a quarter of your gold gone.']); await wipe(() => { G.gold = Math.floor(G.gold * .75); refill(); Object.assign(G, { map: 'village', x: 17, y: 6, dir: 'down' }); settle(); mode = 'map'; B = null }); return false }
  net.heard = ''; if (r === 'win') {
    sfx('win'); const xp = foes.reduce((s, f) => s + FOES[f.id].xp, 0), gold = foes.reduce((s, f) => s + FOES[f.id].g, 0); G.gold += gold;
    const ups = []; for (const c of Object.values(G.all)) { const inP = G.party.includes(c.id), old = stats(c), had = skillsOf(c); if (inP && c.hp <= 0) c.hp = 1; const n = gainXp(c, inP ? xp : Math.round(xp * .7)); if (n) ups.push([c, old, stats(c), skillsOf(c).filter(x => !had.includes(x))]) }
    await say('', [`Яллаа! Туршлага +${xp}, алт +${gold}.`, `Victory! Experience +${xp}, gold +${gold}.`]);
    for (const [c, a, b, sk] of ups) { sfx('win'); await panel(() => `<p class="card">${face(c.id)}<b>${esc(nameOf(c.id))}</b><em class="lvl">${t(['Түвшин ахилаа!', 'Level up!'])} ${c.lv}</em></p><dl class="ups">${Object.keys(STAT).map(x => `<div><dt>${t(STAT[x])}</dt><dd>${a[x]} → <b>${b[x]}</b></dd></div>`).join('')}</dl>${sk.length ? `<p>${t(['Шинэ чадвар', 'New power'])}: <b>${sk.map(x => t(SKILLS[x].n)).join(', ')}</b></p>` : ''}${btn('ok', t(['Цааш', 'Next']), { x: 'class="go"' })}`) }
    for (const c of party()) if (c.id !== 'me') await befriend(c, 1);
  }
  await wipe(() => { mode = 'map'; B = null }); return r === 'win';
}
async function pick(list, title) { const v = await panel(() => `<p class="who">${esc(t(title))}</p><div class="grid">${list.map(u => { const i = (u.side ? B.foes : B.heroes).indexOf(u); return btn(i, esc(unitName(u)), { r: u.side ? bar(u.hp, u.s.hp, 'hp') : `${u.hp}/${u.s.hp}`, x: u.side ? `data-foe="${i}"` : '' }) }).join('')}</div>${back()}`, { kind: 'foes' }); return v === 'back' ? null : (list[0].side ? B.foes : B.heroes)[v] }
async function command(u) {
  const foes = () => B.foes.filter(f => f.hp > 0), boss = B.foes.some(f => FOES[f.id].boss);
  for (; ;) {
    const items = Object.keys(ITEMS).filter(i => G.bag[i] > 0 && i !== 'pie');
    const v = await panel(() => `${strip(u.id)}<div class="grid">${btn('attack', t(['Довтлох', 'Attack']))}${btn('skill', t(['Чадвар', 'Powers']))}${btn('item', t(['Эм', 'Potions']), { off: !items.length })}${btn('guard', t(['Хамгаалах', 'Guard']))}${btn('run', t(['Зугтах', 'Run']), { off: boss })}</div>`, { kind: 'cmd' });
    if (v === 'guard' || v === 'run') return { do: v };
    if (v === 'attack') { const on = await pick(foes(), ['Хэнийг довтлох вэ?', 'Attack who?']); if (on) return { do: 'attack', on } }
    if (v === 'skill') {
      const ko = B.heroes.filter(h => h.hp <= 0), s = await panel(() => `<p class="who">${esc(nameOf(u.id))}<span class="gold">${u.mp} ${t(['ид', 'MP'])}</span></p><div class="grid">${skillsOf(u.c).map(x => btn(x, t(SKILLS[x].n), { r: SKILLS[x].mp || '', off: SKILLS[x].mp > u.mp || SKILLS[x].kind === 'revive' && !ko.length || SKILLS[x].kind === 'coin' && G.gold < 10 })).join('')}</div>${back()}`); if (s === 'back') continue;
      const z = SKILLS[s]; if (z.all) return { do: 'skill', k: s };
      const l = z.kind === 'heal' ? B.heroes.filter(h => h.hp > 0) : z.kind === 'revive' ? ko : foes(), on = await pick(l, z.n); if (on) return { do: 'skill', k: s, on }
    }
    if (v === 'item') {
      const i = await panel(() => `<p class="who">${t(['Эм', 'Potions'])}</p><div class="list">${items.map(i => btn(i, `<b>${t(ITEMS[i].n)}</b><em>${t(ITEMS[i].d)}</em>`, { r: `×${G.bag[i]}` })).join('')}</div>${back()}`); if (i === 'back') continue;
      const l = B.heroes.filter(h => ITEMS[i].revive ? h.hp <= 0 : h.hp > 0); if (!l.length) { await say('', ['Унасан хүн алга.', 'Nobody has fallen.']); continue } const on = await pick(l, ITEMS[i].n); if (on) return { do: 'item', k: i, on }
    }
  }
}

// ---------- input ----------
const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right' };
const press = d => { held = held.filter(x => x !== d); held.push(d) }, lift = d => { held = held.filter(x => x !== d) };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches('input')) return; const d = KEYS[e.code], map = cur?.kind === 'map';
  if (e.target.closest('header') && !d) return;
  if (map) { if (d) { e.preventDefault(); press(d) } else if (['Enter', 'Space'].includes(e.code) && !e.target.closest('button')) { e.preventDefault(); if (!e.repeat) use() } else if (e.code === 'Escape' || e.code === 'KeyM') { e.preventDefault(); openMenu() } return }
  if (d) { e.preventDefault(); const b = [...dock.querySelectorAll('button[data-v]:not(:disabled)')]; if (!b.length) return; const i = b.indexOf(document.activeElement), r = i < 0 ? null : b[i].getBoundingClientRect(); if (!r) return b[0].focus();
    const c = b.filter(x => { const q = x.getBoundingClientRect(); return d === 'left' ? q.right <= r.left + 1 && q.top < r.bottom && q.bottom > r.top : d === 'right' ? q.left >= r.right - 1 && q.top < r.bottom && q.bottom > r.top : d === 'up' ? q.bottom <= r.top + 1 : q.top >= r.bottom - 1 }).sort((x, y) => { const f = z => { const q = z.getBoundingClientRect(); return Math.abs(q.top - r.top) * 4 + Math.abs(q.left - r.left) }; return f(x) - f(y) }); if (c[0]) c[0].focus() }
  else if (e.code === 'Escape') { const b = dock.querySelector('[data-back]'); if (b) { e.preventDefault(); b.click() } }
  else if (['Enter', 'Space'].includes(e.code)) { e.preventDefault(); if (e.repeat) return; const b = document.activeElement?.closest('#dock button') || dock.querySelector('.go'); if (b) b.click() }
});
addEventListener('keyup', e => { const d = KEYS[e.code]; if (d) lift(d); if (e.code === 'Space' && !e.target.matches('input') && !e.target.closest('header')) e.preventDefault() });
addEventListener('blur', () => { held = [] });
dock.addEventListener('pointerdown', e => { const b = e.target.closest('[data-dir]'); if (!b) return; e.preventDefault(); const d = b.dataset.dir; press(d); const up = () => { lift(d); removeEventListener('pointerup', up); removeEventListener('pointercancel', up) }; addEventListener('pointerup', up); addEventListener('pointercancel', up) });
dock.addEventListener('contextmenu', e => { if (e.target.closest('[data-dir]')) e.preventDefault() });
function openMenu() { if (busy || pos.t < 1) return; wake(); event(menu) }
dock.addEventListener('click', e => { const a = e.target.closest('[data-act]')?.dataset.act; if (a === 'use') use(); if (a === 'menu') openMenu() });
$('#lang').onclick = () => { L = L === 'mn' ? 'en' : 'mn'; head(); store(); show(false) };
function head() { document.documentElement.lang = L; document.title = $('#title').textContent = t(['Луугийн хугацаа', "Dragon's Deadline"]); $('#lang').textContent = L === 'mn' ? 'English' : 'Монгол'; $('#lang').lang = L === 'mn' ? 'en' : 'mn' }

// ---------- playing together ----------
const PRE = 'deadline-quest-', clean = v => typeof v === 'string' ? v.replace(/[<>&"]/g, '').slice(0, 400) : Array.isArray(v) ? v.map(clean) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([a, b]) => [clean(a), clean(b)])) : v;
const peerOpts = () => globalThis.QUEST_PEER || {}; // tests point this at a local server
const cast = m => { if (net.role === 'host') for (const g of net.guests) if (g.hero && g.conn.open) g.conn.send(m) };
const tell = (who, l) => { if (net.role === 'host') { net.heard = l; cast({ t: 'log', who: who && typeof who === 'string' ? who : '', l: typeof l === 'string' ? [l, l] : l }) } };
function snap() {
  if (net.role !== 'host') return;
  cast({ t: 'snap', G: { map: G.map, x: G.x, y: G.y, party: G.party, all: G.all, gold: G.gold, bag: G.bag, got: G.got, flags: G.flags, name: G.name, look: G.look, fast: G.fast }, names: net.names,
    B: mode === 'battle' && B ? { heroes: B.heroes.map(({ id, s, up, down, guard }) => ({ id, s, up, down, guard })), foes: B.foes.map(({ id, tag, s, hp, up, down }) => ({ id, tag, s, hp, up, down })), turn: turn ? B.heroes.indexOf(turn) : -1 } : null });
}
function seat() { // make sure every guest's hero is in the team
  for (const id of Object.keys(net.names)) { if (!G.all[id]) G.all[id] = recruit(id, G.all.me.lv); if (!G.party.includes(id)) { if (G.party.length >= 4) { const out = [...G.party].reverse().find(x => x !== 'me' && !claimed(x)); G.party = G.party.filter(x => x !== out) } G.party.push(id) } }
}
const lobby = () => ({ t: 'lobby', host: G.name, taken: Object.keys(net.names) });
function gone(g) { net.guests = net.guests.filter(x => x !== g); if (g.hero) { delete net.names[g.hero]; net.spots = net.spots.filter(o => o.id !== g.hero); if (net.wait?.id === g.hero) net.wait.done(null); snap() } if (cur?.kind === 'room') show(false) }
function hostData(g, m) {
  g.seen = Date.now();
  m = clean(m); if (!m || typeof m !== 'object') return;
  if (m.t === 'pick' && !g.hero && HEROES[m.hero] && m.hero !== 'me') {
    if (net.names[m.hero]) return g.conn.send(lobby()); g.hero = m.hero; net.names[m.hero] = String(m.name || '').slice(0, 12) || t(HEROES[m.hero].name);
    net.spots.push({ id: g.hero, x: G.x, y: G.y, px: G.x, py: G.y, dir: 'down' }); if (!B) seat(); g.conn.send({ t: 'in', hero: g.hero }); snap(); sfx('win'); if (cur && ['room', 'map'].includes(cur.kind)) show(false); store();
  }
  if (m.t === 'pos' && DIR[m.dir] && Number.isInteger(m.x) && Number.isInteger(m.y) && m.map === G.map) { const o = net.spots.find(o => o.id === g.hero); if (o) Object.assign(o, { x: m.x, y: m.y, dir: m.dir }) }
  if (m.t === 'act' && net.wait?.id === g.hero && m.n === net.wait.n) { const a = checkAct(net.wait.u, m.a); if (a) net.wait.done(a); else askGuest(g) }
}
function checkAct(u, a) { // never trust a choice that arrives over the network
  if (!a) return null; const on = Array.isArray(a.on) ? (a.on[0] ? B.foes : B.heroes)[a.on[1]] : undefined, alive = on && on.hp > 0;
  if (a.do === 'guard') return { do: 'guard' }; if (a.do === 'run') return B.foes.some(f => FOES[f.id].boss) ? null : { do: 'run' };
  if (a.do === 'attack') return alive && on.side ? { do: 'attack', on } : null;
  if (a.do === 'item') { const it = ITEMS[a.k]; return it && !it.gift && G.bag[a.k] > 0 && on && !on.side && (it.revive ? !alive : alive) ? { do: 'item', k: a.k, on } : null }
  if (a.do === 'skill') { const z = SKILLS[a.k]; if (!z || !skillsOf(u.c).includes(a.k) || z.mp > u.mp || z.kind === 'coin' && G.gold < 10) return null; if (z.all) return { do: 'skill', k: a.k };
    return on && (z.kind === 'heal' ? alive && !on.side : z.kind === 'revive' ? !alive && !on.side : alive && on.side) ? { do: 'skill', k: a.k, on } : null }
  return null;
}
const askGuest = g => { snap(); g.conn.send({ t: 'cmd', n: net.wait.n }) };
let turnNo = 0;
async function remote(u) {
  const g = net.guests.find(x => x.hero === u.id); if (!g) return command(u);
  const a = await new Promise(done => { net.wait = { id: u.id, u, n: ++turnNo, done }; askGuest(g); tell('', [`${nameOf(u.id)} сонгож байна...`, `${nameOf(u.id)} is choosing...`]);
    panel(() => `<p class="say" role="status">${esc(nameOf(u.id))} ${t(['сонгож байна...', 'is choosing...'])}</p>${strip(u.id)}${btn('take', t(['Оронд нь сонгох', 'Choose for them']))}`, { kind: 'wait' }).then(() => { if (g.conn.open) g.conn.send({ t: 'stop' }); done(null) }) });
  net.wait = null; if (cur?.kind === 'wait') cur = null; return a || command(u);
}
async function loadPeer() { if (globalThis.Peer) return; await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/peerjs.min.js'; s.onload = ok; s.onerror = no; document.head.append(s) }) }
const openPeer = id => loadPeer().then(() => new Promise((ok, no) => { const p = id ? new Peer(id, peerOpts()) : new Peer(peerOpts()), tm = setTimeout(() => { p.destroy(); no(Error('timeout')) }, 15000); p.on('open', () => { clearTimeout(tm); ok(p) }); p.on('error', e => { clearTimeout(tm); no(e) }) }));
const NOLINE = ['Холбогдож чадсангүй. Интернэтээ шалгаад дахин оролдоно уу. Зарим компанийн сүлжээ ийм холболтыг хаадаг.', "Couldn't connect. Check your internet and try again. Some company networks block this kind of connection."];
let posTimer;
async function room() {
  if (!net.role) {
    if (await ask('', ['Өрөө нээгээд кодоо найзууддаа өг. 3 хүртэл хүн нэгдэж, тус бүр нэг хамтрагчийг удирдана.', 'Open a room and give friends the code. Up to 3 people can join, and each one plays a colleague.'], [['Өрөө нээх', 'Open a room'], ['Буцах', 'Back']])) return;
    log(() => ['Өрөө нээж байна...', 'Opening a room...']); const code = Array.from(crypto.getRandomValues(new Uint8Array(6)), v => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[v % 31]).join('');
    try { net.peer = await openPeer(PRE + code) } catch { return say('', NOLINE) }
    net.role = 'host'; net.code = code; net.peer.on('disconnected', () => { if (net.role === 'host' && !net.peer.destroyed) setTimeout(() => net.peer?.reconnect?.(), 2000) });
    net.peer.on('connection', conn => { if (net.guests.length >= 3) { conn.on('open', () => { conn.send({ t: 'full' }); setTimeout(() => conn.close(), 500) }); return } const g = { conn, hero: null }; net.guests.push(g); conn.on('open', () => conn.send(lobby())); conn.on('data', m => hostData(g, m)); conn.on('close', () => gone(g)); conn.on('error', () => gone(g)) });
    // Say goodbye when the page closes, and give up on guests who have gone silent.
    addEventListener('pagehide', () => { if (net.role === 'host') { cast({ t: 'bye' }); net.peer.destroy() } });
    posTimer = setInterval(() => { for (const g of [...net.guests]) if (g.hero && Date.now() - g.seen > 20000) { g.conn.close(); gone(g) } cast({ t: 'pos', map: G.map, l: [{ id: 'me', x: G.x, y: G.y, dir: G.dir }, ...net.spots.map(({ id, x, y, dir }) => ({ id, x, y, dir }))] }) }, 130);
  }
  for (let msg = ''; ;) {
    const link = location.href.split('#')[0] + '#' + net.code;
    const v = await panel(() => `<h2>${t(['Хамт тоглох', 'Play together'])}</h2><p>${t(['Өрөөний код', 'Room code'])}</p><p class="code">${net.code}</p>${btn('copy', t(['Урилгын холбоос хуулах', 'Copy invite link']))}<p role="status">${esc(t(msg))}</p><ul class="plain">${Object.keys(net.names).map(id => `<li><b>${esc(nameOf(id))}</b> ${t(HEROES[id].cls)}</li>`).join('') || `<li>${t(['Одоогоор хэн ч нэгдээгүй байна.', 'Nobody has joined yet.'])}</li>`}</ul>${btn('close', t(['Өрөөг хаах', 'Close the room']))}${back()}`, { kind: 'room' });
    if (v === 'back') return; if (v === 'copy') { try { await navigator.clipboard.writeText(link); msg = ['Хуулсан.', 'Copied.'] } catch { msg = [link, link] } }
    if (v === 'close') { clearInterval(posTimer); cast({ t: 'bye' }); await sleep(200); net.role = null; net.peer.destroy(); Object.assign(net, { peer: null, guests: [], names: {}, spots: [], wait: null }); return }
  }
}
// ---- guest side
const guestPanel = () => { cur = { kind: 'guest', done(v) { if (v === 'leave') location.replace(location.href.split('#')[0]) }, html: () => `<p class="goal"><b>${esc(t(MAPS[G.map].n))}</b> ${esc(t(goal()))}</p><p id="heard" role="status">${esc(t(net.heard))}</p>${strip(net.hero)}<div class="pad">${['up', 'left', 'right', 'down'].map(d => `<button class="arrow ${d}" data-dir="${d}" aria-label="${d}">${{ up: '▲', down: '▼', left: '◀', right: '▶' }[d]}</button>`).join('')}</div><div class="acts">${btn('leave', t(['Гарах', 'Leave']))}</div>` }; show(false) };
const guestSync = () => { if (cur?.kind !== 'guest') return guestPanel(); $('#heard').textContent = t(net.heard); dock.querySelector('.strip').outerHTML = strip(net.hero); dock.querySelector('.goal').innerHTML = `<b>${esc(t(MAPS[G.map].n))}</b> ${esc(t(goal()))}` };
const guestLog = () => { if (cur?.kind === 'mine') return; cur = { kind: 'log', done() { }, html: () => `<p class="say" role="status">${esc(t(net.heard))}</p>${strip(net.hero)}` }; show(false) };
async function guestData(m) {
  m = clean(m); net.beat = Date.now(); if (net.lost) return; if (m.t === 'bye') return lost();
  if (m.t === 'snap' && MAPS[m.G?.map]) {
    const moved = m.G.map !== G.map || !net.ready, { x, y, dir } = G, wasB = !!B; G = { ...fresh(), ...m.G, dir }; if (!moved) Object.assign(G, { x, y }); wear(); net.names = m.names; if (moved) settle(); net.ready = 1;
    if (m.B) { const o = m.B; B = { heroes: o.heroes.map(h => { const c = G.all[h.id]; return { side: 0, c, ...h, hp: c.hp, mp: c.mp } }), foes: o.foes.map(f => ({ side: 1, ...f })) }; turn = B.heroes[o.turn] || null; mode = 'battle'; busy = true; held = []; if (!wasB) { fx = []; sfx('start') } if (cur?.kind !== 'mine') guestLog() }
    else { if (cur?.kind === 'mine') cur = null; B = null; turn = null; mode = 'map'; busy = false; if (wasB) net.heard = ''; guestSync() }
  }
  if (m.t === 'log') { net.heard = m.who && HEROES[m.who] ? m.l.map(x => `${nameOf(m.who)}: ${x}`) : m.l; if (mode === 'battle') guestLog(); else if (net.ready) guestSync() }
  if (m.t === 'fx' && B) { const { u, t: _, ...r } = m, w = (u[0] ? B.foes : B.heroes)[u[1]]; if (w) { fx.push({ ...r, u: w, at: performance.now() }); if (r.k === 'hit') sfx(r.el ? 'magic' : 'hit'); if (r.k === 'heal') sfx('heal') } }
  if (m.t === 'pos' && m.map === G.map) net.spots = m.l.filter(o => o.id !== net.hero && HEROES[o.id]).map(o => { const p = net.spots.find(q => q.id === o.id); return { ...o, px: p ? p.px : o.x, py: p ? p.py : o.y } });
  if (m.t === 'stop') { cur = null; hot = null; guestLog() }
  if (m.t === 'cmd' && B) { const u = B.heroes.find(h => h.id === net.hero); if (!u) return; turn = u; myTurn = true; sfx('ok'); const a = await command(u); myTurn = false; hot = null; net.host.send({ t: 'act', n: m.n, a: { do: a.do, k: a.k, on: a.on && [a.on.side, (a.on.side ? B.foes : B.heroes).indexOf(a.on)] } }); guestLog() }
}
async function joinRoom(code = '') {
  for (let msg = ''; ;) {
    const f = await panel(() => `<h2>${t(['Найзын тоглоомд нэгдэх', "Join a friend's game"])}</h2>${msg ? `<p role="alert">${esc(t(msg))}</p>` : ''}<form><label for="code">${t(['Өрөөний код', 'Room code'])}</label><input id="code" name="name" maxlength="6" autocomplete="off" autocapitalize="characters" value="${esc(code)}"><button class="go">${t(['Нэгдэх', 'Join'])}</button></form>${back()}`);
    if (f === 'back') return false; code = f.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 6) { msg = ['Код 6 тэмдэгттэй байна.', 'The code has 6 characters.']; continue }
    const who = await panel(() => `<form><label for="name">${t(['Таны нэр', 'Your name'])}</label><input id="name" name="name" maxlength="12" autocomplete="off"><button class="go">${t(['Цааш', 'Next'])}</button></form>`);
    log(() => ['Холбогдож байна...', 'Connecting...']);
    try {
      net.peer = await openPeer(); const conn = net.host = net.peer.connect(PRE + code, { serialization: 'json', reliable: true }), first = await new Promise((ok, no) => { const tm = setTimeout(() => no(Error('timeout')), 15000); conn.once('data', d => { clearTimeout(tm); ok(clean(d)) }); net.peer.once('error', no) });
      if (first.t === 'full') { msg = ['Өрөө дүүрсэн байна.', 'That room is full.']; net.peer.destroy(); continue }
      let lob = first; net.role = 'guest'; conn.on('close', lost); conn.on('error', lost); let got; conn.on('data', m => { if (m?.t === 'lobby' || m?.t === 'in') got?.(clean(m)); else guestData(m) });
      for (; ;) {
        const ids = Object.keys(HEROES).filter(i => i !== 'me'), hero = await panel(() => `<h2>${t(['Та хэн бэ?', 'Who will you play?'])}</h2><div class="list faces">${ids.map(i => btn(i, `${face(i)}<b>${esc(t(HEROES[i].name))}</b><em>${t(HEROES[i].cls)}. ${t(HEROES[i].job)}</em>`, { off: lob.taken.includes(i), r: lob.taken.includes(i) ? t(['Авсан', 'Taken']) : '' })).join('')}</div>`);
        const p = new Promise(r => { got = r }); net.hero = hero; conn.send({ t: 'pick', hero, name: who }); const m = await p; if (m.t === 'in') break; lob = m;
      }
      net.beat = Date.now(); setInterval(() => { if (Date.now() - net.beat > 20000) lost(); if (conn.open) conn.send({ t: 'pos', map: G.map, x: G.x, y: G.y, dir: G.dir }) }, 130); return true;
    } catch { net.peer?.destroy(); net.role = null; msg = NOLINE }
  }
}
async function lost() { if (net.lost) return; net.lost = 1; busy = true; B = null; mode = 'title'; await panel(() => `<p class="say">${t(['Өрөө хаагдсан эсвэл холболт тасарлаа.', 'The room was closed or the connection dropped.'])}</p>${btn('ok', t(['Эхлэл рүү буцах', 'Back to the title']), { x: 'class="go"' })}`); location.replace(location.href.split('#')[0]) }

// ---------- start ----------
const LOOKS = { body: [['m', ['Эрэгтэй', 'Male']], ['f', ['Эмэгтэй', 'Female']]], style: [['short', ['Богино', 'Short']], ['spiky', ['Сэгсгэр', 'Spiky']], ['bob', ['Тайрсан', 'Bob']], ['long', ['Урт', 'Long']], ['braid', ['Гэзэг', 'Braid']], ['bun', ['Боосон', 'Bun']]],
  hair: ['#2b1a1a', '#5a2e1c', '#a8552a', '#e0b45a', '#8d8794', '#c23b52', '#3f6fb8'], skin: ['#f7d6bd', '#f0c19c', '#d99a72', '#b9764f', '#8d5338', '#5f3526'], cloth: ['#2f6fb3', '#b3324a', '#3f8a55', '#7b4a9c', '#d07a2a', '#40454f'] };
async function creator() {
  let look = { ...DEF_LOOK };
  for (; ;) {
    const pic = (d, l = look) => `<img alt="" src="${Art.person({ ...HEROES.me, ...l }, d, 0).toDataURL()}">`;
    const v = await panel(() => `<h2>${t(['Баатраа бүтээ', 'Make your hero'])}</h2><p class="looks">${pic('down')}${pic('left')}${pic('up')}</p>${[['body', ['Дүр', 'Character']], ['style', ['Үс засалт', 'Hairstyle']]].map(([p, n]) => `<div class="opts" role="group" aria-label="${t(n)}"><span>${t(n)}</span>${LOOKS[p].map(([a, b]) => btn(p + ':' + a, t(b), { x: `aria-pressed="${look[p] === a}"` })).join('')}</div>`).join('')}${[['hair', ['Үсний өнгө', 'Hair colour']], ['skin', ['Арьс', 'Skin']], ['cloth', ['Хувцас', 'Outfit']]].map(([p, n]) => `<div class="opts" role="group" aria-label="${t(n)}"><span>${t(n)}</span>${LOOKS[p].map((c, i) => `<button class="dot" style="background:${c}" data-v="${p}:${c}" aria-pressed="${look[p] === c}" aria-label="${i + 1}"></button>`).join('')}</div>`).join('')}${btn('ok', t(['Болсон', 'Done']), { x: 'class="go"' })}`);
    if (v === 'ok') return look; const [p, x] = v.split(':'); look = { ...look, [p]: x }; if (p === 'body') look.style = x === 'm' ? 'spiky' : 'braid'; const again = v; queueMicrotask(() => dock.querySelector(`[data-v="${again}"]`)?.focus({ preventScroll: true }));
  }
}
async function start() {
  const link = location.hash.slice(1); if (/^[A-Z0-9]{6}$/i.test(link) && await joinRoom(link)) return;
  for (; ;) {
    const v = await panel(() => `<h1>${t(['Луугийн хугацаа', "Dragon's Deadline"])}</h1>${hasSave ? `<p>${esc(nameOf('me'))}, ${t(['түвшин', 'level'])} ${G.all.me.lv}. ${t(MAPS[G.map].n)}.</p>${btn('go', t(['Үргэлжлүүлэх', 'Continue']), { x: 'class="go"' })}` : `<p>${t(['«Хугацаа» нэртэй луу танай оффисыг өөр ертөнц рүү татчихлаа. Хамтрагчдаа ол, хүчирхэгжүүл, найзал.', 'A dragon named Deadline has pulled your office into another world. Find your colleagues, level up and become friends.'])}</p>`}${btn('new', t(['Шинэ тоглоом', 'New game']), { x: hasSave ? '' : 'class="go"' })}${btn('join', t(['Найзын тоглоомд нэгдэх', "Join a friend's game"]))}`);
    if (v === 'join') { if (await joinRoom()) return; continue }
    if (v === 'go') { wear(); settle(); await wipe(() => { mode = 'map' }); return explore() }
    if (hasSave && !await ask('', ['Хадгалсан тоглоом устана. Үргэлжлүүлэх үү?', 'This erases your saved game. Go ahead?'], [['Үгүй, буцах', 'No, go back'], ['Тийм, шинээр эхлэх', 'Yes, start over']])) continue;
    break;
  }
  const look = await creator(), n = await panel(() => `<form><label for="name">${t(['Таны нэр', 'Your name'])}</label><input id="name" name="name" maxlength="12" autocomplete="off"><button class="go">${t(['Аялал эхлэх', 'Start the quest'])}</button></form>`);
  G = fresh(); G.name = n; G.look = look; wear(); hasSave = true; settle(); await wipe(() => { mode = 'map' });
  await say('', ['Дэлгэц анивчив. Та нүдээ нээхэд гарт тань хулгана биш, сэлэм байна.', 'The screen flickers. When you open your eyes, you are holding a sword instead of a mouse.'], ['Дээд талд ахлах хүн зогсож байна. Ойртоод ярина уу.', 'An old man stands just up ahead. Walk up and talk.']); explore();
}
head(); if (G.look) wear(); requestAnimationFrame(frame); start();
}
