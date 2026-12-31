/* 物理與影像計算核心：不碰畫面，可用 node 單獨測試 */
(function (root) {
const N = 256, GAMMA = 42.577; /* MHz/T */
const NUC = { H1:{n:'¹H 氫',g:42.577}, F19:{n:'¹⁹F 氟',g:40.08}, P31:{n:'³¹P 磷',g:17.235}, Na23:{n:'²³Na 鈉',g:11.262}, C13:{n:'¹³C 碳',g:10.708} };

/* 組織參數 T1/T2 單位 ms；adc 單位 10^-3 mm²/s。來源見頁面「資料來源」 */
const TIS = {
  1:{k:'fat',n:'脂肪',c:'#c2571a',pd:.95,t1:[290,382],t2:[70,68],ts:[45,35],adc:.05},
  2:{k:'bone',n:'皮質骨',c:'#888',pd:.03,t1:[200,220],t2:[1,1],ts:[.5,.5],adc:.05},
  3:{k:'csf',n:'腦脊髓液',c:'#2a78d6',pd:1,t1:[4300,4300],t2:[2000,2000],ts:[600,350],adc:3},
  4:{k:'gm',n:'灰質',c:'#7d63d8',pd:.82,t1:[1197,1607],t2:[95,99],ts:[65,45],adc:.8},
  5:{k:'wm',n:'白質',c:'#b8860b',pd:.70,t1:[646,838],t2:[72,69],ts:[55,42],adc:.7},
  6:{k:'edema',n:'水腫',c:'#0f8f7f',pd:.88,t1:[1500,1900],t2:[160,150],ts:[100,75],adc:1.4},
  7:{k:'tumor',n:'腫瘤（會顯影）',c:'#c0268f',pd:.85,t1:[1350,1700],t2:[115,110],ts:[75,55],adc:1.1},
  8:{k:'infarct',n:'急性梗塞',c:'#d3304a',pd:.83,t1:[1150,1500],t2:[110,105],ts:[70,50],adc:.4},
  9:{k:'muscle',n:'肌肉',c:'#a0522d',pd:.75,t1:[1008,1412],t2:[44,50],ts:[32,25],adc:1.5},
  10:{k:'liver',n:'肝臟',c:'#8a5a2b',pd:.72,t1:[576,812],t2:[46,42],ts:[28,20],adc:1.1},
  11:{k:'kidney',n:'腎臟',c:'#b04a6a',pd:.85,t1:[690,1194],t2:[55,56],ts:[45,35],adc:2},
  12:{k:'blood',n:'血液',c:'#c62828',pd:.9,t1:[1441,1932],t2:[290,275],ts:[150,60],adc:2}
};
const R1GD = 4.5; /* 1/(mM·s) 教學近似 */

function relax(id, b0, gd) {
  const t = TIS[id], i = b0 >= 3 ? 1 : 0; let T1 = t.t1[i], T2 = t.t2[i];
  if (gd && id == 7) { T1 = 1000 / (1000 / T1 + R1GD * gd); T2 = 1000 / (1000 / T2 + 5 * gd); }
  return { T1, T2, T2s: Math.min(t.ts[i], T2), PD: t.pd };
}
/* p={seq:'SE'|'IR'|'GRE',TR,TE,TI,FA,b0,gd} */
function signal(id, p) {
  if (!TIS[id]) return 0;
  const r = relax(id, p.b0, p.gd), E1 = Math.exp(-p.TR / r.T1);
  if (p.seq == 'GRE') { const a = p.FA * Math.PI / 180; return r.PD * Math.sin(a) * (1 - E1) / (1 - Math.cos(a) * E1) * Math.exp(-p.TE / r.T2s); }
  if (p.seq == 'IR') return Math.abs(r.PD * (1 - 2 * Math.exp(-p.TI / r.T1) + E1)) * Math.exp(-p.TE / r.T2);
  return r.PD * (1 - E1) * Math.exp(-p.TE / r.T2);
}
const ernst = (TR, T1) => Math.acos(Math.exp(-TR / T1)) * 180 / Math.PI;
const nullTI = (TR, T1) => T1 * (Math.LN2 - Math.log(1 + Math.exp(-TR / T1)));

function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const ell = (x, y, cx, cy, a, b, th = 0) => { const c = Math.cos(th), s = Math.sin(th), u = (x - cx) * c + (y - cy) * s, v = -(x - cx) * s + (y - cy) * c; return (u / a) ** 2 + (v / b) ** 2; };

/* 頭部橫切面假體：set='tumor'（水腫＋腫瘤）或 'stroke'（急性梗塞＋陳舊病灶） */
const cache = {};
function brain(set = 'tumor') {
  if (cache[set]) return cache[set];
  const L = new Uint8Array(N * N), D = new Float32Array(N * N).fill(999), R = rng(11), cx = 128, cy = 128, A = 80, B = 98;
  const csf = (x, y) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < N && y < N) D[y * N + x] = 0; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (ell(x, y, cx, cy, A, B) > 1) D[y * N + x] = 0;
  for (let s = 0; s < 40; s++) { /* 腦溝：由表面往內的彎曲線 */
    const a = (s + .5 + (R() - .5) * .5) / 40 * 2 * Math.PI, dep = 13 + R() * 20, w = R() * 6; let dir = a + (R() - .5) * .9;
    let x = cx + A * Math.cos(a), y = cy + B * Math.sin(a);
    for (let t = 0; t < dep; t += .5) { dir += Math.sin(t / 4 + w) * .05; x -= Math.cos(dir) * .5; y -= Math.sin(dir) * .5; csf(x, y); if (t < dep * .5) csf(x + 1, y); }
  }
  for (let y = 30; y < 226; y++) if (y < 84 || y > 168) { csf(cx + Math.sin(y / 9) * .8, y); if (y < 60 || y > 195) csf(cx + 1, y); }
  const rel = (i, j, w) => { if (D[j] + w < D[i]) D[i] = D[j] + w; };
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x; rel(i, i - 1, 1); rel(i, i - N, 1); rel(i, i - N - 1, 1.41); rel(i, i - N + 1, 1.41); }
  for (let y = N - 2; y > 0; y--) for (let x = N - 2; x > 0; x--) { const i = y * N + x; rel(i, i + 1, 1); rel(i, i + N, 1); rel(i, i + N + 1, 1.41); rel(i, i + N - 1, 1.41); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, m = x < cx ? cx * 2 - x : x; let v = 0;
    const o = ell(x, y, cx, cy, 98, 116);
    if (o < 1) v = 1;
    if (o < 1 && ell(m, y, 214, 118, 13, 30, .12) < 1) v = 9;
    if (ell(x, y, cx, cy, 90, 108) < 1) v = 2;
    if (ell(x, y, cx, cy, 87.5, 105.5) < 1 && ell(x, y, cx, cy, 86, 104) > 1) v = 1; /* 板障骨髓 */
    if (ell(x, y, cx, cy, 86, 104) < 1) v = 2;
    if (ell(x, y, cx, cy, 83, 101) < 1) v = 3;
    if (ell(x, y, cx, cy, A, B) <= 1) v = D[i] < .9 ? 3 : D[i] < 5.6 ? 4 : 5;
    if (ell(m, y, 146, 106, 7, 14, -.35) < 1) v = 4;           /* 尾狀核 */
    if (ell(m, y, 160, 124, 8, 19, -.3) < 1) v = 4;            /* 豆狀核 */
    if (ell(m, y, 141, 140, 11, 15, -.35) < 1) v = 4;          /* 視丘 */
    if (ell(m, y, 137, 99, 5, 17, -.38) < 1) v = 3;            /* 側腦室前角 */
    if (ell(m, y, 150, 168, 5.5, 19, .45) < 1) v = 3;          /* 側腦室後角 */
    if (ell(x, y, cx, 137, 1.8, 14) < 1) v = 3;                /* 第三腦室 */
    if (set == 'tumor' && v > 2) {
      const w = Math.sin(Math.atan2(y - 82, x - 168) * 5) * .16;
      if (ell(x, y, 168, 82, 23, 21, .4) + w < 1 && v == 5) v = 6;
      if (ell(x, y, 169, 81, 10, 9.5) < 1) v = 7;
    }
    if (set == 'stroke' && v > 3) {
      if (ell(x, y, 187, 128, 26, 27) + Math.sin(y / 5) * .08 < 1) v = 8;
      if (ell(x, y, 93, 92, 11, 14, .4) < 1) v = 6;
    }
    L[i] = v;
  }
  return cache[set] = L;
}
/* 腹部橫切面假體 */
function abdomen() {
  if (cache.abd) return cache.abd;
  const L = new Uint8Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let v = 0; const o = ell(x, y, 128, 130, 118, 84);
    if (o < 1) v = 1;
    if (ell(x, y, 128, 128, 106, 72) < 1) v = 9;
    if (ell(x, y, 128, 125, 99, 64) < 1) v = 1;
    if (ell(x, y, 88, 110, 58, 46, -.12) < 1 && ell(x, y, 128, 125, 97, 62) < 1 && !(x > 104 && y > 128)) v = 10;
    if (ell(x, y, 205, 118, 14, 27, -.15) < 1) v = 12;
    if (ell(x, y, 168, 92, 30, 17, .2) < 1) v = 4;
    if (ell(x, y, 85, 157, 17, 21, .3) < 1) v = 11;
    if (ell(x, y, 172, 155, 17, 21, -.3) < 1) v = 11;
    if (ell(x, y, 90, 158, 5, 9) < 1 || ell(x, y, 167, 156, 5, 9) < 1) v = 1;
    const m = x < 128 ? 256 - x : x;
    if (ell(m, y, 150, 187, 19, 13, .1) < 1) v = 9;
    if (ell(x, y, 128, 160, 18, 15) < 1) v = 7;
    if (ell(x, y, 128, 180, 7, 6) < 1) v = 3;
    if (ell(x, y, 134, 137, 7.5, 7.5) < 1 || ell(x, y, 114, 138, 8, 6) < 1) v = 12;
    L[y * N + x] = v;
  }
  return cache.abd = L;
}
/* 標籤圖 → 訊號圖，3×3 加權平滑模擬部分體積效應 */
function render(L, f, only) {
  const lut = new Float32Array(16); for (let i = 1; i < 13; i++) lut[i] = !only || only(i) ? f(i) : 0;
  const a = new Float32Array(N * N), o = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) a[i] = lut[L[i]];
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x; o[i] = (a[i] * 4 + (a[i - 1] + a[i + 1] + a[i - N] + a[i + N]) * 2 + a[i - N - 1] + a[i - N + 1] + a[i + N - 1] + a[i + N + 1]) / 16; }
  return o;
}

