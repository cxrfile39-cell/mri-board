/* 每章的互動實驗：LAB[id](舞台, 控制區, 狀態) ；繪圖函式只讀狀態 */
{
const { N, GAMMA, NUC, TIS } = PH, $ = (s, r = document) => r.querySelector(s), css = v => getComputedStyle(document.body).getPropertyValue(v).trim();
const f0 = (v, d = 0) => (+v).toFixed(d), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const LAB = window.LAB = {}; let raf = 0;
window.stopLab = () => { cancelAnimationFrame(raf); raf = 0; };
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
function loop(fn) { cancelAnimationFrame(raf); let last = 0; const go = t => { const dt = last ? Math.min(60, t - last) : 0; last = t; if (fn(dt) !== false) raf = requestAnimationFrame(go); else raf = 0; }; raf = requestAnimationFrame(go); }

/* ---- 控制元件 ---- */
function controls(box, st, defs, on) {
  box.innerHTML = defs.map(d => {
    const id = 'c-' + d.k;
    if (d.type == 'seg') return `<div class="ctl" data-w="${d.k}"><span class="lb" id="${id}-l"><span>${d.n}</span></span><div class="seg" role="group" aria-labelledby="${id}-l">${d.o.map(o => `<button type="button" data-k="${d.k}" data-v="${o[0]}">${o[1]}</button>`).join('')}</div></div>`;
    if (d.type == 'tog') return `<label class="ctl tog" data-w="${d.k}"><input type="checkbox" id="${id}"><i></i><span>${d.n}</span></label>`;
    if (d.type == 'btn') return `<button type="button" class="act${d.alt ? ' alt' : ''}" data-b="${d.k}" id="${id}">${d.n}</button>`;
    if (d.type == 'html') return `<div data-w="${d.k}">${d.h}</div>`;
    return `<div class="ctl" data-w="${d.k}"><label class="lb" for="${id}"><span>${d.n}</span><output for="${id}"></output></label><input type="range" id="${id}" min="${d.log ? 0 : d.a}" max="${d.log ? 1000 : d.b}" step="${d.log ? 1 : d.s || 1}"></div>`;
  }).join('');
  const get = d => d.log ? 1000 * Math.log(st[d.k] / d.a) / Math.log(d.b / d.a) : st[d.k];
  const sync = () => defs.forEach(d => {
    const w = $(`[data-w="${d.k}"]`, box); if (w && d.show) w.hidden = !d.show(st); if (!w) return;
    if (d.type == 'seg') w.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(st[d.k]) == b.dataset.v));
    else if (d.type == 'tog') $('#c-' + d.k, box).checked = !!st[d.k];
    else if (!d.type) { const i = $('#c-' + d.k, box); if (document.activeElement != i || Math.abs(i.value - get(d)) > 1) i.value = get(d); i.style.setProperty('--p', (i.value - i.min) / (i.max - i.min) * 100 + '%'); const tx = d.f ? d.f(st[d.k], st) : f0(st[d.k], d.d) + (d.u ? ' ' + d.u : ''); $('output', w).textContent = tx; i.setAttribute('aria-valuetext', tx); }
  });
  const fire = k => { sync(); on(k); window.saveLab?.(); };
  box.oninput = e => { const d = defs.find(q => 'c-' + q.k == e.target.id); if (!d) return; if (d.type == 'tog') st[d.k] = e.target.checked; else { let v = +e.target.value; if (d.log) { v = d.a * Math.pow(d.b / d.a, v / 1000); const s = v < 10 ? .1 : v < 100 ? 1 : v < 1000 ? 5 : 50; v = Math.round(v / s) * s; } st[d.k] = v; } fire(d.k); };
  box.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) { const d = defs.find(q => q.k == b.dataset.k); st[d.k] = d.num ? +b.dataset.v : b.dataset.v; fire(d.k); } if (b.dataset.b) { defs.find(q => q.k == b.dataset.b).go?.(); fire(b.dataset.b); } };
  sync(); return sync;
}
/* ---- 畫布工具 ---- */
function cv(host, ratio, draw, label) { /* 依寬度與螢幕密度調整的畫布 */
  const c = document.createElement('canvas'); c.className = 'cv'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', label); host.append(c);
  const g = c.getContext('2d'); let W = 0, H = 0;
  const fit = () => { const w = c.clientWidth; if (!w) return; W = w; H = Math.round(w * (typeof ratio == 'function' ? ratio(w) : ratio)); c.style.height = H + 'px'; const d = Math.min(2.5, devicePixelRatio || 1); c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); paint(); };
  const paint = () => { if (!W) return; g.clearRect(0, 0, W, H); g.font = '13px ' + css('--ff'); g.lineJoin = g.lineCap = 'round'; draw(g, W, H); };
  const ro = new ResizeObserver(() => { if (c.clientWidth != W) fit(); }); ro.observe(c); return { c, paint };
}
function imgcv(host, label, cap) { const f = document.createElement('figure'); f.className = 'mr'; f.innerHTML = `<canvas width="${N}" height="${N}" role="img" aria-label="${label}"></canvas><figcaption>${cap || label}</figcaption>`; host.append(f); const c = $('canvas', f), x = c.getContext('2d'), im = x.createImageData(N, N); return { f, c, x, cap: t => $('figcaption', f).textContent = t, put(a, lo, hi) { const s = 255 / (hi - lo || 1), d = im.data; for (let i = 0; i < N * N; i++) { const v = (a[i] - lo) * s; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; } x.putImageData(im, 0, 0); } }; }
const maxOf = a => { let m = 1e-9; for (const v of a) if (v > m) m = v; return m; };
function arrow(g, x0, y0, x1, y1, col, w = 3) { const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), h = Math.min(11, L * .5); g.strokeStyle = g.fillStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - Math.cos(a) * h * .7, y1 - Math.sin(a) * h * .7); g.stroke(); if (L > 3) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - h * Math.cos(a - .42), y1 - h * Math.sin(a - .42)); g.lineTo(x1 - h * Math.cos(a + .42), y1 - h * Math.sin(a + .42)); g.fill(); } }
function txt(g, s, x, y, col, al = 'left', b) { g.fillStyle = col || css('--ink'); g.textAlign = al; g.textBaseline = 'middle'; if (b) g.font = '600 13px ' + css('--ff'); g.fillText(s, x, y); if (b) g.font = '13px ' + css('--ff'); }
/* 折線圖：o={x:[a,b],y:[a,b],xl,yl,s:[{p:[[x,y]],c,d,w}],v:[{x,n,c}],dot:[{x,y,c}]} */
function plot(g, X, Y, W, H, o) {
  const l = X + 44, r = X + W - 12, t = Y + 36, b = Y + H - 38, sx = v => l + (v - o.x[0]) / (o.x[1] - o.x[0]) * (r - l), sy = v => b - (v - o.y[0]) / (o.y[1] - o.y[0]) * (b - t), mu = css('--mu'), ln = css('--ln');
  const nice = (a, z, n) => { const s = (z - a) / n, p = 10 ** Math.floor(Math.log10(s)), q = [1, 2, 2.5, 5, 10].find(k => k * p >= s) * p, out = []; for (let v = Math.ceil(a / q - 1e-9) * q; v <= z + q * 1e-6; v += q) out.push(+v.toFixed(6)); return out; };
  g.lineWidth = 1; for (const v of nice(...o.y, 4)) { g.strokeStyle = ln; g.beginPath(); g.moveTo(l, sy(v)); g.lineTo(r, sy(v)); g.stroke(); txt(g, String(v), l - 7, sy(v), mu, 'right'); }
  for (const v of nice(...o.x, W < 380 ? 4 : 6)) txt(g, String(v), sx(v), b + 13, mu, sx(v) > r - 14 ? 'right' : 'center');
  g.strokeStyle = mu; g.beginPath(); g.moveTo(l, b); g.lineTo(r, b); g.stroke();
  txt(g, o.yl, X + 2, Y + 9, mu); txt(g, o.xl, r, b + 29, mu, 'right');
  g.save(); g.beginPath(); g.rect(l, t - 3, r - l + 1, b - t + 6); g.clip();
  for (const s of o.s) { g.strokeStyle = s.c; g.lineWidth = s.w || 2.4; g.setLineDash(s.d ? [5, 5] : []); g.beginPath(); s.p.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](sx(p[0]), sy(p[1]))); g.stroke(); } g.setLineDash([]); g.restore();
  for (const v of o.v || []) { g.strokeStyle = v.c || css('--ac'); g.lineWidth = 1.5; g.beginPath(); g.moveTo(sx(v.x), t); g.lineTo(sx(v.x), b); g.stroke(); if (v.n) { const right = sx(v.x) > r - 70; txt(g, v.n, sx(v.x) + (right ? -5 : 5), t - 9, v.c || css('--ac'), right ? 'right' : 'left', 1); } }
  for (const d of o.dot || []) { g.fillStyle = d.c; g.strokeStyle = css('--card'); g.lineWidth = 2; g.beginPath(); g.arc(sx(d.x), sy(d.y), 5.5, 0, 7); g.fill(); g.stroke(); }
  return { sx, sy, l, r, t, b };
}
const line = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n; return [x, f(x)]; });
/* 立體球：回傳投影函式，拖曳可轉視角 */
function ball(view) { return (v, cx, cy, R) => { const [x, y, z] = v, c = Math.cos(view.a), s = Math.sin(view.a), u = x * c - y * s, w = x * s + y * c, ce = Math.cos(view.e), se = Math.sin(view.e); return [cx + u * R, cy - (z * ce + w * se) * R * 1, w * ce - z * se]; }; }
function drag(c, view, paint) { let p = null; c.style.touchAction = 'pan-y'; c.style.cursor = 'grab'; c.onpointerdown = e => { p = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); }; c.onpointermove = e => { if (!p) return; view.a += (e.clientX - p[0]) * .01; view.e = clamp(view.e + (e.clientY - p[1]) * .008, -.1, 1.4); p = [e.clientX, e.clientY]; paint(); }; c.onpointerup = c.onpointercancel = () => p = null; }
function frame(g, P, cx, cy, R, lab = ['x', 'y', 'z']) {
  const mu = css('--mu'), ln = css('--ln2'); g.lineWidth = 1.2; g.strokeStyle = ln; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
  for (const q of [t => [Math.cos(t), Math.sin(t), 0], t => [0, Math.sin(t), Math.cos(t)]]) { g.beginPath(); for (let i = 0; i <= 60; i++) { const p = P(q(i / 60 * 2 * Math.PI), cx, cy, R); g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); } g.stroke(); }
  [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((a, i) => { const q = P(a.map(v => -v), cx, cy, R), p = P(a.map(v => v * 1.12), cx, cy, R), t = P(a.map(v => v * 1.23), cx, cy, R); g.strokeStyle = mu; g.lineWidth = 1; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(p[0], p[1]); g.stroke(); txt(g, lab[i], t[0], t[1], mu, 'center'); });
}
const facts = (el, a) => el.innerHTML = a.map(x => `<div><b>${x[1]}</b><span>${x[0]}</span></div>`).join('');
const sub = (host, cls) => { const d = document.createElement('div'); d.className = cls; host.append(d); return d; };
const tbar = (host, ids, val, max) => host.innerHTML = ids.map(i => `<div class="bar"><span><i style="background:${TIS[i].c}"></i>${TIS[i].n}</span><u><em style="width:${clamp(val(i) / max * 100, 0, 100)}%;background:${TIS[i].c}"></em></u><b>${f0(val(i) * 100)}</b></div>`).join('');

