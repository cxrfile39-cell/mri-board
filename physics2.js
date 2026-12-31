/* 進階章節的計算：血流、灌流、磁化率、平行造影、頻譜、心臟。不碰畫面，可用 node 測試 */
(function (PH) {
const { N, TIS, rng } = PH, D2R = Math.PI / 180, cache = {};
const ell = (x, y, cx, cy, a, b, th = 0) => { const c = Math.cos(th), s = Math.sin(th), u = (x - cx) * c + (y - cy) * s, v = -(x - cx) * s + (y - cy) * c; return (u / a) ** 2 + (v / b) ** 2; };
function gauss(R) { return Math.sqrt(-2 * Math.log(R() + 1e-12)) * Math.cos(2 * Math.PI * R()); }
function smooth(a) { const o = new Float32Array(N * N); for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x; o[i] = (a[i] * 4 + (a[i - 1] + a[i + 1] + a[i - N] + a[i + N]) * 2 + a[i - N - 1] + a[i - N + 1] + a[i + N - 1] + a[i + N + 1]) / 16; } return o; }
const paint = (L, f) => { const t = new Float32Array(20); for (let i = 1; i < 20; i++) t[i] = f(i) || 0; const a = new Float32Array(N * N); for (let i = 0; i < N * N; i++) a[i] = t[L[i]]; return smooth(a); };
const make = (k, f) => { if (cache[k]) return cache[k]; const L = new Uint8Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) L[y * N + x] = f(x, y); return cache[k] = L; };

