/* 全站搜尋：章節內文、名詞表、序列對照、測驗、中英對照、文獻。索引在第一次搜尋時由現有資料產生，不另外維護；全部在裝置上執行 */
window.findPage = (() => {
const strip = t => (t || '').replace(/\s?\^[a-z,]+\^/g, '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim();
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const G = ['名詞', '序列對照', '章節內文', '測驗', '中英對照', '文獻'], EXTRA = { 抑脂: ['fat suppression', 'fat-suppressed', '脂肪抑制'], 顯影劑: ['contrast agent', 'gadolinium'] };
let IX = null, SY = null, app, hop = null, hits = [], open = {};
/* 一筆：g 群組、t 標題、s 小標、x 內文、h 連結、j 到達後要標亮的元素 [選擇器, 第幾個] */
function build() {
  IX = []; const add = (g, t, s, x, h, j, k = '') => IX.push({ g, t, s, x: strip(x), h, j, k });
  GL.forEach((g, n) => add(0, g[0], GEN[g[0]], `${g[1]} ${g[3]}`, '#glossary-' + n, null, strip(g[2])));
  VEN.forEach(([c, rows], i) => rows.forEach(r => add(1, r[0], '', `${r[1]}。${r[2]}`, '#vendors', ['ven', i, r[0]], `${r.slice(4).filter(Boolean).join('、')}${VALT[r[0]] ? '、' + VALT[r[0]] : ''} ${c}`)));
  CH.forEach((c, n) => { const L = LES[c.id], h = '#' + c.id, t = `第 ${n + 1} 章　${c.t}`, a = (s, x, sel, i) => add(2, t, s, x, h, [sel, i], c.t + ' ' + c.e);
    a('本章簡介', c.a, '.head p', 0); L.o.concat(c.try).forEach((x, i) => a(i < L.o.length ? '學習目標' : '動手試試', x, '.trio li', i)); c.f.forEach((x, i) => a('公式', x, '.fx>div', i));
    L.s.forEach(([s, bs], q) => { let i = 0; const e = x => a(s, x, `#s${q} :is(p,li,tbody tr)`, i++); bs.forEach(b => typeof b == 'string' ? e(b) : b.l ? b.l.forEach(e) : b.r.forEach(r => e(r.map((x, m) => m && b.t[m] ? `${strip(b.t[m])}：${strip(x)}` : strip(x)).join('；')))); });
    L.p.forEach((x, i) => a('考前重點', x, '.pearl li', i)); });
  QZ.forEach((q, i) => add(3, `第 ${i + 1} 題`, CH.find(c => c.id == q[0]).t, q[1], '#quiz', [`[data-q="${i}"]`, 0], q[2].join(' ')));
  const seen = new Set(); [...Object.values(ENG), FULL].forEach(o => Object.entries(o).forEach(([z, e]) => { if (!e || seen.has(z)) return; seen.add(z); add(4, z, e, '', ''); }));
  Object.entries(REFS).forEach(([k, r]) => add(5, strip(r[1]), `${strip(r[0])}. ${r[2]}${r[3] ? ' ' + r[3] : ''}`, '', r[5]));
  /* 同義字：中文術語、英文、縮寫互查 */
  SY = new Map(); const link = (a, b) => { a = a.toLowerCase(); b = b.toLowerCase(); if (a == b) return; (SY.get(a) || SY.set(a, new Set()).get(a)).add(b); (SY.get(b) || SY.set(b, new Set()).get(b)).add(a); };
  [...Object.values(ENG), FULL].forEach(o => Object.entries(o).forEach(([z, e]) => e && link(z, e))); Object.entries(GEN).forEach(([z, e]) => e && z.split('／').forEach(x => link(x, e))); Object.entries(EXTRA).forEach(([z, e]) => e.forEach(x => link(z, x)));
}
/* 短英文（TI、SE、T1）要整個字相同；中英之間有沒有空格都算 */
const rx = w => { const r = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s*').replace(/([\u4e00-\u9fff])(?=[^\u4e00-\u9fff\\])|([a-z0-9])(?=[\u4e00-\u9fff])/gi, '$&\\s?'); return /^[a-z0-9*]{1,3}$/i.test(w) ? `(?<![a-z0-9])${r}(?![a-z0-9*])` : /^[a-z]/i.test(w) ? `(?<![a-z])${r}` : r; };
function search(q) {
  if (!IX) build(); const all = q.toLowerCase().trim().replace(/\s+/g, ' '), words = SY.has(all) || !/\s/.test(all) ? [all] : all.split(' '), also = new Set();
  const T = words.map(w => { const s = [w, ...(SY.get(w) || [])]; s.slice(1).forEach(x => also.add(x)); return new RegExp(s.sort((a, b) => b.length - a.length).map(rx).join('|'), 'i'); });
  const out = G.map(() => []); IX.forEach((e, n) => { const head = `${e.t} ${e.s}`, rest = `${e.x} ${e.k}`; if (!T.every(r => r.test(head) || r.test(rest))) return; const h = e.g == 2 ? T.every(r => r.test(e.s)) : T.every(r => r.test(head)), x = T.every(r => r.test(e.x)); if (e.g == 2 && !x && !T.every(r => r.test(`${e.s} ${e.x}`)) && e.s != '本章簡介') return; const same = e.t.toLowerCase().split('／').includes(all) || (e.s || '').toLowerCase() == all; out[e.g].push([same ? 0 : h ? 1 : x ? 2 : 3, n]); });
  out.forEach(a => a.sort((p, r) => p[0] - r[0] || p[1] - r[1])); return { out: out.map(a => a.map(x => IX[x[1]])), T, also: [...also] };
}
const hl = (t, T) => { const r = new RegExp(T.map(x => x.source).join('|'), 'gi'); let o = '', at = 0; for (const m of t.matchAll(r)) { if (!m[0]) continue; o += esc(t.slice(at, m.index)) + '<mark>' + esc(m[0]) + '</mark>'; at = m.index + m[0].length; } return o + esc(t.slice(at)); };
const cut = (t, T) => { const i = Math.min(...T.map(r => { const m = t.match(r); return m ? m.index : 1e9; })), a = i > 1e8 || i < 34 ? 0 : i - 26; let s = t.slice(a, a + 92); if (a) s = s.replace(/^[A-Za-z0-9-]+/, ''); if (a + 92 < t.length) s = s.replace(/[A-Za-z0-9-]+$/, '') + '…'; return hl((a ? '…' : '') + s, T); };
function item(e, T) { const n = hits.push(e) - 1, key = e.k && !T.every(r => r.test(`${e.t} ${e.s} ${e.x}`)) && e.g < 2 ? e.k : e.x;
  if (e.g == 4) return `<li class="zr">${hl(e.t, T)}<span>${/[\u4e00-\u9fff]/.test(e.t) ? '（' + hl(e.s, T) + '）' : hl(e.s, T)}</span></li>`;
  const t = e.g == 2 ? e.s : e.t, s = e.g == 2 ? e.t : e.s ? e.g == 0 && /[\u4e00-\u9fff]/.test(e.t) ? `（${e.s}）` : e.s : '';
  return `<li class="fr"><a href="${e.h}" data-h="${n}"${e.g == 5 ? ' target="_blank" rel="noopener"' : ''}>${hl(t, T)}</a>${s ? `<small>${e.g == 2 ? esc(s) : hl(s, T)}</small>` : ''}${key ? `<p>${cut(key, T)}</p>` : ''}</li>`; }
function render(q) {
  const { main, english } = app, box = main.querySelector('.fo'); hits = []; if (!box) return;
  if (!q.trim()) { box.innerHTML = '<section class="card"><p>在上方輸入關鍵字，中文或英文都可以。多個關鍵字用空格分開，會找同時符合的內容。</p><div class="cs">' + ['GRAPPA', '微出血', 'TI', '金屬 假影', 'VIBE', '脂肪抑制'].map(x => `<button type="button" class="chp" data-q="${x}">${x}</button>`).join('') + '</div></section>'; return; }
  const { out, T, also } = search(q), n = out.reduce((s, a) => s + a.length, 0);
  box.innerHTML = `<div class="sst"><p role="status">${n ? `搜尋完成：「${esc(q.trim())}」共 ${n} 筆` : `搜尋完成：找不到「${esc(q.trim())}」`}</p><button type="button" class="ghost" data-q="">清除</button></div>${also.length ? `<p class="mu al">也一起找：${also.slice(0, 5).map(esc).join('、')}</p>` : ''}${n ? '' : '<section class="card"><p>換個說法、少打幾個字，或試試英文縮寫。</p></section>'}`
    + out.map((a, g) => { if (!a.length) return ''; const m = open[g] ? a.length : g == 4 ? 8 : 5; return `<section class="card" data-g="${g}"><h2>${G[g]}<small>${a.length} 筆</small></h2><ul class="fl${g == 4 ? ' zh' : ''}">${a.slice(0, m).map(e => item(e, T)).join('')}</ul>${a.length > m ? `<button type="button" class="ghost" data-more="${g}">顯示其餘 ${a.length - m} 筆</button>` : ''}</section>`; }).join('') + (n ? `<p class="send">已到最後，共 ${n} 筆</p>` : '');
  box.querySelectorAll('[data-g="0"] ul,[data-g="1"] ul,[data-g="2"] ul,[data-g="3"] ul').forEach(u => { const used = new Set(); u.querySelectorAll('p').forEach(p => english(p, used)); });
}
/* 到達後捲到那一段並標亮 */
function land() { const j = hop; hop = null; if (!j) return; const m = app.main; let e; if (j[0] == 'ven') e = [...m.querySelectorAll('.vr')].find(r => r.querySelector('h3').textContent.startsWith(j[2])); else e = m.querySelectorAll(j[0])[j[1]]; if (!e) return; e.classList.add('hit'); e.scrollIntoView({ block: 'center' }); }
const page = a => { app = a; app.main.innerHTML = '<div class="head"><h1>搜尋全站</h1></div><div class="fo"></div>'; render(a.q); };
return Object.assign(page, { search, land, render, more: (g, q) => { open[g] = 1; render(q); }, reset: () => { open = {}; }, pick: n => { const e = hits[n]; hop = e.j; return e; } });
})();