/* ================= 1 磁化與 Larmor ================= */
LAB.larmor = (S, C, st) => {
  st.b0 ??= 1.5; st.nuc ??= 'H1'; st.run ??= !still;
  const view = { a: .5, e: .35 }, R = PH.rng(3), sp = Array.from({ length: 90 }, () => { const z = 2 * R() - 1, p = 2 * Math.PI * R(), s = Math.sqrt(1 - z * z); return [s, z, p]; }); let ph = 0;
  const P = ball(view), c = cv(S, w => w < 500 ? .92 : .62, (g, W, H) => {
    const r = Math.min(W * .3, H * .4), cx = W * .42, cy = H * .53; frame(g, P, cx, cy, r);
    const pol = st.b0 / 7 * .42; /* 誇大顯示的極化 */
    const pts = sp.map(s => { let z = s[1] + pol * (1 - s[1] * s[1]) * .9; z = clamp(z, -1, 1); const q = Math.sqrt(1 - z * z), a = s[2] - ph; return P([q * Math.cos(a), q * Math.sin(a), z], cx, cy, r * .86); }).sort((a, b) => b[2] - a[2]);
    for (const p of pts) { g.globalAlpha = p[2] < 0 ? .85 : .3; g.strokeStyle = css('--sp'); g.lineWidth = 1.3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(p[0], p[1]); g.stroke(); g.fillStyle = css('--sp'); g.beginPath(); g.arc(p[0], p[1], 2.4, 0, 7); g.fill(); } g.globalAlpha = 1;
    const m = P([0, 0, Math.max(.05, st.b0 / 7) * .95], cx, cy, r); arrow(g, cx, cy, m[0], m[1], css('--ac'), 5); txt(g, 'M₀', m[0] + 12, m[1] + 4, css('--ac'), 'left', 1);
    const bx = W * .86; arrow(g, bx, H * .85, bx, H * .85 - H * .68 * Math.max(.12, st.b0 / 7), css('--pri'), 7); txt(g, 'B₀ ' + f0(st.b0, 2) + ' T', bx, H * .92, css('--pri'), 'center', 1);
  }, '自旋繞主磁場進動，淨磁化量朝向主磁場'); drag(c.c, view, c.paint);
  const F = sub(S, 'facts'); const info = () => { const n = NUC[st.nuc], f = n.g * st.b0; facts(F, [['共振頻率 f₀', f0(f, 2) + ' MHz'], ['淨極化（37 °C）', f0(6.626e-34 * f * 1e6 / (2 * 1.381e-23 * 310) * 1e6, 2) + ' ppm'], ...(st.nuc == 'H1' ? [['水與脂肪頻率差（約 3.4 ppm）', f0(3.4 * f) + ' Hz']] : [['相對 ¹H 的旋磁比', f0(n.g / GAMMA * 100) + '%']])]); };
  const sync = controls(C, st, [{ k: 'b0', n: '主磁場 B₀', a: .2, b: 7, s: .05, d: 2, u: 'T' }, { k: 'pre', type: 'seg', n: '常見機型', num: 1, o: [[.55, '0.55T'], [1.5, '1.5T'], [3, '3T'], [7, '7T']] }, { k: 'nuc', type: 'seg', n: '原子核', o: Object.entries(NUC).map(([k, v]) => [k, v.n]) }, { k: 'run', type: 'tog', n: '播放進動（已放慢）' }], k => { if (k == 'pre') { st.b0 = st.pre; } st.pre = st.b0; sync(); info(); if (st.run) go(); else stopLab(); c.paint(); });
  const go = () => loop(dt => { ph += dt / 1000 * NUC[st.nuc].g / GAMMA * st.b0 * 1.1; c.paint(); }); st.pre = st.b0; sync(); info(); if (st.run) go();
};

/* ================= 2 RF excitation ================= */
LAB.rf = (S, C, st) => {
  st.b1 ??= 5.9; st.dur ??= 1; st.df ??= 0; st.lab ??= false; st.t ??= 1;
  const view = { a: -.6, e: .32 }, P = ball(view), F = document.createElement('div');
  const c = cv(S, w => w < 500 ? .9 : .6, (g, W, H) => {
    const r = Math.min(W * .34, H * .38), cx = W * .5, cy = H * .54, T = st.dur * st.t; frame(g, P, cx, cy, r, st.lab ? ['x', 'y', 'z (B₀)'] : ["x′ (B₁)", "y′", 'z (B₀)']);
    const at = t => { let m = PH.rfM(st.b1, t, st.df); if (st.lab) { const a = -2 * Math.PI * 7 * t / Math.max(st.dur, .01); m = [m[0] * Math.cos(a) - m[1] * Math.sin(a), m[0] * Math.sin(a) + m[1] * Math.cos(a), m[2]]; } return m; };
    g.strokeStyle = css('--ac'); g.globalAlpha = .55; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 240; i++) { const p = P(at(T * i / 240), cx, cy, r); g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); } g.stroke(); g.globalAlpha = 1;
    const m = at(T), p = P(m, cx, cy, r), q = P([m[0], m[1], 0], cx, cy, r); g.setLineDash([4, 4]); g.strokeStyle = css('--mu'); g.lineWidth = 1.2; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); g.setLineDash([]);
    if (!st.lab) { const b = P([-.55, 0, 0].map(v => -v), cx, cy, r); arrow(g, cx, cy, b[0], b[1], css('--pri'), 3); }
    arrow(g, cx, cy, q[0], q[1], css('--sp'), 3); arrow(g, cx, cy, p[0], p[1], css('--ac'), 5); txt(g, 'M', p[0] - 6, p[1] - 15, css('--ac'), 'center', 1);
    const mxy = Math.hypot(m[0], m[1]); facts(F, [['此刻翻轉角', f0(Math.acos(clamp(m[2], -1, 1)) * 180 / Math.PI) + '°'], ['Mz（縱向）', f0(m[2], 2)], ['Mxy（可量測的訊號）', f0(mxy, 2)]]);
  }, '磁化量受 RF pulse 翻轉的球面圖'); F.className = 'facts'; S.append(F); drag(c.c, view, c.paint);
  const play = () => { st.t = 0; loop(dt => { st.t = Math.min(1, st.t + dt / 1800); sync(); c.paint(); return st.t < 1; }); };
  const set = (b, d) => () => { st.b1 = b; st.dur = d; st.df = 0; play(); };
  const sync = controls(C, st, [{ k: 'p90', type: 'btn', n: '▶ 90°', go: set(5.9, 1) }, { k: 'p180', type: 'btn', n: '▶ 180°', go: set(5.9, 2) }, { k: 'p30', type: 'btn', n: '▶ 30°', go: set(3.9, .5) }, { k: 'b1', n: 'B₁ 強度', a: 0, b: 15, s: .1, d: 1, u: 'µT' }, { k: 'dur', n: 'Pulse 時間', a: .1, b: 4, s: .05, d: 2, u: 'ms' }, { k: 'df', n: '偏離共振頻率', a: -600, b: 600, s: 10, f: v => (v > 0 ? '+' : '') + v + ' Hz' }, { k: 't', n: 'Pulse 進行到', a: 0, b: 1, s: .01, f: v => f0(v * 100) + '%' }, { k: 'lab', type: 'tog', n: '改看實驗室座標（螺旋下降）' }], k => { if (['b1', 'dur', 'df', 't', 'lab'].includes(k)) { stopLab(); if (k == 'b1' || k == 'dur' || k == 'df') { st.t = 1; sync(); } } c.paint(); });
};