/* ---- 血流 ---- */
/* 頸部橫切面：13 頸動脈、14 頸靜脈、15 椎動脈 */
const neck = () => make('neck', (x, y) => {
  const m = x < 128 ? 256 - x : x; let v = 0;
  if (ell(x, y, 128, 128, 104, 92) < 1) v = 1; if (ell(x, y, 128, 130, 95, 83) < 1) v = 9;
  if (ell(m, y, 186, 160, 10, 26, .5) < 1 || ell(m, y, 160, 188, 24, 8, -.2) < 1) v = 1;
  if (ell(x, y, 128, 134, 33, 24) < 1) v = 2; if (ell(x, y, 128, 130, 30, 19) < 1) v = 10;
  if (ell(x, y, 128, 165, 25, 14) < 1) v = 2; if (ell(x, y, 128, 165, 22, 11.5) < 1) v = 3; if (ell(x, y, 128, 165, 13, 7) < 1) v = 5;
  if (ell(x, y, 128, 80, 15, 17) < 1) v = 2; if (ell(x, y, 128, 80, 12, 14) < 1) v = 0;
  if (ell(m, y, 178, 112, 15, 12, .4) < 1) v = 1;
  if (ell(m, y, 172, 113, 8, 8) < 1) v = 13; if (ell(m, y, 191, 108, 10, 8, .5) < 1) v = 14; if (ell(m, y, 164, 147, 4.5, 4.5) < 1) v = 15;
  return v;
});
/* 經過 k 次 excitation 後的 Mz（起點 m0），mm = 位移 */
function satCurve(m0, T1, TR, FA, n) { const E = Math.exp(-TR / T1), c = Math.cos(FA * D2R), o = [m0]; for (let i = 1; i <= n; i++) o.push(1 - (1 - o[i - 1] * c) * E); return o; }
/* p={seq,v(cm/s),TR,TE,th(mm),FA,b0,sat} 回傳切片內血液的平均訊號 */
function blood(p) {
  const r = PH.relax(12, p.b0), se = p.seq == 'SE', FA = se ? 90 : p.FA, d = Math.abs(p.v) * .01 * p.TR, C = satCurve(p.sat ? .05 : 1, r.T1, p.TR, FA, 60); let s = 0;
  for (let i = 0; i < 40; i++) { const k = d ? Math.min(60, Math.floor((i + .5) / 40 * p.th / d)) : 60; s += C[k]; } s /= 40;
  if (se) return r.PD * s * Math.max(0, 1 - Math.abs(p.v) * .01 * p.TE / 2 / p.th) * Math.exp(-p.TE / r.T2);
  return r.PD * s * Math.sin(FA * D2R) * Math.exp(-p.TE / r.T2s);
}
/* TOF：血管路徑（像素；1 像素 ≈ 0.6 mm），回傳 MIP */
const TREE = [ // [點…], 半徑
  [[[92, 250], [92, 205], [97, 188], [90, 172], [98, 156], [100, 146]], 4.2], [[[164, 250], [164, 205], [159, 188], [166, 172], [158, 156], [156, 146]], 4.2],
  [[[100, 146], [84, 138], [66, 140], [50, 130]], 3], [[[50, 130], [40, 112], [30, 84]], 2], [[[50, 130], [48, 104], [46, 70]], 1.8], [[[66, 140], [58, 150], [38, 152]], 1.6],
  [[[156, 146], [172, 138], [190, 140], [206, 130]], 3], [[[206, 130], [216, 112], [226, 84]], 2], [[[206, 130], [208, 104], [210, 70]], 1.8], [[[190, 140], [198, 150], [218, 152]], 1.6],
  [[[100, 146], [116, 134], [124, 122], [122, 92], [116, 58]], 2.2], [[[156, 146], [140, 134], [132, 122], [134, 92], [140, 58]], 2.2],
  [[[112, 250], [118, 222], [128, 206], [128, 170]], 3], [[[144, 250], [138, 222], [128, 206]], 3], [[[128, 170], [106, 160], [82, 170], [66, 184]], 2], [[[128, 170], [150, 160], [174, 170], [190, 184]], 2]
];
const START = { 2: 0, 3: 2, 4: 2, 5: 2, 6: 1, 7: 6, 8: 6, 9: 6, 10: 0, 11: 1, 14: 12, 15: 12 };
function tof(p) { /* {v,TR,TE,FA,b0,slabs,sten,clot,chunk} */
  const r = PH.relax(12, p.b0), a = p.FA * D2R, C = satCurve(1, r.T1, p.TR, p.FA, 400), E = Math.exp(-p.TE / r.T2s), stat = (T1, pd, ts) => { const e = Math.exp(-p.TR / T1); return pd * Math.sin(a) * (1 - e) / (1 - Math.cos(a) * e) * Math.exp(-p.TE / ts); };
  const bg = stat(PH.relax(5, p.b0).T1, .7, 45), o = new Float32Array(N * N), top = 34, H = 222 / p.slabs, dist = {}, slabOf = y => Math.floor((256 - y) / H), R = rng(3); let distal = 0, prox = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) o[y * N + x] = ell(x, y, 128, 112, 116, 104) < 1 ? bg * (.82 + .1 * R()) : bg * .25 * R();
  TREE.forEach(([pt, rad], q) => {
    let s = dist[START[q]] ? { ...dist[START[q]] } : { s: 0, k: slabOf(pt[0][1]) }; const after = { s: 0 };
    for (let i = 1; i < pt.length; i++) { const [x0, y0] = pt[i - 1], [x1, y1] = pt[i], L = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(L * 2);
      for (let j = 0; j < n; j++) { const x = x0 + (x1 - x0) * j / n, y = y0 + (y1 - y0) * j / n; s.s += L / n * .6; const k = slabOf(y); if (k > s.k) { s.k = k; s.s = 0; }
        let v = p.v * (rad > 2.5 ? 1 : .7), w = rad, m = 1; const st = p.sten && q == 6 ? x - 174 : -1; if (st >= 0 && st < 5) w = rad * .45; if (st >= 2 && st < 20) m = Math.exp(-p.TE / 2.2 * (1 - st / 20));
        let g = r.PD * Math.sin(a) * C[Math.min(400, Math.floor(s.s / (v * .01 * p.TR)))] * E * m; if (q == 0 && i == 1) prox = g; if (q == 3) distal = g;
        const b = Math.ceil(w + 1.5); for (let yy = Math.round(y) - b; yy <= y + b; yy++) for (let xx = Math.round(x) - b; xx <= x + b; xx++) { if (xx < 0 || yy < 0 || xx >= N || yy >= N) continue; const d = Math.hypot(xx - x, yy - y), f = d < w ? 1 : Math.max(0, 1 - (d - w)), i2 = yy * N + xx, z = bg + (g - bg) * f; if (f > 0 && z > o[i2]) o[i2] = z; } } }
    dist[q] = s;
  });
  if (p.clot) { const g = stat(260, .9, 60); for (let y = 176; y < 214; y++) for (let x = 206; x < 236; x++) if (ell(x, y, 221, 194, 11, 15, .4) < 1) o[y * N + x] = Math.max(o[y * N + x], g); }
  return { img: o, bg, prox, distal };
}
/* 相位對比：胸部橫切面，13 升主動脈 14 降主動脈 */
const chest = () => make('chest', (x, y) => { let v = 0;
  if (ell(x, y, 128, 128, 120, 88) < 1) v = 1; if (ell(x, y, 128, 128, 110, 78) < 1) v = 9; if (ell(x, y, 70, 122, 47, 58) < 1 || ell(x, y, 190, 122, 45, 58) < 1) v = 0;
  if (ell(x, y, 128, 108, 34, 46) < 1) v = 1; if (ell(x, y, 128, 176, 18, 15) < 1) v = 10; if (ell(x, y, 128, 200, 9, 9) < 1) v = 3; if (ell(x, y, 140, 88, 13, 12) < 1) v = 12;
  if (ell(x, y, 116, 106, 15, 15) < 1) v = 13; if (ell(x, y, 158, 160, 11, 11) < 1) v = 14; return v; });