/* ---- FFT ---- */
const TW = {};
function fft1(re, im, n, o, st, inv) {
  let t = TW[n]; if (!t) { t = TW[n] = { c: new Float64Array(n / 2), s: new Float64Array(n / 2) }; for (let i = 0; i < n / 2; i++) { t.c[i] = Math.cos(2 * Math.PI * i / n); t.s[i] = Math.sin(2 * Math.PI * i / n); } }
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { const p = o + i * st, q = o + j * st; let x = re[p]; re[p] = re[q]; re[q] = x; x = im[p]; im[p] = im[q]; im[q] = x; } }
  for (let len = 2; len <= n; len <<= 1) { const h = len >> 1, f = n / len; for (let i = 0; i < n; i += len) for (let k = 0; k < h; k++) { const wr = t.c[k * f], wi = inv ? t.s[k * f] : -t.s[k * f], p = o + (i + k) * st, q = p + h * st, xr = re[q] * wr - im[q] * wi, xi = re[q] * wi + im[q] * wr; re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi; } }
}
/* 置中的 2D FFT：低頻在 (N/2,N/2) */
function fft2(re, im, inv) {
  const sh = () => { for (let y = 0; y < N; y++) for (let x = (y & 1) ^ 1; x < N; x += 2) { const i = y * N + x; re[i] = -re[i]; im[i] = -im[i]; } };
  sh(); for (let y = 0; y < N; y++) fft1(re, im, N, y * N, 1, inv); for (let x = 0; x < N; x++) fft1(re, im, N, x, N, inv); sh();
  if (inv) for (let i = 0; i < N * N; i++) { re[i] /= N * N; im[i] /= N * N; }
}
function toK(img) { const re = Float64Array.from(img), im = new Float64Array(N * N); fft2(re, im); return { re, im }; }
function toImg(k) { const re = k.re.slice(), im = k.im.slice(); fft2(re, im, true); const o = new Float32Array(N * N); for (let i = 0; i < N * N; i++) o[i] = Math.hypot(re[i], im[i]); return o; }