/* ================= 3 T1 / T2 ================= */
LAB.relax = (S, C, st) => {
  st.b0 ??= 1.5; st.t1 ??= 600; st.t2 ??= 80; st.on ??= [1, 3, 4, 5]; const all = [1, 3, 4, 5, 6, 9, 10];
  const b0 = () => +st.b0, c = cv(S, w => w < 600 ? 1.25 : .5, (g, W, H) => {
    const nar = W < 600, w = nar ? W : W / 2, h = nar ? H / 2 : H, on = st.on;
    const q = i => PH.relax(i, b0());
    plot(g, 0, 0, w, h, { x: [0, 4000], y: [0, 1], xl: 'Excitation 後時間（ms）', yl: 'T1 恢復：Mz / M₀', s: on.map(i => ({ c: TIS[i].c, p: line(0, 4000, 120, t => 1 - Math.exp(-t / q(i).T1)) })), v: [{ x: st.t1, n: f0(st.t1) + ' ms' }], dot: on.map(i => ({ x: st.t1, y: 1 - Math.exp(-st.t1 / q(i).T1), c: TIS[i].c })) });
    plot(g, nar ? 0 : w, nar ? h : 0, w, h, { x: [0, 300], y: [0, 1], xl: 'Excitation 後時間（ms）', yl: 'T2 衰減：Mxy / M₀', s: on.map(i => ({ c: TIS[i].c, p: line(0, 300, 120, t => Math.exp(-t / q(i).T2)) })), v: [{ x: st.t2, n: f0(st.t2) + ' ms' }], dot: on.map(i => ({ x: st.t2, y: Math.exp(-st.t2 / q(i).T2), c: TIS[i].c })) });
  }, 'T1 恢復曲線與 T2 衰減曲線');
  const tb = sub(S, 'scroll'), info = () => tb.innerHTML = `<table><thead><tr><th>組織<th>T1<th>T2<th>Mz<th>Mxy</tr></thead><tbody>${st.on.map(i => { const r = PH.relax(i, b0()); return `<tr><td><i class="dot" style="background:${TIS[i].c}"></i>${TIS[i].n}<td>${r.T1}<td>${r.T2}<td>${f0((1 - Math.exp(-st.t1 / r.T1)) * 100)}%<td>${f0(Math.exp(-st.t2 / r.T2) * 100)}%</tr>`; }).join('')}</tbody></table>`;
  controls(C, st, [{ k: 't1', n: '看 T1 恢復的時間點', a: 0, b: 4000, s: 20, u: 'ms' }, { k: 't2', n: '看 T2 衰減的時間點', a: 0, b: 300, s: 2, u: 'ms' }, { k: 'b0', type: 'seg', n: '磁場', num: 1, o: [[1.5, '1.5T'], [3, '3T']] }, { k: 'chips', type: 'html', h: `<span class="lb">顯示組織</span><div class="chips">${all.map(i => `<button type="button" data-i="${i}"><i style="background:${TIS[i].c}"></i>${TIS[i].n}</button>`).join('')}</div>` }], () => { info(); c.paint(); });
  const ch = $('.chips', C), sy = () => ch.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', st.on.includes(+b.dataset.i))); ch.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; st.on = st.on.includes(i) ? (st.on.length > 1 ? st.on.filter(x => x != i) : st.on) : [...st.on, i].sort((a, b) => a - b); sy(); info(); c.paint(); saveLab(); }); sy(); info();
};

/* ================= 4 spin echo ================= */
LAB.echo = (S, C, st) => {
  st.T2 ??= 90; st.T2i ??= 20; st.TE ??= 60; st.on180 ??= true; st.ne ??= 1; st.t ??= 24;
  const n = 48, off = Array.from({ length: n }, (_, i) => Math.tan(Math.PI * ((i + .5) / n - .5))), tmax = 200;
  const ph = (o, t) => { let r = 1000 * 0 + o / st.T2i; if (!st.on180) return r * t; const tau = st.TE / 2; if (t < tau) return r * t; let k = Math.floor((t - tau) / st.TE); k = Math.min(k, st.ne - 1); return r * (t - (k + 1) * st.TE); };
  const sig = t => { if (!st.on180 || t < st.TE / 2) return Math.exp(-t / st.T2 - t / st.T2i); const k = Math.min(Math.floor((t - st.TE / 2) / st.TE), st.ne - 1); return Math.exp(-t / st.T2 - Math.abs(t - (k + 1) * st.TE) / st.T2i); };
  const F = document.createElement('div'), c = cv(S, w => w < 600 ? 1.2 : .5, (g, W, H) => {
    const nar = W < 600, r = nar ? Math.min(W * .3, H * .22) : Math.min(W * .16, H * .4), cx = nar ? W / 2 : W * .19, cy = nar ? H * .25 : H * .52, amp = Math.exp(-st.t / st.T2);
    g.strokeStyle = css('--ln2'); g.lineWidth = 1.2; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); txt(g, '橫向平面（由上往下看）', cx, cy - r - 14, css('--mu'), 'center');
    off.forEach((o, i) => { const a = -Math.PI / 2 + ph(o, st.t), v = Math.min(1, Math.abs(o) / 4); g.globalAlpha = .75; g.strokeStyle = o > 0 ? css('--fast') : css('--sp'); g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r * amp, cy + Math.sin(a) * r * amp); g.stroke(); }); g.globalAlpha = 1;
    const s = sig(st.t); arrow(g, cx, cy, cx, cy - r * s, css('--ac'), 6);
    const mk = [{ x: st.t, n: '' }]; if (st.on180) for (let e = 0; e < st.ne; e++) mk.push({ x: st.TE / 2 + e * st.TE, n: '180°', c: css('--pri') });
    const o = plot(g, nar ? 0 : W * .38, nar ? H * .5 : 0, nar ? W : W * .62, nar ? H * .5 : H, { x: [0, tmax], y: [0, 1], xl: '90° 之後的時間（ms）', yl: '訊號強度', s: [{ c: css('--mu'), d: 1, w: 1.6, p: line(0, tmax, 100, t => Math.exp(-t / st.T2)) }, { c: css('--ac'), p: line(0, tmax, 400, sig) }], v: mk.filter(m => m.x <= tmax), dot: [{ x: st.t, y: s, c: css('--ac') }] });
    txt(g, 'T2 包絡線', o.sx(tmax) - 4, o.sy(Math.exp(-tmax / st.T2)) - 12, css('--mu'), 'right');
    facts(F, [['目前時間', f0(st.t) + ' ms'], ['訊號', f0(s * 100) + '%'], ['T2*（1/T2* = 1/T2 + 1/T2′）', f0(1 / (1 / st.T2 + 1 / st.T2i), 1) + ' ms']]);
  }, '自旋散相與 refocusing，以及訊號隨時間的變化'); F.className = 'facts'; S.append(F);
  const play = () => { st.t = 0; loop(dt => { st.t = Math.min(tmax, st.t + dt * .035); sync(); c.paint(); return st.t < tmax; }); };
  const sync = controls(C, st, [{ k: 'play', type: 'btn', n: '▶ 從 90° 開始播放', go: play }, { k: 't', n: '時間', a: 0, b: tmax, s: 1, u: 'ms' }, { k: 'on180', type: 'tog', n: '加上 180° refocusing pulse' }, { k: 'TE', n: 'TE（echo spacing）', a: 20, b: 100, s: 2, u: 'ms', show: s => s.on180 }, { k: 'ne', n: '180° 的次數', a: 1, b: 5, s: 1, u: '次', show: s => s.on180 }, { k: 'T2', n: '組織 T2', a: 30, b: 400, s: 5, u: 'ms' }, { k: 'T2i', n: '磁場不均造成的 T2′', a: 5, b: 100, s: 1, u: 'ms' }], k => { if (k == 't') stopLab(); c.paint(); });
};