const VES = { 13: [116, 106, 15.5], 14: [158, 160, 11.5] };
function pc(p) { /* {vmax,venc,off,snr} 單位 cm/s；像素 1.4 mm */
  const L = chest(), R = rng(9), ph = new Float32Array(N * N), mg = paint(L, i => i > 11 ? 1 : i == 0 ? .02 : i == 1 ? .5 : .32), px = .1 * .1, sd = .45 / p.snr, q = { t: [0, 0], m: [0, 0] }, raw = {};
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, l = L[i]; let v = 0; if (VES[l]) { const [cx, cy, r] = VES[l], d = Math.hypot(x - cx, y - cy) / r; v = p.vmax * (l == 13 ? 1 : -.8) * Math.max(0, 1 - d ** 5); q.t[l - 13] += v * px; }
    let u = (v + (p.off ? 3.5 * (x - 40) / 90 : 0)) / p.venc + gauss(R) * sd / Math.max(.05, mg[i]) * .6; if (l == 0) u = R() * 2 - 1; u = ((u + 1) % 2 + 2) % 2 - 1; ph[i] = u; if (VES[l]) q.m[l - 13] += u * p.venc * px; }
  return { mg, ph, q, prof: Array.from({ length: 44 }, (_, k) => { const x = 94 + k, i = 106 * N + x, d = Math.abs(x - 116) / 15.5; return [x - 116, ph[i] * p.venc, L[i] == 13 ? p.vmax * Math.max(0, 1 - d ** 5) : 0]; }) };
}

/* ---- 灌流 ---- */
/* DSC：p={cbv（相對白質）,mtt,delay,leak（漏出速率）,dir:'T1'|'T2',pre,FA,TE}；1 秒一點 */
function dsc(p) {
  const n = 120, dt = 1, t0 = 25 + p.delay, aif = Array.from({ length: n }, (_, i) => { const t = i - t0; return t > 0 ? (t / 4) ** 3 * Math.exp(3 - 3 * t / 4) * 1 + .12 * (1 - Math.exp(-t / 8)) : 0; });
  const res = Array.from({ length: n }, (_, i) => Math.exp(-i / p.mtt) / p.mtt), z = res.reduce((a, b) => a + b, 0), c = [], s = [], cm = []; let ex = 0;
  for (let i = 0; i < n; i++) { let q = 0; for (let j = 0; j <= i; j++) q += aif[j] * res[i - j] / z; const cb = q * p.cbv; ex += aif[i] * p.leak * .012 * dt; const wt1 = (p.dir == 'T1' ? 1 : .25) * (p.pre ? .22 : 1) * (p.FA / 60) ** 1.3, wt2 = p.dir == 'T1' ? .25 : 1.3, r2 = (cb * 9 + ex * wt2 * 9) , r1 = ex * wt1 * .55; const S = Math.exp(-r2 * p.TE / 1000) * (1 + r1); c.push(cb); s.push(S); cm.push(-Math.log(S) / (p.TE / 1000) / 9); }
  const area = a => a.slice(0, 75).reduce((x, y) => x + y, 0), mn = Math.min(...s), tail = s.slice(95).reduce((a, b) => a + b, 0) / 25; return { s, true: area(c), meas: area(cm), psr: (tail - mn) / (1 - mn), ph: 1 - mn, ttp: s.indexOf(mn), tmax: p.delay };
}
/* ASL：f ml/100g/min，時間 ms，回傳佔 M0 的 % */
const T1B = b0 => b0 >= 3 ? 1650 : 1350;
function asl(f, att, tau, pld, b0 = 3) { const Tb = T1B(b0), Tt = b0 >= 3 ? 1330 : 1100, t = tau + pld, k = 2 * .85 * .83 * f / 6000 / .9 * Tt / 1000 * Math.exp(-att / Tb) * 100; return t < att ? 0 : t < att + tau ? k * (1 - Math.exp(-(t - att) / Tt)) : k * Math.exp(-(t - att - tau) / Tt) * (1 - Math.exp(-tau / Tt)); }
const aslCBF = (dm, tau, pld, b0 = 3) => 6000 * .9 * dm / 100 * Math.exp(pld / T1B(b0)) / (2 * .85 * .83 * T1B(b0) / 1000 * (1 - Math.exp(-tau / T1B(b0))));
/* 左大腦中動脈供應區（畫面右側），依離中心的距離排序 */
function mca() { if (cache.mca) return cache.mca; const L = PH.brain('none'), v = []; for (let y = 60; y < 200; y++) for (let x = 135; x < 212; x++) { const i = y * N + x; if ((L[i] == 4 || L[i] == 5) && ell(x, y, 186, 126, 46, 58) < 1) v.push([i, Math.hypot(x - 176, (y - 124) * .8) + Math.sin(y / 6 + x / 9) * 3]); } v.sort((a, b) => a[1] - b[1]); return cache.mca = v.map(q => q[0]); }

