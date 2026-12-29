// Pixel art drawn by code. Every sprite gets a dark outline automatically.
const Art = (() => {
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), cache = {};
  const mix = (c, k) => { const t = k > 0 ? 255 : 0, a = Math.abs(k); return '#' + hex(c).map(v => Math.round(v + (t - v) * a).toString(16).padStart(2, '0')).join('') };
  function sprite(key, w, h, draw, outline = true) {
    if (cache[key]) return cache[key];
    const g = Array(w * h).fill(null), p = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < w && y < h) g[y * w + x] = c };
    const R = (x, y, a, b, c) => { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) p(x + i, y + j, c) };
    // shaded ball: light from the upper left
    const E = (cx, cy, rx, ry, c, flat) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const a = (x - cx) / rx, b = (y - cy) / ry; if (a * a + b * b <= 1) { const l = a + b; p(x, y, flat ? c : l < -.75 ? mix(c, .3) : l > .6 ? mix(c, -.28) : c) } } };
    const T = (pts, c) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let ins = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [d, e] = pts[j]; if ((b > y + .5) !== (e > y + .5) && x + .5 < (d - a) * (y + .5 - b) / (e - b) + a) ins = !ins } if (ins) p(x, y, c) } };
    draw({ p, R, E, T, mix });
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d');
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let c = g[j * w + i];
      if (!c && outline && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => i + a >= 0 && i + a < w && j + b >= 0 && j + b < h && g[(j + b) * w + i + a])) c = '#17111f';
      if (c) { x.fillStyle = c; x.fillRect(i, j, 1, 1) } }
    return cache[key] = cv;
  }
  // A person, 16x18. dir: down up left (right is left mirrored). f: walking frame.
  const person = (o, dir, f) => sprite(['p', o.skin, o.hair, o.cloth, o.style, o.gear, o.beard, o.glasses, o.body, dir, f].join(), 16, 18, ({ R, p, mix }) => {
    const { skin, hair, cloth } = o, dk = mix(cloth, -.35), side = dir === 'left', fem = o.body === 'f', back = dir === 'up', st = '#c3cad6', bt = '#4a3328';
    if (o.style === 'long' && !back) R(side ? 6 : 3, 4, side ? 7 : 10, 10, mix(hair, -.2));
    if (o.style === 'bob' && !back) R(side ? 6 : 3, 4, side ? 7 : 10, 6, mix(hair, -.2));
    // legs
    if (side) { R(f ? 5 : 6, 14, 2, 3, bt); R(f ? 9 : 8, 14, 2, 3, mix(bt, -.3)) } else { R(5, 14, 2, f ? 2 : 3, bt); R(9, 14, 2, f ? 3 : 2, bt) }
    R(side ? 5 : 4, 10, side ? 6 : 8, 5, cloth); R(side ? 9 : 10, 10, 2, 5, dk); R(side ? 5 : 4, 13, side ? 6 : 8, 1, '#5b3a22');
    // f: narrow waist and a flared tunic. m: broad shoulders.
    if (fem) { if (side) { R(4, 14, 8, 1, dk); p(5, 12, mix(cloth, -.2)) } else { R(3, 14, 10, 1, cloth); R(10, 14, 3, 1, dk); p(4, 12, mix(cloth, -.3)); p(11, 12, mix(cloth, -.5)) } }
    else if (!side) R(3, 10, 10, 1, mix(cloth, .2));
    if (side) R(7, 11, 2, 3, mix(cloth, .2)); else { R(3, 10, 1, 3, mix(cloth, .2)); R(12, 10, 1, 3, dk); p(3, 13, skin); p(12, 13, skin) }
    R(4, 3, 8, 7, skin); R(10, 4, 2, 6, mix(skin, -.14));
    if (back) R(4, 2, 8, o.style === 'long' ? 11 : 7, hair);
    else if (side) { R(4, 2, 8, 2, hair); R(8, 3, 4, 5, hair); p(5, 6, '#17111f'); p(5, 7, '#17111f') }
    else { R(4, 2, 8, 2, hair); p(4, 4, hair); p(11, 4, hair); p(5, 4, hair); p(4, 5, hair); p(11, 5, hair); [6, 9].forEach(x => { p(x, 6, '#17111f'); p(x, 7, '#17111f') }) }
    if (!back) { if (fem) { if (side) { p(4, 7, '#17111f'); p(5, 9, '#c2455a') } else { p(5, 7, '#17111f'); p(10, 7, '#17111f'); p(5, 8, '#e58f86'); p(10, 8, '#e58f86'); p(7, 9, '#c2455a'); p(8, 9, '#c2455a') } } else if (side) p(5, 5, mix(hair, -.3)); else { p(7, 9, mix(skin, -.4)); p(8, 9, mix(skin, -.4)) } }
    if (o.style === 'spiky') { [4, 6, 8, 10].forEach(x => p(x, 1, hair)); R(5, 1, 1, 1, hair); p(7, 0, hair); p(10, 0, hair) }
    if (o.style === 'braid') { if (side) R(11, 4, 2, 9, hair); else { R(11, 8, 2, 6, hair); p(11, 10, mix(hair, -.35)); p(12, 12, mix(hair, -.35)) } }
    if (o.beard && !back) R(side ? 4 : 5, 8, side ? 5 : 6, 2, hair);
    if (o.glasses && !back) { if (side) { R(4, 5, 3, 1, '#e9f2ff'); R(4, 8, 3, 1, '#e9f2ff') } else { p(5, 6, '#e9f2ff'); p(7, 6, '#e9f2ff'); p(8, 6, '#e9f2ff'); p(10, 6, '#e9f2ff') } }
    if (o.style === 'bun') R(side ? 11 : 6, side ? 2 : 0, side ? 3 : 4, 3, hair);
    if (o.gear === 'helm') { R(4, 1, 8, 3, st); R(10, 1, 2, 3, mix(st, -.25)); R(7, 0, 2, 2, '#c8402f'); if (!side) { R(3, 3, 1, 4, st); R(12, 3, 1, 4, mix(st, -.25)) } }
    if (o.gear === 'hat') { R(2, 3, 12, 1, mix(cloth, .15)); R(4, 2, 8, 1, '#e0b93c'); R(5, 1, 6, 1, cloth); R(7, 0, 4, 1, cloth) }
    if (o.gear === 'hood') { R(4, 1, 8, 2, cloth); R(3, 2, 1, 6, cloth); R(12, 2, 1, 6, dk); if (back) R(4, 2, 8, 7, cloth) }
    if (o.gear === 'horns') { R(4, 1, 8, 2, '#8a6a4a'); R(2, 0, 1, 3, '#f1e6cc'); p(3, 2, '#f1e6cc'); R(13, 0, 1, 3, '#f1e6cc'); p(12, 2, '#f1e6cc') }
    if (o.gear === 'band') R(4, 4, 8, 1, '#d8433b');
  });
  const weapon = (kind, tier = 0) => sprite('w' + kind + tier, 14, 18, ({ R, p, E, mix }) => {
    const c = ['#b9c0cc', '#dfe6f0', '#9fd8ff', '#ffd75e'][tier];
    if (kind === 'blade') { for (let i = 0; i < 10; i++) { p(1 + i, 1 + i, c); p(2 + i, 1 + i, mix(c, -.2)); p(1 + i, 2 + i, mix(c, .4)) } R(8, 12, 5, 1, '#8a6a2f'); R(11, 9, 1, 5, '#8a6a2f'); p(12, 13, '#5b3a22') }
    if (kind === 'staff') { for (let i = 0; i < 12; i++) { p(2 + i * .7, 4 + i, '#8a5a33'); p(3 + i * .7, 4 + i, '#6b4324') } E(3, 3, 2.4, 2.4, ['#6fc3ff', '#a7f07c', '#d38bff', '#ffd75e'][tier]) }
    if (kind === 'bow') { [[6, 1], [4, 2], [3, 3], [2, 5], [2, 7], [2, 9], [2, 11], [3, 13], [4, 14], [6, 15]].forEach(([x, y]) => R(x, y, 2, 2, ['#8a5a33', '#a87646', '#e9dcc0', '#ffd75e'][tier])); R(8, 2, 1, 14, '#e8e4da') }
  });
  const foe = id => sprite('f' + id, id === 'dragon' ? 84 : FOES[id].boss ? 60 : 32, id === 'dragon' ? 76 : FOES[id].boss ? 62 : 32, ({ R, p, E, T, mix }) => ({
    slime: () => slime(E, R, p, '#59b95c'), magma: () => { slime(E, R, p, '#e2552f'); [[9, 14], [20, 12], [15, 26], [24, 23], [6, 24]].forEach(([x, y]) => R(x, y, 3, 2, '#ffd23e')) },
    bat: () => bat(E, T, R, p, '#7a4b9a'), frostbat: () => bat(E, T, R, p, '#5aa9dd'),
    shroom() { E(16, 23, 7, 7, '#f0dfc0'); E(16, 12, 13, 9, '#cf4436'); R(3, 14, 26, 3, '#a23028'); [[9, 8], [18, 6], [23, 11], [14, 12]].forEach(([x, y]) => E(x, y, 2, 1.6, '#fff3dc', 1)); R(12, 20, 2, 3, '#17111f'); R(18, 20, 2, 3, '#17111f'); R(14, 25, 4, 1, '#17111f'); R(8, 28, 6, 2, '#d9c29a'); R(18, 28, 6, 2, '#d9c29a') },
    skeleton() { const b = '#ece6d2', s = '#b9b096'; E(15, 8, 7, 7, b); R(11, 12, 8, 4, b); R(11, 7, 3, 4, '#17111f'); R(17, 7, 3, 4, '#17111f'); p(12, 9, '#ff5a3c'); p(18, 9, '#ff5a3c'); [12, 14, 16].forEach(x => p(x, 15, '#17111f')); R(15, 17, 2, 9, b); [18, 20, 22].forEach(y => { R(10, y, 12, 1, b); R(18, y, 4, 1, s) }); R(11, 25, 9, 2, s); R(11, 26, 2, 5, b); R(18, 26, 2, 5, b); R(7, 18, 2, 7, b); R(23, 17, 2, 6, b); R(26, 4, 2, 17, '#aeb6c4'); R(23, 21, 8, 1, '#8a6a2f') },
    spider() { [[2, 10], [1, 17], [3, 25]].forEach(([x, y], i) => { for (let k = 0; k < 11; k++) { const yy = y + (k < 4 ? -k * .6 + 2 : k * .5 - 3) + (2 - i); p(x + k, yy, '#3a2b45'); p(x + k, yy + 1, '#3a2b45'); p(31 - x - k, yy, '#3a2b45'); p(31 - x - k, yy + 1, '#3a2b45') } }); E(17, 14, 9, 8, '#54406a'); E(14, 22, 6, 5, '#6d5585'); R(14, 9, 5, 2, '#d8433b'); R(15, 11, 3, 2, '#d8433b'); R(14, 13, 5, 2, '#d8433b'); [[10, 21], [13, 20], [16, 20], [18, 21]].forEach(([x, y]) => R(x, y, 2, 2, '#ff4f4f')); R(12, 26, 1, 3, '#f1e6cc'); R(16, 26, 1, 3, '#f1e6cc') },
    ghost() { E(16, 13, 11, 11, '#cfd8f5'); R(5, 13, 22, 12, '#cfd8f5'); R(22, 13, 5, 12, '#9aa8d6'); [5, 11, 17, 23].forEach((x, i) => R(x, 25, 4, i % 2 ? 5 : 3, i > 1 ? '#9aa8d6' : '#cfd8f5')); E(12, 13, 2.4, 3.6, '#231a3d', 1); E(20, 13, 2.4, 3.6, '#231a3d', 1); p(12, 13, '#7fe3ff'); p(20, 13, '#7fe3ff'); E(16, 20, 2, 2.6, '#231a3d', 1) },
    knight() { const a = '#4b4f66', l = '#7c829e'; T([[20, 11], [29, 28], [18, 29]], '#8c2436'); R(10, 12, 12, 11, a); R(10, 12, 4, 11, l); R(6, 12, 5, 5, l); R(21, 12, 5, 5, a); R(11, 3, 10, 9, a); R(11, 3, 3, 9, l); R(12, 7, 8, 2, '#17111f'); R(13, 7, 2, 1, '#ff4f4f'); R(17, 7, 2, 1, '#ff4f4f'); R(15, 0, 3, 4, '#c8324a'); R(11, 23, 4, 7, l); R(17, 23, 4, 7, a); R(3, 2, 2, 20, '#c3cad6'); R(1, 18, 6, 1, '#c9a227'); R(10, 18, 12, 1, '#c9a227') },
    treant() { const b = '#7a5233', d = '#553621'; T([[16, 58], [20, 22], [40, 22], [46, 58], [36, 54], [30, 60], [24, 54]], b); T([[33, 22], [40, 22], [46, 58], [36, 54]], d); R(7, 28, 14, 5, b); R(5, 22, 4, 10, b); R(2, 20, 4, 4, b); R(39, 26, 14, 5, d); R(50, 18, 4, 12, d); R(54, 17, 4, 4, d); [[13, 14, 11], [30, 9, 13], [46, 13, 11], [22, 17, 9], [38, 18, 9]].forEach(([x, y, r]) => E(x, y, r, r * .78, '#3f8a45')); [[10, 10], [28, 5], [44, 9], [35, 14], [19, 15]].forEach(([x, y]) => E(x, y, 2, 1.5, '#8fd06a', 1)); T([[22, 30], [28, 33], [23, 36]], '#ffcf3e'); T([[39, 30], [33, 33], [38, 36]], '#ffcf3e'); T([[23, 41], [38, 41], [34, 48], [27, 48]], '#17111f'); R(25, 41, 2, 3, '#e9dcc0'); R(33, 41, 2, 3, '#e9dcc0') },
    golem() { const w = '#ddd6c2', s = '#aaa18a'; const slab = (x, y, a, b) => { R(x, y, a, b, w); for (let i = 2; i < b; i += 3) R(x + 1, y + i, a - 2, 1, s); R(x + a - 3, y, 3, b, s) }; slab(18, 20, 24, 24); slab(20, 5, 20, 14); slab(4, 18, 12, 11); slab(3, 30, 11, 16); slab(44, 18, 12, 11); slab(46, 30, 11, 16); slab(18, 45, 10, 14); slab(32, 45, 10, 14); R(23, 10, 5, 4, '#17111f'); R(32, 10, 5, 4, '#17111f'); R(25, 11, 2, 2, '#ff4f4f'); R(34, 11, 2, 2, '#ff4f4f'); R(24, 26, 13, 9, '#c8324a'); R(26, 28, 9, 5, w); R(27, 30, 7, 1, '#c8324a') },
    dragon() { const c = '#b3303a', l = '#e9b067', d = '#7d1d33'; T([[40, 34], [48, 4], [60, 12], [72, 5], [74, 18], [83, 22], [76, 32], [80, 44], [56, 46]], d); T([[42, 34], [50, 9], [56, 36]], '#93283b'); T([[56, 36], [60, 15], [68, 38]], '#93283b'); E(48, 52, 20, 17, c); E(42, 56, 12, 13, l); [50, 54, 58, 62, 66].forEach(y => R(32, y, 18, 1, '#b97a43')); T([[60, 60], [83, 58], [78, 72], [58, 68]], c); T([[83, 58], [80, 48], [76, 58]], d); T([[34, 48], [20, 28], [24, 14], [38, 16], [40, 30], [50, 42]], c); E(24, 17, 13, 8, c); T([[4, 18], [22, 13], [24, 25], [6, 26]], c); R(5, 25, 17, 2, '#f6ead2'); for (let i = 0; i < 5; i++) p(7 + i * 3, 27, '#f6ead2'); T([[8, 28], [22, 28], [24, 32], [11, 32]], d); R(6, 19, 2, 2, '#17111f'); R(18, 14, 5, 3, '#ffd23e'); R(19, 14, 1, 3, '#17111f'); T([[27, 11], [40, 1], [33, 14]], '#f1e6cc'); T([[22, 10], [30, 0], [27, 12]], '#f1e6cc'); [[38, 20], [42, 28], [46, 34]].forEach(([x, y]) => T([[x, y], [x + 6, y - 3], [x + 4, y + 5]], '#e2552f')); R(34, 64, 10, 9, c); R(54, 64, 11, 9, d); [32, 36, 40].forEach(x => R(x, 72, 3, 3, '#f6ead2')); [53, 57, 61].forEach(x => R(x, 72, 3, 3, '#f6ead2')); T([[34, 46], [22, 50], [24, 56], [36, 54]], c); [20, 22, 24].forEach((x, i) => R(x, 52 + i * 2, 3, 1, '#f6ead2')) },
  })[id]());
  const slime = (E, R, p, c) => { E(16, 19, 13, 11, c); R(3, 21, 26, 8, c); R(3, 27, 26, 2, mix(c, -.3)); E(10, 13, 3, 2, mix(c, .6), 1); R(10, 18, 3, 5, '#17111f'); R(19, 18, 3, 5, '#17111f'); p(11, 18, '#fff'); p(20, 18, '#fff'); R(13, 25, 6, 1, '#17111f') };
  const bat = (E, T, R, p, c) => { T([[14, 14], [1, 5], [2, 20], [6, 17], [9, 22], [14, 20]], mix(c, -.25)); T([[18, 14], [31, 5], [30, 20], [26, 17], [23, 22], [18, 20]], mix(c, -.35)); E(16, 16, 6, 7, c); T([[10, 11], [11, 4], [15, 10]], c); T([[22, 11], [21, 4], [17, 10]], c); R(12, 14, 3, 2, '#ffd23e'); R(17, 14, 3, 2, '#ffd23e'); R(14, 19, 1, 2, '#fff'); R(17, 19, 1, 2, '#fff') };
  const noise = (x, y) => ((Math.imul(x * 374761 + y * 668265 + 1274, 1103515245) >>> 8) % 100) / 100;
  // One 16x16 map tile. v picks a variation.
  const PAL = { grass: ['#5fa052', '#6fb05c', '#4d8c47'], rock: ['#5d5872', '#6a6582', '#4d4960'], stone: ['#6b6470', '#7a7280', '#59525f'] };
  const tile = (ch, ground, v, f) => sprite(['t', ch, ground, v, f].join(), 16, ch === 'T' ? 24 : 16, ({ R, p, E, T }) => {
    const [a, b, c] = PAL[ground], base = () => { R(0, 0, 16, 16, a); if (ground === 'stone') { R(0, 0, 16, 1, b); R(0, 0, 1, 16, b); R(0, 15, 16, 1, c); R(15, 0, 1, 16, c) } else for (let i = 0; i < 7; i++) { const x = noise(i, v) * 15, y = noise(v + 7, i) * 15; p(x, y, i % 2 ? b : c); p(x, y + 1, i % 2 ? b : c) } };
    if (ch === 'T') { E(8, 21, 6, 2.5, '#3f7a3f', 1); R(6, 17, 4, 5, '#6b4324'); R(9, 17, 1, 5, '#4a2d19'); E(8, 11, 7.5, 8, v % 2 ? '#2f7a46' : '#38854a'); E(6, 7, 3, 2.4, '#5aa85a', 1); p(11, 12, '#1f5c36'); p(4, 14, '#1f5c36'); p(9, 16, '#1f5c36'); return }
    base();
    if (ch === '#') { const w = ground === 'rock' ? '#38344a' : '#3f3949'; R(0, 0, 16, 16, w); if (ground === 'rock') { E(5, 5, 5, 4, '#4a455f'); E(12, 11, 4, 4, '#443f58') } else { [0, 4, 8, 12].forEach((y, i) => { R(0, y, 16, 1, '#2a2533'); R(i % 2 ? 4 : 11, y, 1, 4, '#2a2533') }); R(0, 1, 16, 1, '#544c60') } }
    if (ch === '=') { R(0, 0, 16, 16, '#cda873'); for (let i = 0; i < 8; i++) p(noise(i, v + 3) * 15, noise(v, i + 5) * 15, i % 2 ? '#b58f5c' : '#dfc08d') }
    if (ch === '~') { R(0, 0, 16, 16, '#3a7fc4'); [[2, 3], [9, 7], [4, 12]].forEach(([x, y]) => { R((x + f * 2) % 13, y, 4, 1, '#79b6e8') }); }
    if (ch === 'L') { R(0, 0, 16, 16, '#d9482b'); [[2, 3], [9, 8], [4, 12]].forEach(([x, y]) => R((x + f) % 12, y, 5, 2, '#ffb03b')) }
    if (ch === ',') [[4, 5, '#f5d94e'], [10, 9, '#f28bb0'], [6, 12, '#fff']].forEach(([x, y, k]) => { p(x, y - 1, k); p(x - 1, y, k); p(x + 1, y, k); p(x, y + 1, k); p(x, y, '#e08a2c') });
    if (ch === 'R') { R(0, 0, 16, 16, '#b5483a'); for (let y = 0; y < 16; y += 4) { R(0, y + 3, 16, 1, '#8a3129'); for (let x = y % 8 ? 0 : 4; x < 16; x += 8) R(x, y, 1, 4, '#8a3129'); R(0, y, 16, 1, '#cc6350') } }
    if ('HSI'.includes(ch)) { R(0, 0, 16, 16, '#ead9b5'); R(0, 0, 16, 2, '#7a5233'); R(0, 14, 16, 2, '#9b8f82'); R(0, 0, 1, 16, '#7a5233'); if (ch === 'H') { R(5, 5, 6, 6, '#7a5233'); R(6, 6, 4, 4, '#7fc4e8'); R(6, 6, 4, 1, '#d2efff') } else { R(4, 4, 8, 12, '#5b3a22'); R(5, 5, 6, 11, '#8a5a33'); p(10, 11, '#ffd23e'); if (ch === 'S') { R(12, 1, 1, 5, '#dfe6f0'); R(11, 5, 3, 1, '#8a6a2f'); p(12, 6, '#8a6a2f') } else E(13, 4, 2, 2, '#ffd23e', 1) } }
    if (ch === 'P') { R(3, 12, 10, 4, '#8f8799'); R(4, 2, 8, 11, '#b3abbd'); R(9, 2, 3, 11, '#857d90'); R(3, 0, 10, 3, '#c9c2d2') }
    if (ch === 'W') { R(3, 11, 10, 3, '#5b3a22'); R(4, 12, 3, 1, '#8a5a33'); T([[3, 12], [f ? 6 : 8, 1], [13, 12]], '#f0672c'); T([[5, 12], [f ? 9 : 7, 5], [11, 12]], '#ffd23e') }
    if ('<>'.includes(ch) && ground !== 'grass' || ch === 'X') { R(2, 1, 12, 14, '#17111f'); [3, 6, 9, 12].forEach((y, i) => R(3 + i, y, 10 - i, 2, '#8f8799')) } else if ('<>'.includes(ch)) R(0, 0, 16, 16, '#cda873');
  }, ch === 'T' ? true : false);
  const chest = open => sprite('chest' + open, 16, 16, ({ R }) => { R(2, 7, 12, 7, '#9a6233'); R(2, 10, 12, 1, '#6b4324'); if (open) R(2, 3, 12, 4, '#2a1a12'); else { R(2, 4, 12, 4, '#b5773f'); R(7, 8, 2, 3, '#ffd23e') } R(2, open ? 2 : 4, 12, 1, '#ffd23e') });
  const scene = place => sprite('bg' + place, 240, 176, ({ R, E, T, p }) => { // battle backgrounds
    const S = { village: ['#8fd0ea', '#b9e4ee', '#6fb05c', '#4d8c47'], forest: ['#8fd0ea', '#c9ecdf', '#64a653', '#4f8f48'], cave: ['#1d1a2b', '#2b2740', '#5d5872', '#4d4960'], castle: ['#2a1426', '#5a2031', '#6b6470', '#59525f'] }[place];
    for (let y = 0; y < 72; y++) for (let x = 0; x < 240; x++) p(x, y, y < 26 || y < 44 && (x + y) % 2 ? S[0] : S[1]);
    if (place === 'forest' || place === 'village') { for (let i = 0; i < 14; i++) E(i * 19 - 4, 66, 17, 16 + noise(i, 2) * 16, '#3d8a63', 1); for (let i = 0; i < 11; i++) { R(i * 24 + 6, 44, 5, 34, '#5b3a22'); E(i * 24 + 8, 40 + noise(i, 5) * 8, 14, 17, i % 2 ? '#2f7a46' : '#38854a') } }
    if (place === 'cave') { for (let i = 0; i < 13; i++) { const h = 16 + noise(i, 9) * 34; T([[i * 20 - 6, 0], [i * 20 + 16, 0], [i * 20 + 5, h]], '#3a3550'); T([[i * 20 - 8, 74], [i * 20 + 18, 74], [i * 20 + 5, 74 - h * .7]], '#443f5c') } }
    if (place === 'castle') { [18, 78, 138, 198].forEach(x => { R(x, 0, 18, 76, '#7a7280'); R(x + 12, 0, 6, 76, '#59525f'); R(x - 3, 68, 24, 8, '#8f8799') }); [48, 108, 168].forEach(x => { R(x, 14, 18, 40, '#17111f'); R(x + 2, 16, 14, 36, '#e2552f'); R(x + 8, 14, 2, 40, '#17111f') }) }
    for (let y = 72; y < 176; y++) for (let x = 0; x < 240; x++) p(x, y, noise(x >> 2, (y >> 1) + 40) < .1 ? S[3] : S[2]);
    for (let y = 72; y < 76; y++) R(0, y, 240, 1, S[3]);
  }, false);
  return { person, weapon, foe, tile, chest, scene, noise };
})();