/* ================= 5 影像對比（首頁也用） ================= */
const PRE = { T1: { seq: 'SE', TR: 500, TE: 12, gd: 0 }, T1C: { seq: 'SE', TR: 500, TE: 12, gd: .5 }, T2: { seq: 'SE', TR: 4000, TE: 100, gd: 0 }, PD: { seq: 'SE', TR: 4000, TE: 15, gd: 0 }, FLAIR: { seq: 'IR', TR: 9000, TE: 120, TI: 2480, gd: 0 }, STIR: { seq: 'IR', TR: 4000, TE: 40, TI: 200, gd: 0 }, T2s: { seq: 'GRE', TR: 700, TE: 25, FA: 20, gd: 0 }, SPGR: { seq: 'GRE', TR: 150, TE: 4, FA: 70, gd: 0 } };
const PN = { T1: 'T1', T1C: 'T1＋顯影劑', T2: 'T2', PD: 'PD', FLAIR: 'FLAIR', STIR: 'STIR', T2s: 'T2*', SPGR: 'T1 GRE' };
function weight(s) { const e = s.TE, r = s.TR; if (s.seq == 'IR') { const cs = PH.signal(3, s), fa = PH.signal(1, s), x = PH.signal(4, s) + .02; if (fa < x * .15) return '抑制脂肪（STIR 類）'; if (cs < x * .25 && e > 60) return '抑制腦脊髓液（FLAIR 類）'; return 'Inversion recovery'; } if (s.seq == 'GRE') return e > 14 ? 'T2* 加權' : s.FA > 35 ? 'T1 加權 GRE' : '偏質子密度 GRE'; if (r < 900 && e < 35) return 'T1 加權'; if (r > 1800 && e > 65) return 'T2 加權'; if (r > 1800 && e < 40) return '質子密度加權'; if (r < 900 && e > 60) return '兩種加權互相抵銷、訊號低（不實用）'; return '混合加權'; }
const MIS = [
  { q: '讓白質比灰質亮，腦脊髓液最暗。', ok: (s, v) => v(5) > v(4) * 1.12 && v(3) < v(4) * .75 && v(5) > .12, h: '縮短 TR 突顯 T1 差異，TE 也要短。' },
  { q: '讓腦脊髓液最亮，灰質比白質亮。', ok: (s, v) => v(3) > v(4) * 1.6 && v(4) > v(5) * 1.15, h: '長 TR 消除 T1 影響，長 TE 拉開 T2 差異。' },
  { q: '讓腦脊髓液變黑，但水腫仍然亮。', ok: (s, v) => v(3) < v(4) * .2 && v(6) > v(4) * 1.2, h: '改用 inversion recovery，TI 約等於腦脊髓液 T1 的 0.6 倍左右（受 TR 影響），TE 要長。' },
  { q: '讓皮下脂肪變黑，但水腫亮。', ok: (s, v) => v(1) < v(4) * .15 && v(6) > v(4) * 1.05, h: 'Inversion recovery，TI 約為脂肪 T1 × 0.69。' },
  { q: '讓腫瘤明顯比周圍水腫和白質亮。', ok: (s, v) => v(7) > v(5) * 1.2 && v(7) > v(6) * 1.5, h: '用 T1 加權，再打開顯影劑。' }
];
LAB.contrast = (S, C, st, home) => {
  Object.entries({ seq: 'SE', TR: home ? 500 : 2000, TE: home ? 12 : 40, TI: 2480, FA: 20, b0: 1.5, gd: 0, mis: 0, done: [] }).forEach(([k, v]) => st[k] ??= v);
  const row = sub(S, home ? 'one' : 'two'), im = imgcv(row, '模擬腦部 MRI 影像', ''), side = sub(home ? S : row, 'bars'), L = PH.brain('tumor'), ids = home ? [1, 3, 4, 5] : [1, 3, 4, 5, 6, 7];
  im.f.classList.add('big'); let pin = 0;
  const v = i => PH.signal(i, st), draw = () => { const a = PH.render(L, v), mx = Math.max(...[1, 3, 4, 5, 6, 7, 9].map(v)); im.put(a, 0, Math.max(mx * 1.02, .04)); im.cap(weight(st) + (home ? '' : `（TR ${f0(st.TR)}／TE ${f0(st.TE)}${st.seq == 'IR' ? '／TI ' + f0(st.TI) : ''}${st.seq == 'GRE' ? '／' + st.FA + '°' : ''}）`)); tbar(side, ids, v, Math.max(mx, .04)); if (!home) mis(); };
  im.c.onpointerdown = e => { const r = im.c.getBoundingClientRect(), t = L[(Math.floor((e.clientY - r.top) / r.height * N)) * N + Math.floor((e.clientX - r.left) / r.width * N)]; if (t) im.cap(`${TIS[t].n}：訊號 ${f0(v(t) * 100)}，T1 ${f0(PH.relax(t, st.b0, st.gd).T1)} ms，T2 ${f0(PH.relax(t, st.b0, st.gd).T2)} ms`); };
  const pre = home ? ['T1', 'T2', 'PD', 'FLAIR'] : Object.keys(PRE);
  const defs = [{ k: 'pre', type: 'seg', n: '快速設定', o: pre.map(p => [p, PN[p]]) }, { k: 'seq', type: 'seg', n: '序列', o: [['SE', 'Spin echo'], ['IR', 'Inversion recovery'], ['GRE', 'Gradient echo']] }, { k: 'TR', n: 'TR', a: 20, b: 10000, log: 1, u: 'ms' }, { k: 'TE', n: 'TE', a: 2, b: 250, log: 1, u: 'ms' }, { k: 'TI', n: 'TI', a: 50, b: 4000, log: 1, u: 'ms', show: s => s.seq == 'IR' }, { k: 'FA', n: '翻轉角', a: 2, b: 90, s: 1, f: v => v + '°', show: s => s.seq == 'GRE' }, { k: 'b0', type: 'seg', n: '磁場', num: 1, o: [[1.5, '1.5T'], [3, '3T']] }, { k: 'gd', type: 'tog', n: '注射含釓顯影劑' }, { k: 'mbox', type: 'html', h: '<div class="mis"></div>' }];
  const sync = controls(C, st, home ? defs.filter(d => ['pre', 'TR', 'TE', 'TI'].includes(d.k)) : defs, k => {
    if (k == 'pre') { Object.assign(st, PRE[st.pre]); if (st.pre == 'STIR') st.TI = Math.round(PH.nullTI(st.TR, PH.relax(1, st.b0).T1) / 5) * 5; } else if (k != 'b0') st.pre = ''; if (k == 'gd') st.gd = st.gd ? .5 : 0; sync(); draw();
  });
  const mis = () => { const b = $('.mis', C); if (!b) return; const m = MIS[st.mis], ok = m.ok(st, v); if (ok && !st.done.includes(st.mis)) { st.done = [...st.done, st.mis]; } b.innerHTML = `<b>任務 ${st.mis + 1}／${MIS.length}</b><p>${m.q}</p><p class="${ok ? 'good' : 'mu'}" role="status">${ok ? '✓ 達成！' : st.hint ? '提示：' + m.h : '調整參數，達成時會自動顯示。'}</p><div class="row"><button type="button" class="act alt" data-m="h">看提示</button><button type="button" class="act alt" data-m="n">${st.mis + 1 < MIS.length ? '下一題' : '回到第 1 題'}</button></div>`; };
  C.addEventListener('click', e => { const m = e.target.dataset.m; if (m == 'h') st.hint = true; if (m == 'n') { st.mis = (st.mis + 1) % MIS.length; st.hint = false; } if (m) { mis(); saveLab(); } });
  draw();
};

/* ================= 6 gradient 與定位 ================= */
LAB.gradient = (S, C, st) => {
  Object.entries({ m: 'slice', gz: 10, bw: 1500, pos: 0, gx: 5, a: -60, b: 50 }).forEach(([k, v]) => st[k] ??= v);
  const F = document.createElement('div'), c = cv(S, w => w < 600 ? 1.15 : .56, (g, W, H) => {
    const ac = css('--ac'), pri = css('--pri');
    if (st.m == 'slice') {
      const G = GAMMA * st.gz, th = st.bw / G * 1, f = G * st.pos, nar = W < 600, px = (nar ? W - 60 : W * .5) / 300, bw = 300 * px; /* G: Hz/mm = 42.577*mT/m */
      const x0 = nar ? 46 : 60, yb = H - 44, yt = 26, z = v => yb - (v + 120) / 240 * (yb - yt), fr = v => x0 + (v + 160000) / 320000 * (W - x0 - 16);
      const hz = Math.max(20000, Math.ceil(Math.max(Math.abs(f) + st.bw, G * 60) / 10000) * 10000), X = v => x0 + (v + hz) / (2 * hz) * (W - x0 - 16);
      /* 側面人頭 */
      g.save(); g.translate(x0 + (W - x0) * .5, z(0)); const s = (yb - yt) / 240; g.scale(s, s); g.fillStyle = css('--skin'); g.beginPath(); g.moveTo(-52, 110); g.lineTo(-56, 60); g.bezierCurveTo(-110, 30, -112, -50, -70, -86); g.bezierCurveTo(-20, -118, 60, -108, 78, -50); g.bezierCurveTo(82, -30, 78, -18, 84, -6); g.lineTo(100, 22); g.lineTo(84, 30); g.lineTo(86, 62); g.bezierCurveTo(80, 82, 50, 78, 34, 76); g.lineTo(34, 110); g.closePath(); g.fill(); g.restore();
      const y1 = z(st.pos + th / 2), y2 = z(st.pos - th / 2); g.fillStyle = ac; g.globalAlpha = .45; g.fillRect(x0, y1, W - x0 - 16, Math.max(1.5, y2 - y1)); g.fillRect(X(f - st.bw / 2), yt, Math.max(1.5, X(f + st.bw / 2) - X(f - st.bw / 2)), yb - yt); g.globalAlpha = 1;
      g.strokeStyle = css('--mu'); g.lineWidth = 1; g.beginPath(); g.moveTo(x0, yt); g.lineTo(x0, yb); g.lineTo(W - 16, yb); g.stroke(); for (const v of [-100, -50, 0, 50, 100]) txt(g, v, x0 - 7, z(v), css('--mu'), 'right'); for (const v of [-1, -.5, 0, .5, 1]) txt(g, f0(v * hz / 1000), X(v * hz), yb + 13, css('--mu'), v == 1 ? 'right' : 'center'); txt(g, '位置 z（mm）', 4, 10, css('--mu')); txt(g, '頻率偏移（kHz）', W - 16, yb + 31, css('--mu'), 'right');
      g.save(); g.beginPath(); g.rect(x0, yt, W - x0 - 16, yb - yt); g.clip(); g.strokeStyle = pri; g.lineWidth = 3; g.beginPath(); g.moveTo(X(-G * 120), z(-120)); g.lineTo(X(G * 120), z(120)); g.stroke(); g.restore(); g.fillStyle = ac; g.beginPath(); g.arc(X(f), z(st.pos), 6, 0, 7); g.fill();
      facts(F, [['切片厚度＝頻寬 ÷（γ̄·G）', f0(th, 1) + ' mm'], ['中心頻率偏移', f0(f / 1000, 1) + ' kHz'], ['每 mm 的頻率差', f0(G) + ' Hz']]);
    } else {
      const G = GAMMA * st.gx, h = H / 3, x0 = 24, x = v => x0 + (v + 120) / 240 * (W - 2 * x0), y = h * .5; txt(g, '兩管水，沿讀取方向排列', 4, 10, css('--mu')); g.fillStyle = css('--skin'); g.fillRect(x0, y + 22, W - 2 * x0, 3);
      [[st.a, pri, 1], [st.b, ac, .6]].forEach(([p, co, w]) => { g.fillStyle = co; g.beginPath(); g.arc(x(p), y, 14 * Math.sqrt(w) + 4, 0, 7); g.fill(); txt(g, f0(G * p / 1000, 1) + ' kHz', x(p), y + 38, co, 'center'); });
      const s = t => (Math.cos(2 * Math.PI * G * st.a * t / 1000) + .6 * Math.cos(2 * Math.PI * G * st.b * t / 1000)) * Math.exp(-t / 2.5);
      const p1 = (yy, col, fn, a, b, lab) => { g.strokeStyle = css('--ln2'); g.lineWidth = 1; g.beginPath(); g.moveTo(x0, yy); g.lineTo(W - x0, yy); g.stroke(); g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 500; i++) { const u = i / 500; g[i ? 'lineTo' : 'moveTo'](x0 + u * (W - 2 * x0), yy - fn(a + (b - a) * u)); } g.stroke(); txt(g, lab, 4, yy - h * .62, css('--mu')); };
      p1(h * 1.72, css('--ink'), t => s(t) * h * .24, 0, 4, '線圈收到的混合訊號（時間 0–4 ms）'); const lw = 120 / G * 6; p1(h * 2.86, css('--sp'), v => (1 / (1 + ((v - st.a) / lw) ** 2) + .6 / (1 + ((v - st.b) / lw) ** 2)) * h * .42, -120, 120, '傅立葉轉換後的頻譜＝沿 x 的投影');
      facts(F, [['左管頻率', f0(G * st.a / 1000, 1) + ' kHz'], ['右管頻率', f0(G * st.b / 1000, 1) + ' kHz'], ['頻率差', f0(Math.abs(G * (st.b - st.a)) / 1000, 1) + ' kHz']]);
    }
  }, 'Gradient 磁場把位置轉成頻率'); F.className = 'facts'; S.append(F); const sl = s => s.m == 'slice', fr = s => s.m != 'slice';
  controls(C, st, [{ k: 'm', type: 'seg', n: '看哪一種', o: [['slice', '選層'], ['freq', '頻率編碼']] }, { k: 'gz', n: 'Slice-select gradient 強度', a: 2, b: 40, s: 1, u: 'mT/m', show: sl }, { k: 'bw', n: 'RF 頻寬', a: 500, b: 6000, s: 100, u: 'Hz', show: sl }, { k: 'pos', n: '切片位置', a: -100, b: 100, s: 1, u: 'mm', show: sl }, { k: 'gx', n: 'Readout gradient 強度', a: 1, b: 20, s: .5, d: 1, u: 'mT/m', show: fr }, { k: 'a', n: '藍色水管位置', a: -100, b: 100, s: 1, u: 'mm', show: fr }, { k: 'b', n: '紅色水管位置', a: -100, b: 100, s: 1, u: 'mm', show: fr }], () => c.paint());
};