/* ---- 磁化率 ---- */
/* 右手系：順磁（靜脈、出血）相位為負，反磁（鈣）為正 */
function swiSlice(k) { /* 幾何：0 無 1 靜脈 2 鈣 3 出血；k = 第幾張 */
  if (cache['v' + k]) return cache['v' + k]; const V = new Float32Array(N * N), R = rng(50 + k), st = (x, y, r) => { for (let yy = Math.floor(y - r - 1); yy <= y + r + 1; yy++) for (let xx = Math.floor(x - r - 1); xx <= x + r + 1; xx++) if (xx > 0 && yy > 0 && xx < N && yy < N) { const f = Math.min(1, Math.max(0, r + .6 - Math.hypot(xx - x, yy - y))); if (f > V[yy * N + xx]) V[yy * N + xx] = f; } };
  const walk = (x, y, a, len, r) => { for (let i = 0; i < len; i += .5) { a += (R() - .5) * .22; x += Math.cos(a) * .5; y += Math.sin(a) * .5; if (ell(x, y, 128, 128, 79, 97) > 1) break; st(x, y, r); } };
  for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) { const y = 84 + i * 15 + R() * 6; walk(128 + s * (14 + R() * 8), y, s > 0 ? (R() - .5) * .6 : Math.PI + (R() - .5) * .6, 16 + R() * 22, .55); } for (let i = 0; i < 6; i++) { const a = R() * Math.PI - Math.PI / 2, A = s > 0 ? a : Math.PI - a; walk(128 + 78 * Math.cos(A), 128 + 96 * Math.sin(A), A + Math.PI + (R() - .5), 10 + R() * 16, .9); } walk(128 + s * 5, 116, s * .3 + Math.PI / 2 - s * .2, 34, .9); }
  st(128, 28, 3); st(128, 229, 3.4); return cache['v' + k] = V;
}
const LESN = [{ x: 98, y: 128, r: 3.4, s: 1, sl: [1, 2] }, { x: 181, y: 158, r: 3, s: -1, sl: [1, 2] }]; /* s：右手系相位方向；+1 鈣、−1 出血 */
function swi(k, p) { /* p={b0,TE,hp,m,left} */
  const L = PH.brain('none'), V = swiSlice(k), g = p.b0 * p.TE / 60, sig = paint(L, i => i > 12 ? 0 : i == 1 ? .75 : PH.signal(i, { seq: 'GRE', TR: 35, TE: p.TE, FA: 15, b0: p.b0 }) * 6), mag = new Float32Array(N * N), ph = new Float32Array(N * N), mk = new Float32Array(N * N), out = new Float32Array(N * N), RR = rng(77 + k), ts = p.b0 >= 3 ? 24 : 62;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; let f = -.55 * g * V[i], m = 1 - V[i] * (1 - Math.exp(-p.TE / ts) * 1.1) * .55; const l = L[i];
    if (l == 4 && Math.abs(Math.abs(x - 128) - 32) < 10 && Math.abs(y - 124) < 20) { f -= .12 * g; m *= .88; }
    for (const q of LESN) if (q.sl.includes(k)) { const d = Math.hypot(x - q.x, y - q.y), rr = q.r * (1 + .55 * g); if (d < rr) { f = q.s * 1.15 * g * (q.s > 0 ? .75 : .8); m *= .1 + .1 * d / rr; } else if (d < 20) { f -= q.s * .8 * g * (q.r / d) ** 3 * 1.4; m *= 1 - .35 * Math.max(0, 1 - (d - rr) / 2.5); } }
    if (!p.hp) f += g * (2.6 * Math.exp(-(((y - 20) / 42) ** 2 + ((x - 128) / 55) ** 2)) + .9 * Math.exp(-((x - 205) ** 2 + (y - 160) ** 2) / 900) + .9 * Math.exp(-((x - 51) ** 2 + (y - 160) ** 2) / 900));
    if (l < 3) f = l == 0 ? RR() * 2 - 1 : f; f += gauss(RR) * .03 / Math.max(.3, sig[i]) * .3; f = ((f + 1) % 2 + 2) % 2 - 1; mag[i] = sig[i] * m + gauss(RR) * .012; mk[i] = f < 0 && l > 2 ? 1 + f : 1; ph[i] = l == 0 ? 0 : p.left ? -f : f; out[i] = mag[i] * mk[i] ** p.m; }
  return { mag, ph, mk, out };
}