/* ---- Bloch（旋轉座標系，B1 沿 x'） ---- */
function rot(M, ax, ang) { const [x, y, z] = M, [u, v, w] = ax, c = Math.cos(ang), s = Math.sin(ang), d = (u * x + v * y + w * z) * (1 - c); return [x * c + (v * z - w * y) * s + u * d, y * c + (w * x - u * z) * s + v * d, z * c + (u * y - v * x) * s + w * d]; }
/* b1 µT、t ms、df Hz；回傳 t 時間後的 M（從 +z 出發，忽略弛緩） */
function rfM(b1, t, df) { const w1 = GAMMA * b1, e = Math.hypot(w1, df); return e ? rot([0, 0, 1], [-w1 / e, 0, df / e], 2 * Math.PI * e * t / 1000) : [0, 0, 1]; }
const flip = (b1, t) => 360 * GAMMA * b1 * t / 1000;

/* ---- 假影 ---- */
const AP = { seq: 'SE', TR: 600, TE: 15, b0: 1.5 };
function artifact(kind, v, fix) {
  const L = abdomen(), S = i => signal(i, AP), img = render(L, S), O = new Float32Array(N * N);
  if (kind == 'wrap') { const h = Math.round(N * v / 2) * 2, y0 = (N - h) / 2; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = img[y * N + x]; if (fix) { if (y >= y0 && y < y0 + h) O[y * N + x] += a; } else { const q = ((y - y0) % h + h) % h + y0; O[q * N + x] += a; } } return O; }
  if (kind == 'motion') { const k = toK(img); if (!fix) for (let y = 0; y < N; y++) { const ph = -2 * Math.PI * (y - N / 2) / N * v * Math.sin(2 * Math.PI * y * .17), c = Math.cos(ph), s = Math.sin(ph); for (let x = 0; x < N; x++) { const i = y * N + x, r = k.re[i], m = k.im[i]; k.re[i] = r * c - m * s; k.im[i] = r * s + m * c; } } return toImg(k); }
  if (kind == 'gibbs') { const k = toK(img), n = fix ? 256 : v; for (let y = 0; y < N; y++) if (Math.abs(y - N / 2) > n / 2) for (let x = 0; x < N; x++) k.re[y * N + x] = k.im[y * N + x] = 0; return toImg(k); }
  if (kind == 'chem') { const w = render(L, S, i => i != 1), f = render(L, S, i => i == 1), d = fix ? 0 : 3.4 * GAMMA * 1.5 / v; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, q = x + d, a = Math.floor(q), t = q - a; O[i] += w[i]; if (a < N) O[y * N + a] += f[i] * (1 - t); if (a + 1 < N) O[y * N + a + 1] += f[i] * t; } return O; }
  if (kind == 'zipper') { O.set(img); if (!fix) { const R = rng(5); for (let y = 0; y < N; y++) for (let d = 0; d < 2; d++) O[y * N + 74 + d] += v * R(); } return O; }
  if (kind == 'spike') { const k = toK(img); if (!fix) { const m = Math.hypot(k.re[N * N / 2 + N / 2], k.im[N * N / 2 + N / 2]); k.re[(N / 2 + 21) * N + N / 2 + 30] += m * v; } return toImg(k); }
  if (kind == 'metal') { /* fix=true 代表 SE＋高頻寬；false 代表 GRE */
    const mx = 158, my = 160, bw = fix ? 3 : 1; const J = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = x - mx, dy = y - my, r2 = dx * dx + dy * dy + 4; if (r2 < 14) continue; const f = v * 900 * (dy * dy - dx * dx) / (r2 * r2), g = v * 1800 / (r2 * Math.sqrt(r2)); let a = img[y * N + x]; if (!fix) a *= Math.exp(-g * g * .5 - g * .8); const q = x + f / bw, b = Math.floor(q), t = q - b; if (b >= 0 && b < N - 1) { O[y * N + b] += a * (1 - t); O[y * N + b + 1] += a * t; } } return O; }
  return img;
}