/* ================= 7 k 空間 ================= */
LAB.kspace = (S, C, st) => {
  Object.entries({ m: 'low', r: 24, pf: 62, R: 2, amp: .3, br: 10, fill: 100, order: 'seq' }).forEach(([k, v]) => st[k] ??= v);
  const row = sub(S, 'two eq'), kv = imgcv(row, 'k 空間', 'k 空間'), iv = imgcv(row, '重建影像', '重建影像'), F = sub(S, 'facts'), im0 = PH.render(PH.brain('tumor'), i => PH.signal(i, { seq: 'SE', TR: 4000, TE: 100, b0: 1.5 })), K = PH.toK(im0), M = new Float32Array(N * N), lg = new Float32Array(N * N), top = maxOf(im0), H = N / 2; let er = new Uint8Array(N * N), pt = [140, 118], sp = [150, 110], busy = 0;
  const kmax = Math.hypot(K.re[H * N + H], K.im[H * N + H]);
  const mask = () => { let n = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, dx = x - H, dy = y - H, d = Math.hypot(dx, dy); let k = 1; if (st.m == 'low') k = d <= st.r; if (st.m == 'high') k = d > st.r; if (st.m == 'pf') k = y < N * st.pf / 100; if (st.m == 'us') k = (dy + 2560) % st.R == 0; if (st.m == 'erase') k = !er[i]; if (st.m == 'point') k = Math.abs(x - pt[0]) < 1 && Math.abs(y - pt[1]) < 1; if (st.m == 'fill') k = st.order == 'seq' ? y < N * st.fill / 100 : Math.abs(dy + .5) < H * st.fill / 100; M[i] = +k; n += +k; } return n; };
  const draw = () => {
    const n = mask(), k = { re: new Float64Array(N * N), im: new Float64Array(N * N) }; for (let i = 0; i < N * N; i++) { k.re[i] = K.re[i] * M[i]; k.im[i] = K.im[i] * M[i]; }
    if (st.m == 'spike') { const i = sp[1] * N + sp[0]; k.re[i] += kmax * st.amp; }
    for (let i = 0; i < N * N; i++) lg[i] = Math.log(1 + Math.hypot(k.re[i], k.im[i]) / kmax * 3e4);
    kv.put(lg, 0, Math.log(1 + 3e4) * .8);
    if (st.m == 'point') { const a = new Float32Array(N * N), i = pt[1] * N + pt[0], p = Math.atan2(k.im[i], k.re[i]); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) a[y * N + x] = Math.cos(2 * Math.PI * ((pt[0] - H) * (x - H) + (pt[1] - H) * (y - H)) / N + p); iv.put(a, -1, 1); }
    else { const o = PH.toImg(k); iv.put(o, 0, st.m == 'high' ? maxOf(o) * .7 : st.m == 'fill' ? Math.max(maxOf(o), top * .15) : st.m == 'us' ? top / st.R : top); }
    kv.x.strokeStyle = '#ffb020'; kv.x.lineWidth = 2; const q = st.m == 'point' ? pt : st.m == 'spike' ? sp : 0; if (q) { kv.x.beginPath(); kv.x.arc(q[0], q[1], 7, 0, 7); kv.x.stroke(); }
    const used = n / N / N * 100; facts(F, st.m == 'point' ? [['水平空間頻率', (pt[0] - H) + ' 週期/FOV'], ['垂直空間頻率', (H - pt[1]) + ' 週期/FOV'], ['這一點貢獻的影像', '一組條紋']] : [['用到的 k 空間', f0(used) + '%'], ['掃描時間約', { us: f0(100 / st.R), pf: f0(st.pf), fill: f0(st.fill) }[st.m] ? { us: f0(100 / st.R), pf: f0(st.pf), fill: f0(st.fill) }[st.m] + '%' : '—'], ['看什麼', { low: '對比在、邊緣糊', high: '只剩邊緣', pf: '略降訊雜比', us: '影像折疊', erase: '擦掉哪裡影響最大', spike: '全影像斜紋', fill: st.order == 'seq' ? '填到中央才有影像' : '一開始就有對比' }[st.m]]]);
    kv.cap({ point: '點一下 k 空間選一個點', erase: '在 k 空間上拖曳擦除', spike: '點一下放置尖峰雜訊' }[st.m] || 'k 空間（中央為低頻）'); iv.cap(st.m == 'point' ? '這個點對應的條紋' : '重建影像');
  };
  const later = () => { if (!busy) busy = requestAnimationFrame(() => { busy = 0; draw(); }); };
  let dn = 0; const at = e => { const b = kv.c.getBoundingClientRect(); return [clamp(Math.floor((e.clientX - b.left) / b.width * N), 0, N - 1), clamp(Math.floor((e.clientY - b.top) / b.height * N), 0, N - 1)]; }, mv = e => { if (!dn) return; const p = at(e); if (st.m == 'point') pt = p; else if (st.m == 'spike') sp = p; else if (st.m == 'erase') { const r = st.br; for (let y = Math.max(0, p[1] - r); y < Math.min(N, p[1] + r); y++) for (let x = Math.max(0, p[0] - r); x < Math.min(N, p[0] + r); x++) if (Math.hypot(x - p[0], y - p[1]) < r) er[y * N + x] = 1; } else return; later(); };
  kv.c.onpointerdown = e => { if (!['point', 'spike', 'erase'].includes(st.m)) return; dn = 1; kv.c.setPointerCapture(e.pointerId); mv(e); }; kv.c.onpointermove = mv; kv.c.onpointerup = kv.c.onpointercancel = () => dn = 0;
  const is = (...a) => s => a.includes(s.m), touch = () => kv.c.style.touchAction = ['point', 'spike', 'erase'].includes(st.m) ? 'none' : 'auto';
  const sync = controls(C, st, [{ k: 'm', type: 'seg', n: '實驗', o: [['low', '只留中央'], ['high', '只留外圍'], ['fill', '逐線填滿'], ['point', '單一個點'], ['us', '跳線（加速）'], ['pf', '部分傅立葉'], ['erase', '橡皮擦'], ['spike', '尖峰雜訊']] }, { k: 'r', n: '半徑', a: 2, b: 128, s: 1, u: '格', show: is('low', 'high') }, { k: 'fill', n: '填滿進度', a: 1, b: 100, s: 1, u: '%', show: is('fill') }, { k: 'order', type: 'seg', n: '填滿順序', o: [['seq', '由上而下'], ['cen', '中央優先']], show: is('fill') }, { k: 'R', n: '加速倍數 R', a: 1, b: 6, s: 1, f: v => 'R = ' + v, show: is('us') }, { k: 'pf', n: '收集比例', a: 52, b: 100, s: 1, u: '%', show: is('pf') }, { k: 'br', n: '橡皮擦大小', a: 3, b: 30, s: 1, show: is('erase') }, { k: 'amp', n: '尖峰強度', a: 0, b: 1, s: .02, d: 2, show: is('spike') }, { k: 'play', type: 'btn', n: '▶ 播放填滿過程', go: () => { st.m = 'fill'; st.fill = 1; let a = 1; loop(dt => { a = Math.min(100, a + dt * .02); if (Math.round(a) != st.fill) { st.fill = Math.round(a); sync(); draw(); } return a < 100; }); } }, { k: 'rst', type: 'btn', alt: 1, n: '清除擦除痕跡', go: () => er.fill(0) }], k => { if (k != 'play') stopLab(); touch(); sync(); later(); });
  touch(); draw();
};