/* ---- 平行造影（影像域 SENSE） ---- */
function sense(img, p) { /* {R,nc,dir,shift,fov,noise} */
  const { R, nc } = p, S = [], F = Math.round(N * p.fov), y0 = Math.round((N - F) / 2), step = Math.floor(F / R), T = p.dir == 'x', key = 's' + nc;
  if (!cache[key]) cache[key] = Array.from({ length: nc }, (_, c) => { const a = (c + .5) / nc * 2 * Math.PI, cx = 128 + 128 * Math.cos(a), cy = 128 + 132 * Math.sin(a), w = nc == 4 ? 112 : nc == 8 ? 88 : 66, re = new Float32Array(N * N), im = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const d2 = (x - cx) ** 2 + (y - cy) ** 2, m = Math.exp(-d2 / (2 * w * w)), f = a + .006 * ((x - 128) * Math.sin(a) - (y - 128) * Math.cos(a)) * 2; re[y * N + x] = m * Math.cos(f); im[y * N + x] = m * Math.sin(f); } return [re, im]; });
  const co = cache[key], out = new Float32Array(N * N), fold = new Float32Array(N * N), G = new Float32Array(N * N), at = (u, v) => T ? u * N + v : v * N + u, rn = rng(21), sh = (u, v) => { const x = Math.min(N - 1, Math.max(0, T ? v : u - 0)), y = T ? u : v; const xx = Math.min(N - 1, Math.max(0, x + p.shift)); return y * N + xx; };
  let gs = 0, gn = 0, gm = 0;
  for (let u = 0; u < N; u++) for (let b = 0; b < step; b++) {
    const all = [], us = []; for (let v = (y0 + b) % step; v < N; v += step) all.push(v); for (let r = 0; r < R; r++) us.push(y0 + b + r * step);
    const act = us.filter(v => img[at(u, v)] > .012); let any = all.some(v => img[at(u, v)] > .012); if (!any) continue; const n = act.length; let e = 0;
    const ar = [], ai = []; for (let c = 0; c < nc; c++) { let r = 0, i = 0; for (const v of all) { const q = at(u, v), m = img[q]; r += co[c][0][q] * m; i += co[c][1][q] * m; } r += gauss(rn) * p.noise * Math.sqrt(R); i += gauss(rn) * p.noise * Math.sqrt(R); ar.push(r); ai.push(i); e += r * r + i * i; }
    e = Math.sqrt(e); for (const v of us) fold[at(u, v)] = e; if (!n) continue;
    /* (SᴴS) x = Sᴴa，用帶單位矩陣的高斯消去同時得到反矩陣對角 */
    const w = 2 * n + 1, Mr = [], Mi = [], dg = []; for (let j = 0; j < n; j++) { Mr.push(new Float64Array(w)); Mi.push(new Float64Array(w)); const qj = sh(u, act[j]); for (let k = 0; k < n; k++) { const qk = sh(u, act[k]); let r = 0, i = 0; for (let c = 0; c < nc; c++) { const a = co[c][0][qj], bb = co[c][1][qj], cc = co[c][0][qk], d = co[c][1][qk]; r += a * cc + bb * d; i += a * d - bb * cc; } Mr[j][k] = r; Mi[j][k] = i; } dg.push(Mr[j][j]); Mr[j][j] += 1e-5; Mr[j][n + j] = 1; let r = 0, i = 0; for (let c = 0; c < nc; c++) { const a = co[c][0][qj], bb = co[c][1][qj]; r += a * ar[c] + bb * ai[c]; i += a * ai[c] - bb * ar[c]; } Mr[j][2 * n] = r; Mi[j][2 * n] = i; }
    for (let j = 0; j < n; j++) { const d = Mr[j][j] ** 2 + Mi[j][j] ** 2, pr = Mr[j][j] / d, pi = -Mi[j][j] / d; for (let k = 0; k < w; k++) { const a = Mr[j][k], bb = Mi[j][k]; Mr[j][k] = a * pr - bb * pi; Mi[j][k] = a * pi + bb * pr; } for (let l = 0; l < n; l++) if (l != j) { const fr = Mr[l][j], fi = Mi[l][j]; if (fr || fi) for (let k = 0; k < w; k++) { const a = Mr[j][k], bb = Mi[j][k]; Mr[l][k] -= fr * a - fi * bb; Mi[l][k] -= fr * bb + fi * a; } } }
    for (let j = 0; j < n; j++) { const q = at(u, act[j]), g = Math.sqrt(Math.max(1, Mr[j][n + j] * dg[j])); out[q] = Math.hypot(Mr[j][2 * n], Mi[j][2 * n]); G[q] = g; gs += g; gn++; if (g > gm) gm = g; }
  }
  return { out, fold, G, mean: gs / (gn || 1), max: gm };
}