/* ---- pulse sequence：以 gradient 面積積分算 k 空間軌跡（kmax = 1） ---- */
const NP = 8;
function sequence(type, n) {
  const rf = [], g = [], adc = [], ky = i => (i - (NP - 1) / 2) / ((NP - 1) / 2);
  const G = (ax, a, b, area, note) => { if (area) g.push({ ax, a, b, amp: area / (b - a), note }); };
  const sel = (t, fa, w, note) => { rf.push({ t, fa, w, note }); g.push({ ax: 's', a: t - w, b: t + w, amp: .8, note }); };
  const epi = (t0) => { for (let i = 0; i < NP; i++) { const a = t0 + i * 1.9; G('r', a, a + 1.6, i % 2 ? -2 : 2, 'Readout gradient 來回切換：一去一回各收一條 k 空間線'); adc.push([a, a + 1.6]); if (i < NP - 1) G('p', a + 1.6, a + 1.9, 2 / (NP - 1), '相位編碼小 pulse（blip）：往上跳一條線'); } };
  let end = 14, te = 0, t90 = 1;
  if (type == 'GRE') { sel(1, 'α', 1, '小角度 RF excitation，同時開 slice-select gradient'); G('s', 2, 3, -.8, 'Slice refocusing：抵消 excitation 期間的相位散開'); G('p', 2.2, 3.4, ky(n), '相位編碼：決定這次要填哪一條水平線'); G('r', 2.2, 3.4, -1, '讀取預散相：移到 k 空間最左邊'); G('r', 4, 8, 2, 'Readout gradient 反向，產生 gradient echo，由左讀到右'); adc.push([4, 8]); G('p', 8.4, 9.6, -ky(n), '相位編碼倒帶'); G('s', 8.4, 10, 2, 'Spoiler gradient：打散殘留的橫向磁化'); end = 11; te = 6; }
  if (type == 'SE' || type == 'IR') { const o = type == 'IR' ? 10 : 0; if (o) { sel(1, '180°', 1, 'Inversion pulse：把 Mz 翻到 −z，接著等 TI'); G('s', 2.4, 4.4, 2, 'Spoiler gradient'); } t90 = o + 1; sel(o + 1, '90°', 1, '90° excitation'); G('s', o + 2, o + 3, -.8, 'Slice refocusing'); G('p', o + 2.2, o + 3.4, -ky(n), '相位編碼（180° 會把位置翻到對側）'); G('r', o + 2.2, o + 3.4, 1, '讀取預散相，之後被 180° 翻到左側'); sel(o + 6, '180°', 1, '180° refocusing：k 空間位置翻到對側，靜磁場不均的相位開始 refocus'); G('r', o + 9, o + 13, 2, '讀取；正中央就是 spin echo（TE）'); adc.push([o + 9, o + 13]); end = o + 14; te = o + 11; }
  if (type == 'TSE') { sel(1, '90°', .8, '90° excitation'); G('r', 2.2, 3.4, 1, '讀取預散相'); for (let e = 0; e < 4; e++) { const c = 9 + e * 8, y = ky((n + e * 2) % NP); sel(c - 4, '180°', .8, `第 ${e + 1} 個 180° refocusing pulse`); G('p', c - 2.8, c - 2, y, `第 ${e + 1} 個 echo 的相位編碼`); G('r', c - 1.8, c + 1.8, 2, `讀取第 ${e + 1} 個 echo`); adc.push([c - 1.8, c + 1.8]); G('p', c + 2, c + 2.8, -y, '相位編碼倒帶，準備下一個 echo'); } end = 36; te = 0; }
  if (type == 'EPI') { sel(1, '90°', 1, '90° excitation'); G('s', 2, 3, -.8, 'Slice refocusing'); G('r', 2.2, 3.4, -1, '移到最左邊'); G('p', 2.2, 3.4, -1, '移到最下面'); epi(4); end = 20; te = 4 + 7.45; }
  if (type == 'DWI') { sel(1, '90°', 1, '90° excitation'); G('d', 3, 8, 6, '第一個 diffusion gradient：依位置加上相位'); sel(16, '180°', 1, '180° refocusing'); G('d', 17.6, 22.6, 6, '第二個 diffusion gradient：靜止的水相位完全抵消，移動過的水抵消不掉、訊號下降'); G('r', 22.8, 23.4, -1, '移到最左邊'); G('p', 22.8, 23.4, -1, '移到最下面'); epi(23.55); end = 40; te = 31; }
  const dt = .05, tr = []; let kx = 0, kyy = 0;
  for (let t = 0; t <= end + 1e-6; t += dt) {
    for (const r of rf) if (Math.abs(t - r.t) < dt / 2) { if (r.fa == '180°') { if (r.t > t90) { kx = -kx; kyy = -kyy; } } else { kx = 0; kyy = 0; } }
    if (t >= t90) for (const q of g) { const ov = Math.max(0, Math.min(q.b, t + dt) - Math.max(q.a, t)); if (q.ax == 'r') kx += q.amp * ov; if (q.ax == 'p') kyy += q.amp * ov; }
    tr.push([t, kx, kyy, adc.some(a => t >= a[0] && t < a[1]) ? 1 : 0]);
  }
  return { rf, g, adc, end, te, t90, tr };
}
root.PH = { N, GAMMA, NUC, TIS, relax, signal, ernst, nullTI, rng, brain, abdomen, render, toK, toImg, rfM, rot, flip, artifact, sequence, NP };
})(typeof window == 'undefined' ? globalThis : window);