/* ================= 8 pulse sequence ================= */
const SN = { GRE: 'Gradient echo (GRE)', SE: 'Spin echo (SE)', TSE: 'Turbo spin echo (TSE)', IR: 'Inversion recovery (IR)', EPI: 'Echo-planar imaging (EPI)', DWI: 'Diffusion-weighted imaging (DWI)' };
LAB.sequence = (S, C, st) => {
  st.s ??= 'SE'; st.n ??= 5; st.t ??= 45; let Q; const say = document.createElement('p'); say.className = 'say'; say.setAttribute('aria-live', 'off');
  const c = cv(S, w => w < 600 ? 1.25 : .62, (g, W, H) => {
    Q = PH.sequence(st.s, st.n); const nar = W < 600, dw = nar ? W : W * .62, dh = nar ? H * .52 : H, rows = [['RF', 'RF', '--ink'], ['s', 'Gz 選層', '--sp'], ...(st.s == 'DWI' ? [['d', 'G 擴散', '--good']] : []), ['p', 'Gy 相位', '--pri'], ['r', 'Gx 讀取', '--ac'], ['adc', '收訊號', '--mu']], x0 = 62, rh = (dh - 8) / rows.length, T = Q.end * st.t / 100, X = t => x0 + t / Q.end * (dw - x0 - 12);
    const mx = { s: 1, d: 1.6, p: Math.max(1, ...Q.g.filter(q => q.ax == 'p').map(q => Math.abs(q.amp))), r: Math.max(1, ...Q.g.filter(q => q.ax == 'r').map(q => Math.abs(q.amp))) };
    rows.forEach(([k, n, co], j) => {
      const y = 4 + rh * (j + .5), a = rh * .36; txt(g, n, 2, y, css('--ink')); g.strokeStyle = css('--ln2'); g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y); g.lineTo(dw - 12, y); g.stroke(); const col = css(co);
      if (k == 'RF') for (const r of Q.rf) { const hh = r.fa == 'α' ? .55 : r.fa == '90°' ? .75 : 1; g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 40; i++) { const u = (i / 40 - .5) * 2, s = u ? Math.sin(u * 6) / (u * 6) : 1; g.lineTo(X(r.t + u * r.w), y + a * .3 - s * a * hh * 1.1); } g.fill(); txt(g, r.fa, X(r.t), y + a + 4, col, 'center'); }
      else if (k == 'adc') { for (const q of Q.adc) { g.fillStyle = col; g.globalAlpha = .35; g.fillRect(X(q[0]), y - a * .6, X(q[1]) - X(q[0]), a * 1.2); g.globalAlpha = 1; } }
      else for (const q of Q.g.filter(q => q.ax == k)) { const h = q.amp / mx[k] * a, r = Math.min(.15, (q.b - q.a) / 4); g.fillStyle = col; g.globalAlpha = .8; g.beginPath(); g.moveTo(X(q.a), y); g.lineTo(X(q.a + r), y - h); g.lineTo(X(q.b - r), y - h); g.lineTo(X(q.b), y); g.fill(); g.globalAlpha = 1; }
    });
    if (Q.te) { g.setLineDash([3, 4]); g.strokeStyle = css('--mu'); g.beginPath(); g.moveTo(X(Q.te), 4); g.lineTo(X(Q.te), dh); g.stroke(); g.setLineDash([]); txt(g, 'TE', X(Q.te) + 4, 10, css('--mu')); }
    g.strokeStyle = css('--ac'); g.lineWidth = 2; g.beginPath(); g.moveTo(X(T), 2); g.lineTo(X(T), dh); g.stroke();
    const kr = nar ? Math.min(W * .32, H * .165) : Math.min(W * .155, H * .37), kx = nar ? W / 2 : W * .82, ky = nar ? H * .8 : H * .54, KX = v => kx + clamp(v, -1.15, 1.15) * kr, KY = v => ky - clamp(v, -1.15, 1.15) * kr;
    txt(g, 'k 空間走到哪裡', kx, ky - kr * 1.15 - 14, css('--mu'), 'center'); g.fillStyle = css('--bg'); g.strokeStyle = css('--ln2'); g.lineWidth = 1.2; g.beginPath(); g.rect(kx - kr * 1.15, ky - kr * 1.15, kr * 2.3, kr * 2.3); g.fill(); g.stroke(); g.beginPath(); g.moveTo(kx - kr * 1.15, ky); g.lineTo(kx + kr * 1.15, ky); g.moveTo(kx, ky - kr * 1.15); g.lineTo(kx, ky + kr * 1.15); g.stroke();
    if (!['EPI', 'DWI'].includes(st.s)) { g.strokeStyle = css('--sp'); g.globalAlpha = .5; g.lineWidth = 2; for (let m = 0; m < st.n; m++) for (const e of st.s == 'TSE' ? [0, 1, 2, 3] : [0]) { const v = KY((((m + e * 2) % PH.NP) - 3.5) / 3.5); if (st.s == 'TSE' && m > 1) break; g.beginPath(); g.moveTo(KX(-1), v); g.lineTo(KX(1), v); g.stroke(); } g.globalAlpha = 1; }
    let pr, last; for (const p of Q.tr) { if (p[0] > T) break; if (p[0] < Q.t90) continue; if (pr) { g.strokeStyle = p[3] ? css('--ac') : css('--mu'); g.lineWidth = p[3] ? 3.5 : 1.3; const jump = Math.hypot(p[1] - pr[1], p[2] - pr[2]) > .5; g.setLineDash(jump ? [4, 4] : []); g.beginPath(); g.moveTo(KX(pr[1]), KY(pr[2])); g.lineTo(KX(p[1]), KY(p[2])); g.stroke(); } pr = last = p; } g.setLineDash([]); if (last) { g.fillStyle = css('--ac'); g.beginPath(); g.arc(KX(last[1]), KY(last[2]), 6, 0, 7); g.fill(); }
    const now = [...Q.rf.filter(r => T >= r.t - r.w && T <= r.t + r.w).map(r => r.note), ...Q.g.filter(q => T >= q.a && T <= q.b).map(q => q.note)]; say.textContent = [...new Set(now)].join('；') || (T < Q.t90 ? '等待 TI：Mz 正在恢復' : '等待：自旋持續散相或 refocus');
  }, 'Pulse sequence 時序圖與 k 空間軌跡'); S.append(say);
  const sync = controls(C, st, [{ k: 's', type: 'seg', n: '序列', o: Object.entries(SN) }, { k: 'play', type: 'btn', n: '▶ 播放一個 TR', go: () => { st.t = 0; loop(dt => { st.t = Math.min(100, st.t + dt * .011); sync(); c.paint(); return st.t < 100; }); } }, { k: 'next', type: 'btn', alt: 1, n: '下一個 TR', go: () => { stopLab(); st.n = (st.n + 1) % (st.s == 'TSE' ? 2 : 8); } }, { k: 't', n: '時間（拖曳逐步看）', a: 0, b: 100, s: .5, f: v => f0(v) + '%' }, { k: 'n', n: '第幾個 TR（相位編碼）', a: 0, b: 7, s: 1, f: (v, s) => s.s == 'TSE' ? `第 ${v % 2 + 1}／2 個` : `第 ${v + 1}／8 個`, show: s => !['EPI', 'DWI'].includes(s.s) }], k => { if (k == 't' || k == 's') stopLab(); if (st.s == 'TSE') st.n %= 2; sync(); c.paint(); });
  if (st.s == 'TSE') st.n %= 2;
};

/* ================= 9 脂肪 ================= */
LAB.fat = (S, C, st) => {
  Object.entries({ m: 'dixon', b0: 1.5, te: 2.3, ff: 30, off: 0 }).forEach(([k, v]) => st[k] ??= v);
  const F = document.createElement('div'), c = cv(S, w => w < 600 ? .95 : .5, (g, W, H) => {
    const df = 3.4 * GAMMA * st.b0, ac = css('--ac'), pri = css('--pri');
    if (st.m == 'dixon') {
      const f = st.ff / 100, s = t => Math.hypot(1 - f + f * Math.cos(2 * Math.PI * df * t / 1000), f * Math.sin(2 * Math.PI * df * t / 1000)), nar = W < 600, r = Math.min(H * .28, W * .15), cx = W - r - 14, cy = H * .5, a = -2 * Math.PI * df * st.te / 1000, ip = 1000 / df;
      const o = plot(g, 0, 0, W - r * 2 - 34, H, { x: [0, 10], y: [0, 1], xl: 'TE（ms）', yl: '水＋脂肪的合成訊號', s: [{ c: css('--sp'), p: line(0, 10, 300, s) }], v: [{ x: st.te, n: f0(st.te, 1) + ' ms' }], dot: [{ x: st.te, y: s(st.te), c: ac }] });
      g.strokeStyle = css('--ln2'); g.lineWidth = 1.2; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); const wx = cx, wy = cy - r * (1 - f); arrow(g, cx, cy, wx, wy, pri, 4); arrow(g, wx, wy, wx + Math.sin(-a) * r * f, wy - Math.cos(a) * r * f, TIS[1].c, 4); txt(g, '水', cx - 8, cy - r * (1 - f) * .5, pri, 'right'); txt(g, '脂肪（橘）', cx, cy + r + 14, TIS[1].c, 'center');
      facts(F, [['反相位 TE（第一次）', f0(ip / 2, 1) + ' ms'], ['同相位 TE（第一次）', f0(ip, 1) + ' ms'], ['反相位比同相位下降', f0((1 - Math.abs(1 - 2 * f)) * 100) + '%']]);
    } else {
      const w = 26 + st.b0 * 6, sh = st.off, pk = (v, c0, a) => a / (1 + ((v - c0) / w) ** 2), lo = -700, hi = 300, sat = v => { const u = (v + df) / 90; return Math.exp(-(u ** 6)); }, wat = v => pk(v, sh, 1), ft = v => pk(v, sh - df, .75), y = [0, 1.15];
      const o = plot(g, 0, 0, W, H, { x: [lo, hi], y, xl: '頻率（Hz，0＝系統設定的水頻率）', yl: '頻譜', s: [{ c: css('--mu'), d: 1, w: 1.5, p: line(lo, hi, 300, v => wat(v) + ft(v)) }, { c: css('--sp'), p: line(lo, hi, 400, v => (wat(v) + ft(v)) * (1 - sat(v))) }] });
      g.fillStyle = ac; g.globalAlpha = .18; g.fillRect(o.sx(-df - 90), o.t, o.sx(-df + 90) - o.sx(-df - 90), o.b - o.t); g.globalAlpha = 1; txt(g, 'Saturation pulse', o.sx(-df), o.t + 4, ac, 'center', 1); txt(g, '水', o.sx(sh) + 8, o.sy(1.05), pri, 'left', 1); if (sh - df > lo) txt(g, '脂肪', o.sx(sh - df) - 8, o.sy(.83), TIS[1].c, 'right', 1);
      const left = 1 - sat(sh - df), wl = 1 - sat(sh); facts(F, [['水與脂肪的頻率差', f0(df) + ' Hz'], ['殘留脂肪訊號', f0(left * 100) + '%'], ['保留的水訊號', f0(wl * 100) + '%']]);
    }
  }, '脂肪與水的訊號'); F.className = 'facts'; S.append(F);
  controls(C, st, [{ k: 'm', type: 'seg', n: '方法', o: [['dixon', '同相位／反相位'], ['chess', '頻率選擇性脂肪飽和']] }, { k: 'b0', type: 'seg', n: '磁場', num: 1, o: [[.55, '0.55T'], [1.5, '1.5T'], [3, '3T']] }, { k: 'te', n: 'TE', a: 0, b: 10, s: .1, d: 1, u: 'ms', show: s => s.m == 'dixon' }, { k: 'ff', n: '像素內脂肪比例', a: 0, b: 100, s: 1, u: '%', show: s => s.m == 'dixon' }, { k: 'off', n: '局部磁場偏移', a: -250, b: 250, s: 5, f: v => (v > 0 ? '+' : '') + v + ' Hz', show: s => s.m == 'chess' }], () => c.paint());
};