/* ---- 頻譜 ---- 每項：[ppm, 相對強度, T2(ms), J(Hz，雙峰), 只在短 TE] */
const MET = { NAA: [2.01, 1, 300], Cr: [3.03, 1, 170], Cr2: [3.92, .6, 140], Cho: [3.2, 1, 260], mI: [3.56, 1, 160, 0, 70], Glx: [2.35, 1, 180, 0, 60], Glx2: [3.75, .8, 180, 0, 60], Lac: [1.32, 1, 240, 7], Lip: [1.28, 1, 55], Lip2: [.9, .6, 45], Ala: [1.48, 1, 200, 7.2], Ac: [1.92, 1, 250], Suc: [2.4, 1, 250], AA: [.92, 1, 200, 7], HG: [2.25, 1, 170, 0, 160], MM: [.9, 1, 28] };
const SPEC = {
  wm: { n: '正常白質', NAA: 10, Cr: 6, Cho: 5, mI: 4, Glx: 4 }, gm: { n: '正常灰質', NAA: 9.6, Cr: 7.6, Cho: 3.6, mI: 5, Glx: 7 },
  hgg: { n: '高惡性度膠質瘤', NAA: 2.4, Cr: 3.4, Cho: 11, mI: 3, Glx: 3.5, Lac: 4, Lip: 14 }, idh: { n: 'IDH 突變膠質瘤', NAA: 4.2, Cr: 4.6, Cho: 8.5, mI: 7, Glx: 3, HG: 4.5 },
  men: { n: '腦膜瘤', NAA: .4, Cr: 1.6, Cho: 12, mI: 1.6, Glx: 6, Ala: 5 }, abs: { n: '化膿性膿瘍', NAA: 0, Cr: .4, Cho: .8, mI: .3, Lac: 9, Lip: 8, Ala: 4, Ac: 6, Suc: 4, AA: 7 },
  inf: { n: '急性梗塞', NAA: 4, Cr: 4.6, Cho: 4.4, mI: 3.5, Glx: 4, Lac: 9 }, can: { n: 'Canavan 病', NAA: 19, Cr: 4.5, Cho: 2.6, mI: 5, Glx: 3 }, cre: { n: '肌酸缺乏症候群', NAA: 9.5, Cr: .3, Cho: 5, mI: 4, Glx: 4 }, csf: { n: '腦脊髓液', NAA: 0, Cr: 0, Cho: 0, mI: 0, Lac: .8 }
};
const amp = (k, c, TE) => { const m = MET[k]; return c * m[1] * Math.exp(-TE / m[2]) * (m[4] ? Math.exp(-TE / m[4]) : 1); };
function spectrum(c, p) { /* c 濃度物件；p={TE,b0,lw,scalp,noise} 回傳 [ppm, 值] */
  const f = 42.577 * p.b0, w = p.lw / f / 2, R = rng(7), L = []; const C = { ...c, Cr2: c.Cr, Glx2: c.Glx, Lip2: (c.Lip || 0), MM: 5 };
  if (p.scalp) { C.Lip = (C.Lip || 0) + p.scalp * 60; C.Lip2 = C.Lip * .8; }
  for (const k in MET) if (C[k]) { const m = MET[k], A = amp(k, C[k], p.TE), W = k[0] == 'L' && k[1] == 'i' || k == 'MM' ? w * 2.6 + .03 : k.startsWith('Glx') || k == 'HG' ? w * 1.5 + .03 : w; if (m[3]) { const j = m[3] / f / 2, s = Math.cos(Math.PI * m[3] * p.TE / 1000); L.push([m[0] - j, A * s / 2, W], [m[0] + j, A * s / 2, W]); } else L.push([m[0], A, W]); }
  L.push([4.7, p.TE < 60 ? 3 : 1.2, .09]);
  const o = []; for (let i = 0; i <= 700; i++) { const x = 4.2 - i * 3.9 / 700; let y = 0; for (const [q, A, W] of L) y += A * W * W / ((x - q) ** 2 + W * W) * Math.min(1.4, .03 / W); o.push([x, y + gauss(R) * p.noise + (p.TE < 60 ? .25 * Math.exp(-(((x - 2.1) / .5) ** 2)) : 0)]); } return o;
}
function voxel(cx, cy, half) { const L = PH.brain('tumor'), c = {}; let n = 0; for (let y = cy - half; y < cy + half; y++) for (let x = cx - half; x < cx + half; x++) { if (x < 0 || y < 0 || x >= N || y >= N) continue; const l = L[y * N + x]; c[l] = (c[l] || 0) + 1; n++; } for (const k in c) c[k] /= n; let near = 0; for (let y = cy - half - 7; y < cy + half + 7; y += 2) for (let x = cx - half - 7; x < cx + half + 7; x += 2) if (x >= 0 && y >= 0 && x < N && y < N && L[y * N + x] == 1) near++; const mixd = {}, add = (s, w) => { for (const k in s) if (k != 'n') mixd[k] = (mixd[k] || 0) + s[k] * w; }; add(SPEC.gm, c[4] || 0); add(SPEC.wm, (c[5] || 0) + .7 * (c[6] || 0)); add(SPEC.hgg, (c[7] || 0) + .15 * (c[6] || 0)); add(SPEC.csf, c[3] || 0); return { c: mixd, f: c, scalp: Math.min(1, near / 90 + (c[1] || 0) * 2) }; }

/* ---- 心臟 ---- */
const LV = [146, 128], RIN = 34, ROUT = 53;
/* 短軸：1 脂肪 9 肌肉 10 肝 13 左室血 14 右室血 15 心肌；ri、ro 可隨心動週期改變 */
function heart(ri = RIN, ro = ROUT, dy = 0) { const L = new Uint8Array(N * N), [cx, cy] = LV, rv = .62 + .38 * (ri / RIN); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = 0; const Y = y - dy, d = Math.hypot(x - cx, Y - cy);
  if (ell(x, y, 120, 130, 128, 112) < 1) v = 0; if (ell(x, y, 120, 130, 126, 112) >= 1 && ell(x, y, 120, 130, 150, 134) < 1) v = 9; if (ell(x, y, 120, 130, 142, 126) >= 1 && ell(x, y, 120, 130, 160, 142) < 1) v = 1; if (ell(x, y, 60, 262, 118, 62) < 1) v = 10;
  if (ell(x, Y, 118, 124, 72, 66, .12) < 1) v = 1; if (ell(x, Y, 100, 122, 50 * rv + 4, 52 * rv + 4, .15) < 1) v = 15; if (ell(x, Y, 100, 122, 50 * rv, 52 * rv, .15) < 1) v = 14; if (d < ro + 3 && v != 14 && x > cx - 20) v = d < ro ? 15 : 1; if (d < ro) v = 15; if (d < ri) v = 13;
  if (v == 13) for (const a of [.75, 2.35]) if (Math.hypot(x - cx - Math.cos(a) * ri * .66, Y - cy - Math.sin(a) * ri * .66) < 5.5) v = 15; L[y * N + x] = v; } return L; }