/* ================= 10 擴散 ================= */
LAB.diffusion = (S, C, st) => {
  Object.entries({ b: 1000, TE: 80, lg: true }).forEach(([k, v]) => st[k] ??= v);
  const row = sub(S, 'two eq'), a = imgcv(row, 'DWI 影像', ''), m = imgcv(row, 'ADC 圖', 'ADC 圖（愈暗＝擴散愈受限）'), L = PH.brain('stroke'), ids = [3, 4, 5, 8, 6], nm = { 6: '陳舊病灶' }, s = (i, b = st.b) => PH.signal(i, { seq: 'SE', TR: 6000, TE: st.TE, b0: 1.5 }) * Math.exp(-b * TIS[i].adc / 1000), key = sub(S, 'key'); key.innerHTML = ids.map(i => `<span><i style="background:${TIS[i].c}"></i>${nm[i] || TIS[i].n}</span>`).join('');
  const c = cv(S, w => w < 500 ? .62 : .38, (g, W, H) => { const y0 = st.lg ? [-6, 0] : [0, 1], q = v => st.lg ? Math.log(Math.max(v, 1e-9)) : v; plot(g, 0, 0, W, H, { x: [0, 2000], y: y0, xl: 'b 值（s/mm²）', yl: st.lg ? 'ln(訊號)：斜率＝−ADC' : '訊號', s: ids.map(i => ({ c: TIS[i].c, p: line(0, 2000, 80, b => q(s(i, b))) })), v: [{ x: st.b, n: 'b ' + st.b }] }); }, '訊號隨 b 值下降的曲線');
  const draw = () => { a.put(PH.render(L, i => i == 1 ? 0 : s(i)), 0, Math.max(...ids.map(i => s(i))) * 1.03); a.cap(`DWI，b = ${st.b}（已抑制脂肪）`); c.paint(); }; m.put(PH.render(L, i => i == 1 || i == 2 || i == 9 ? 0 : TIS[i].adc), 0, 2.2);
  controls(C, st, [{ k: 'b', n: 'b 值', a: 0, b: 2000, s: 50, u: 's/mm²' }, { k: 'pb', type: 'seg', n: '常用 b 值', num: 1, o: [[0, '0'], [500, '500'], [1000, '1000'], [2000, '2000']] }, { k: 'TE', n: 'TE', a: 50, b: 150, s: 2, u: 'ms' }, { k: 'lg', type: 'tog', n: '訊號取對數（看斜率）' }], k => { if (k == 'pb') { st.b = st.pb; $('#c-b').value = st.b; $('#c-b').dispatchEvent(new Event('input', { bubbles: true })); return; } draw(); }); draw();
};

/* ================= 11 假影 ================= */
const ART = {
  wrap: { n: '折疊（wrap-around）', l: 'FOV 比例（相位方向）', a: .4, b: 1, s: .02, v: .48, f: v => f0(v * 100) + '%', fx: '開啟相位方向過取樣', d: 'FOV 比身體小，FOV 外的組織相位多轉一圈，被當成另一側的位置。', r: '加大 FOV、相位方向過取樣、對調相位與頻率方向、放飽和帶、表面線圈。', dir: '主要在相位方向；3D 掃描在選層方向也會有' },
  motion: { n: '移動鬼影（ghosting）', l: '移動幅度', a: 0, b: 8, s: .5, v: 3, d1: 1, u: '格', fx: '閉氣或呼吸觸發', d: '每條相位編碼線在不同時間收集。週期性移動讓各線相位不一致，影像出現等距鬼影。', r: '閉氣、呼吸或心電觸發、navigator echo、PROPELLER／BLADE、放射狀取樣、飽和前腹壁脂肪或血流、增加平均次數。', dir: '相位方向（不論實際往哪動）' },
  gibbs: { n: '截斷（Gibbs）', l: '相位編碼數', a: 24, b: 256, s: 4, v: 56, u: '條', fx: '收集完整 256 條', d: 'k 空間外圍沒收集，用有限的波無法拼出銳利邊緣，邊緣旁出現平行的亮暗紋。', r: '提高矩陣（主要是相位方向）、縮小像素、使用濾波（會略糊）。脊髓中央的假性空洞是典型例子。', dir: '兩個方向都有，解析度低的相位方向較明顯' },
  chem: { n: '化學位移（第一型）', l: '接收頻寬', a: 40, b: 600, s: 10, v: 60, u: 'Hz/像素', fx: '脂肪抑制成功（不位移）', d: '脂肪頻率比水低約 3.4 ppm，系統用頻率判斷位置，因此把脂肪放錯位置，水脂交界一側出現黑邊、另一側亮邊。', r: '提高接收頻寬、脂肪抑制、對調頻率方向。磁場愈高位移愈大。EPI 則發生在相位方向。', dir: '頻率方向（EPI 為相位方向）' },
  metal: { n: '金屬／磁化率', l: '金屬影響強度', a: 0, b: 4, s: .1, v: 1.8, d1: 1, fx: '改用 spin echo＋高頻寬', d: '金屬讓局部磁場扭曲：位置算錯造成變形與堆疊亮邊，像素內散相造成訊號空洞。', r: '用 TSE 取代 GRE／EPI、提高頻寬、縮短 TE、縮小像素、改用 1.5T、VAT／SEMAC／MAVRIC；fat suppression 改用 STIR 或 Dixon。', dir: '頻率方向變形；GRE 另有訊號空洞' },
  zipper: { n: '拉鍊（zipper）', l: '雜訊強度', a: 0, b: 1.5, s: .05, v: .7, d1: 2, fx: '關好掃描室的門', d: '外來無線電波漏進掃描室，固定頻率被放在固定的頻率位置，形成一條線。', r: '關緊掃描室門、移除室內電子設備、檢查屏蔽。', dir: '沿相位方向延伸的一條亮暗點線' },
  spike: { n: '尖峰雜訊（herringbone）', l: '尖峰強度', a: 0, b: .6, s: .02, v: .22, d1: 2, fx: '移除異常的 k 空間點', d: 'k 空間某一點突然過大（如靜電放電），等於整張影像多加一組條紋。', r: '重新掃描；持續出現時通知工程師檢查線圈接頭、室內濕度與硬體。', dir: '整張影像，方向由尖峰位置決定' }
};
LAB.artifact = (S, C, st) => {
  st.k ??= 'wrap'; st.v ??= {}; st.fix ??= false; st.g ??= 0; st.pt ??= 0;
  const row = sub(S, 'two eq'), im = imgcv(row, '含假影的腹部模擬影像', ''), note = sub(row, 'note'); let quiz = 0, right = 0;
  const draw = () => { const A = ART[st.k]; st.x = st.v[st.k] ?? A.v; const o = PH.artifact(st.k, st.x, st.fix); im.put(o, 0, st.k == 'wrap' ? .75 : .62); im.cap(quiz ? '這是哪一種假影？' : `${st.fix ? '改善後：' : ''}${A.n}`); if (!quiz) note.innerHTML = `<h3>${A.n}</h3><p>${A.d}</p><p><b>方向</b>　${A.dir}</p><p><b>怎麼改善</b>　${A.r}</p><p class="ax">畫面設定：左右＝頻率方向，上下＝相位方向。</p>`; };
  const ask = () => { quiz = 1; let k; const ks = Object.keys(ART); do k = ks[Math.random() * ks.length | 0]; while (k == st.k); st.k = k; st.fix = false; delete st.v[k]; build(); draw(); note.innerHTML = `<h3>猜猜看</h3><p>選出左邊影像的假影。</p><div class="opts">${ks.map(q => `<button type="button" data-q="${q}">${ART[q].n}</button>`).join('')}</div>`; };
  note.onclick = e => { const b = e.target.closest('[data-q]'); if (e.target.dataset.a == 'again') return ask(); if (!b) return; const ok = b.dataset.q == st.k; quiz = 0; build(); draw(); st.g++; st.pt += ok; note.insertAdjacentHTML('afterbegin', `<p class="${ok ? 'good' : 'bad'}">${ok ? '✓ 答對了' : '✗ 你選的是' + ART[b.dataset.q].n}（累計 ${st.pt}／${st.g}）</p>`); note.insertAdjacentHTML('beforeend', '<button type="button" class="act alt" data-a="again">再猜一題</button>'); saveLab(); };
  const build = () => { const A = ART[st.k]; st.x = st.v[st.k] ?? A.v; controls(C, st, [...(quiz ? [] : [{ k: 'k', type: 'seg', n: '假影種類', o: Object.entries(ART).map(([k, v]) => [k, v.n.split('（')[0]]) }, { k: 'x', n: A.l, a: A.a, b: A.b, s: A.s, d: A.d1, u: A.u, f: A.f }, { k: 'fix', type: 'tog', n: A.fx }]), { k: 'ask', type: 'btn', alt: 1, n: quiz ? '換一張' : '考考我：猜假影', go: ask }], k => { if (k == 'x') { st.v[st.k] = st.x; } if (k == 'k') { st.fix = false; build(); } if (k != 'ask') draw(); }); };
  build(); draw();
};

/* ================= 12 參數取捨 ================= */
LAB.tradeoff = (S, C, st) => {
  Object.entries({ fov: 240, nx: 256, ny: 256, th: 5, nex: 1, bw: 130, TR: 4000, etl: 12, R: 1, b0: 1.5 }).forEach(([k, v]) => st[k] ??= v);
  const im = imgcv(S, '依解析度與訊雜比模擬的影像', ''), F = sub(S, 'facts'), L = PH.brain('tumor'), base = PH.render(L, i => PH.signal(i, { seq: 'SE', TR: 4000, TE: 100, b0: 1.5 })); im.f.classList.add('big');
  const calc = s => { const g = 1 + .1 * (s.R - 1) ** 1.6, vox = (s.fov / s.nx) * (s.fov / s.ny) * s.th; return { vox, snr: vox * Math.sqrt(s.ny * s.nex / s.R / s.bw) * s.b0 / g, t: s.TR * s.ny * s.nex / s.etl / s.R / 1000 }; }, B = calc({ fov: 240, nx: 256, ny: 256, th: 5, nex: 1, bw: 130, TR: 4000, etl: 12, R: 1, b0: 1.5 });
  const draw = () => {
    const r = calc(st), q = r.snr / B.snr, R = PH.rng(9), o = new Float32Array(N * N), mm = 240 / N, sd = .035 / q, cell = new Float32Array(st.nx * st.ny), px = st.fov / st.nx, py = st.fov / st.ny;
    for (let j = 0; j < st.ny; j++) for (let i = 0; i < st.nx; i++) { let s = 0; const kx = Math.max(1, Math.min(5, Math.round(px / mm * 1.5))), ky = Math.max(1, Math.min(5, Math.round(py / mm * 1.5))); for (let a = 0; a < ky; a++) for (let b = 0; b < kx; b++) { const X = Math.floor(((i + (b + .5) / kx) * px - st.fov / 2) / mm + 128), Y = Math.floor(((j + (a + .5) / ky) * py - st.fov / 2) / mm + 128); if (X >= 0 && Y >= 0 && X < N && Y < N) s += base[Y * N + X]; } s /= kx * ky; const n = () => Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(6.283 * R()) * sd; cell[j * st.nx + i] = Math.hypot(s + n(), n()); }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) o[y * N + x] = cell[Math.floor(y / N * st.ny) * st.nx + Math.floor(x / N * st.nx)]; im.put(o, 0, .75);
    const T = Math.round(r.t), m = Math.floor(T / 60), s = T % 60; im.cap(`訊雜比 ${f0(q * 100)}%　${m} 分 ${s} 秒　${f0(px, 2)}×${f0(py, 2)} mm`); facts(F, [['相對訊雜比（預設＝100%）', `<span class="${q < .5 ? 'bad' : ''}">${f0(q * 100)}%</span>`], ['掃描時間', m ? `${m} 分 ${s} 秒` : s + ' 秒'], ['體素體積', f0(r.vox, 2) + ' mm³']]);
  };
  const mt = [128, 192, 256, 384, 512].map(v => [v, v]); const D = { fov: 240, nx: 256, ny: 256, th: 5, nex: 1, bw: 130, TR: 4000, etl: 12, R: 1, b0: 1.5 };
  const sync = controls(C, st, [{ k: 'fov', n: 'FOV', a: 200, b: 400, s: 10, u: 'mm' }, { k: 'nx', type: 'seg', n: '頻率矩陣', num: 1, o: mt }, { k: 'ny', type: 'seg', n: '相位矩陣', num: 1, o: mt }, { k: 'th', n: '切片厚度', a: 1, b: 10, s: .5, d: 1, u: 'mm' }, { k: 'nex', n: '平均次數（NEX）', a: 1, b: 8, s: 1, u: '次' }, { k: 'bw', n: '接收頻寬', a: 40, b: 800, s: 10, u: 'Hz/像素' }, { k: 'TR', n: 'TR', a: 400, b: 8000, s: 100, u: 'ms' }, { k: 'etl', n: 'Echo train length（ETL）', a: 1, b: 32, s: 1 }, { k: 'R', n: '平行造影加速 R', a: 1, b: 4, s: 1 }, { k: 'b0', type: 'seg', n: '磁場', num: 1, o: [[.55, '0.55T'], [1.5, '1.5T'], [3, '3T']] }, { k: 'rst', type: 'btn', alt: 1, n: '回到預設值', go: () => Object.assign(st, D) }], () => draw()); draw();
};

/* ================= 13 安全 ================= */
const SC = [
  ['推床要把病人送進掃描室，氧氣瓶是一般鋼瓶。', 0, '不可進入', ['不可進入', '固定好就可以', '掃描停止時可以'], '主磁場永遠開著，沒在掃描也一樣。鐵磁性鋼瓶會被吸入磁孔。只能用標示 MR Safe 或符合條件的 MR Conditional 設備。'],
  ['病人有心律調節器，自述「醫師說可以做 MRI」。', 0, '查型號與條件', ['查型號與條件', '直接掃描', '一律不能做'], '要確認 pulse generator 與導線的型號、是否為 MR Conditional 組合、可用的磁場與 SAR 條件，並依院內流程設定與監測。'],
  ['病人躺好時雙手交握放在肚子上。', 0, '分開並加墊', ['分開並加墊', '沒有關係', '改成雙腿交叉'], '皮膚接觸皮膚會形成導電迴路，RF 感應電流可能造成燒傷。手腳分開並用墊子隔開，也要避免直接碰到磁孔壁。'],
  ['病人在磁體旁心跳停止。', 0, '移出掃描室再急救', ['移出掃描室再急救', '先失超再急救', '把急救車推進來'], '立刻開始基本急救並移到掃描室外的安全區；失超需要時間，還有氦氣外洩風險。急救車與電擊器不可推進去。'],
  ['掃描中病人說手臂上的貼片很燙。', 0, '立刻停止並查看', ['立刻停止並查看', '請他忍耐', '只降低音量'], '部分藥物貼片與電極含金屬，可能發熱。立刻停止掃描、移除並檢查皮膚。']
];
LAB.safety = (S, C, st) => {
  Object.entries({ b0: 3, FA: 150, n: 12, TR: 4000, i: 0, ans: {} }).forEach(([k, v]) => st[k] ??= v);
  const F = sub(S, 'facts'), sc = sub(S, 'note'), zone = sub(S, 'zones'); zone.innerHTML = [['Zone I', '一般大眾可自由進出的區域'], ['Zone II', '報到、更衣、篩檢；由人員看顧'], ['Zone III', '控制室周圍；限制進入，只有通過篩檢的人員與病人'], ['Zone IV', '掃描室；必須由 MR 人員直接監督']].map((z, i) => `<div style="--z:${i + 1}"><b>${z[0]}</b><span>${z[1]}</span></div>`).join('');
  const q = s => s.b0 ** 2 * s.FA ** 2 * s.n / s.TR, B = q({ b0: 1.5, FA: 180, n: 12, TR: 4000 });
  const draw = () => { const r = q(st) / B; facts(F, [['相對 RF 吸收（1.5T、180°、12 個 pulse、TR 4000＝100%）', `<span class="${r > 2 ? 'bad' : ''}">${f0(r * 100)}%</span>`], ['磁場的影響', '×' + f0((st.b0 / 1.5) ** 2, 1)], ['翻轉角的影響', '×' + f0((st.FA / 180) ** 2, 2)]]); };
  const show = () => { const s = SC[st.i], a = st.ans[st.i]; const op = [...s[3]].sort((x, y) => (x.charCodeAt(0) * 7 + st.i * 13) % 11 - (y.charCodeAt(0) * 7 + st.i * 13) % 11); sc.innerHTML = `<h3>情境 ${st.i + 1}／${SC.length}</h3><p>${s[0]}</p><div class="opts">${op.map(o => `<button type="button" data-o="${o}" ${a ? 'disabled' : ''} class="${a ? (o == s[2] ? 'ok' : o == a ? 'no' : '') : ''}">${o}</button>`).join('')}</div>${a ? `<p class="${a == s[2] ? 'good' : 'bad'}">${a == s[2] ? '✓ 正確。' : '✗ 應選「' + s[2] + '」。'}</p><p>${s[4]}</p>` : ''}<div class="row"><button type="button" class="act alt" data-n="1">${st.i + 1 < SC.length ? '下一個情境' : '重新開始'}</button></div>`; };
  sc.onclick = e => { const o = e.target.dataset.o; if (o) st.ans[st.i] = o; if (e.target.dataset.n) { if (st.i + 1 < SC.length) st.i++; else { st.i = 0; st.ans = {}; } } if (o || e.target.dataset.n) { show(); saveLab(); } };
  controls(C, st, [{ k: 'b0', type: 'seg', n: '磁場', num: 1, o: [[.55, '0.55T'], [1.5, '1.5T'], [3, '3T'], [7, '7T']] }, { k: 'FA', n: 'Refocusing pulse 角度', a: 60, b: 180, s: 5, f: v => v + '°' }, { k: 'n', n: '每個 TR 的 RF pulse 數', a: 1, b: 40, s: 1, u: '個' }, { k: 'TR', n: 'TR', a: 500, b: 8000, s: 100, u: 'ms' }], draw); draw(); show();
};
/* 給進階章節（labs2.js）共用 */
window.LK = { $, css, f0, clamp, loop, still, controls, cv, imgcv, maxOf, arrow, txt, plot, line, facts, sub };
}