const PAT = { normal: '正常', sub: '心內膜下梗塞', trans: '透壁梗塞併微血管阻塞', mid: '中層條狀（中隔）', epi: '心外膜下（側壁）', amy: '瀰漫心內膜下（類澱粉）' };
function lgeMap(pat) { if (cache['l' + pat]) return cache['l' + pat]; const L = heart().slice(), [cx, cy] = LV; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; if (L[i] != 15) continue; const d = Math.hypot(x - cx, y - cy), t = (d - RIN) / (ROUT - RIN), a = Math.atan2(y - cy, x - cx) / D2R; if (t < 0 || t > 1) continue; const e = Math.sin(a / 5) * .05;
  if (pat == 'sub' && a > 15 && a < 85 && t < .42 + e) L[i] = 16; if (pat == 'trans' && a > 5 && a < 95) L[i] = a > 28 && a < 74 && t > .08 && t < .5 + e ? 17 : 16; if (pat == 'mid' && (a > 138 || a < -140) && Math.abs(t - .5 - e) < .13) L[i] = 16; if (pat == 'epi' && a > -45 && a < 45 && t > .62 + e) L[i] = 16; if (pat == 'amy') L[i] = t < .5 + e * .5 ? 16 : 18; } return cache['l' + pat] = L; }
/* 顯影後 T1（ms）：血漿濃度雙指數下降；ECV 決定組織得到多少。教學近似 */
const plasma = t => t <= 0 ? 0 : 1.5 * Math.exp(-t / 6) + 1.25 * Math.exp(-t / 75);
function lgeT1(id, t, b0, pat) { const nat = b0 >= 3 ? { 13: 1900, 14: 1900, 15: 1200, 16: 1300, 17: 1300, 18: 1300, 9: 1400, 10: 800, 1: 380 } : { 13: 1550, 14: 1550, 15: 1000, 16: 1100, 17: 1100, 18: 1100, 9: 1000, 10: 580, 1: 290 }, amy = pat == 'amy', c = plasma(t) * (amy ? .72 : 1), late = plasma(Math.max(.5, t - 4)) * (amy ? .85 : 1), g = { 13: .58 * c, 14: .58 * c, 15: .25 * c, 16: .55 * late * Math.min(1, t / 6), 17: .13 * c + .006 * t, 18: .4 * late, 9: .14 * c, 10: .3 * c, 1: 0 }[id] || 0; return 1000 / (1000 / nat[id] + 4.5 * g); }
const irS = (TI, T1, TR = 2000) => 1 - 2 * Math.exp(-TI / T1) + Math.exp(-TR / T1);
/* 心動週期：0–1，回傳內徑、外徑 */
function beat(ph, RR) { const t = ph * RR, s = Math.min(340, RR * .5), q = t < s ? Math.sin(Math.PI / 2 * t / s) ** 1.5 : Math.max(0, 1 - ((t - s) / 170) ** 1.2 * .8 - (t > RR - 120 ? .2 * (t - RR + 120) / 120 : 0)), k = Math.max(0, Math.min(1, t < s ? q : (t - s) < 170 ? 1 - .8 * (t - s) / 170 : .2 * Math.max(0, 1 - (t - s - 170) / Math.max(1, RR - s - 170)))); return [RIN - 14 * k, ROUT - 3 * k]; }
Object.assign(PH, { paint, neck, blood, satCurve, tof, chest, pc, dsc, asl, aslCBF, mca, swi, LESN, sense, SPEC, MET, amp, spectrum, voxel, LV, heart, PAT, lgeMap, lgeT1, irS, beat });
})(typeof window == 'undefined' ? globalThis.PH : window.PH);
