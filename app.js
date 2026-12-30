{
const $ = (s, r = document) => r.querySelector(s), main = $('#main'), K = 'mri_v1';
let D = {}; try { D = JSON.parse(localStorage.getItem(K)) || {}; } catch (e) {}
D.lab ??= {}; D.seen ??= {}; D.quiz ??= {}; D.best ??= 0;
const save = window.saveLab = () => { try { localStorage.setItem(K, JSON.stringify(D)); } catch (e) {} };
const byId = id => CH.find(c => c.id == id), esc = s => s;
const nav = cur => { $('#list').innerHTML = PARTS.map((p, i) => `<section><h2>${p}</h2><ul>${CH.filter(c => c.g == i).map(c => `<li><a href="#${c.id}" ${c.id == cur ? 'aria-current="page"' : ''}>${c.t}${D.seen[c.id] == 2 ? '<i aria-label="小測驗答對">✓</i>' : ''}</a></li>`).join('')}</ul></section>`).join(''); };
/* 選項順序依題目固定打散，重新整理不會改變 */
const mix = (a, s) => { const R = PH.rng(s * 97 + 5), b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function ask(box, qi, ans, done) { const q = QZ[qi]; box.innerHTML = `<h3>${q[1]}</h3><div class="opts" style="margin-top:10px">${mix(q[2], qi).map(o => `<button type="button" ${ans ? 'disabled' : ''} class="${ans ? (o == q[2][0] ? 'ok' : o == ans ? 'no' : '') : ''}">${o}</button>`).join('')}</div><p role="status" style="margin-top:10px">${ans ? `<span class="${ans == q[2][0] ? 'good' : 'bad'}">${ans == q[2][0] ? '✓ 答對了。' : '✗ 正解是「' + q[2][0] + '」。'}</span>${q[3]}` : ''}</p>`; box.querySelectorAll('.opts button').forEach(b => b.onclick = () => { ask(box, qi, b.textContent, done); done(b.textContent); }); }

function home() {
  const n = CH.filter(c => D.seen[c.id] == 2).length, last = byId(D.last);
  main.innerHTML = `<section class="card head-home"><div class="head"><h1>拉動 TR 與 TE，看對比怎麼變</h1><p>每一章都有可以操作的模擬器。先玩，再讀說明，最後答一題。</p></div><div class="lab" style="margin-top:14px"><div class="stage"></div><div class="ctrl"></div></div></section>
  <div class="end"><a class="pri" href="#${last ? last.id : 'larmor'}">${last ? '繼續：' + last.t : '從第一章開始'}</a><span class="mu" style="align-self:center">已完成 ${n}／${CH.length} 章，測驗最佳 ${D.best}／${QZ.length}</span></div>
  <div class="map">${PARTS.map((p, i) => `<section class="card"><h2>${p}</h2>${CH.filter(c => c.g == i).map(c => `<a href="#${c.id}"><b>${c.t}${D.seen[c.id] == 2 ? ' ✓' : ''}</b><span>${c.a}</span></a>`).join('')}</section>`).join('')}</div>
  <section class="card"><h2>學會原理後，自己寫一個序列</h2><p style="margin:6px 0 10px">Pulseq 互動手冊教你用 MATLAB 或 Python 寫出可以上機的序列：GRE 實驗室、FID、自旋回波、上機檢查與重建。</p><a class="ghost" href="${PQ}">前往 Pulseq 互動手冊</a></section>
  <section class="card"><h2>資料來源</h2><p style="margin-top:6px">T1、T2 為文獻測量值。1.5T 脂肪、病灶、T2*、擴散係數與顯影劑效果為教學設定值；g 因子以簡化公式估計。</p><ul>${SRC.map(s => `<li><a href="${s[1]}">${s[0]}</a></li>`).join('')}</ul></section>`;
  const c = $('.ctrl'); LAB.contrast($('.stage'), c, D.lab.home ??= { pre: 'T1' }, true); c.insertAdjacentHTML('beforeend', '<a class="ghost" href="#contrast">完整版：GRE、顯影劑、五個任務</a>');
}
function chapter(c) {
  const i = CH.indexOf(c), p = CH[i - 1], n = CH[i + 1], qi = QZ.findIndex(q => q[0] == c.id); D.last = c.id; D.seen[c.id] ||= 1;
  main.innerHTML = `<div class="head"><small>第 ${i + 1} 章　${c.e}</small><h1>${c.t}</h1><p>${c.a}</p></div>
  <section class="card lab" aria-label="互動實驗"><div class="stage"></div><div class="ctrl"></div></section>
  <div class="share"><button type="button" class="ghost" id="copy">複製目前設定的連結</button><span role="status" id="cmsg"></span><input class="search" id="curl" readonly hidden aria-label="設定連結"></div>
  <div class="cols"><section class="card"><h2>重點說明</h2><dl>${c.n.map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl></section><div style="display:grid;gap:18px;align-content:start"><section class="card"><h2>動手試試</h2><ol>${c.try.map(t => `<li>${t}</li>`).join('')}</ol></section><section class="card"><h2>公式</h2><div class="fx">${c.f.map(f => `<div>${f}</div>`).join('')}</div></section><section class="card"><h2>${c.id == 'sequence' || c.id == 'safety' ? '注意' : '臨床連結'}</h2><p style="margin-top:6px">${c.c}</p></section>${PULSEQ[c.id] ? `<section class="card"><h2>動手寫序列</h2><p style="margin:6px 0 10px">${PULSEQ[c.id][0]}</p><a class="ghost" href="${PQ + PULSEQ[c.id][2]}">Pulseq：${PULSEQ[c.id][1]}</a></section>` : ''}</div></div>
  <section class="card"><h2>答一題</h2><div class="q" style="margin-top:8px"></div></section>
  <div class="end">${p ? `<a class="ghost" href="#${p.id}">上一章：${p.t}</a>` : '<span></span>'}${n ? `<a class="pri" href="#${n.id}">下一章：${n.t}</a>` : '<a class="pri" href="#quiz">開始測驗</a>'}</div>`;
  LAB[c.id]($('.stage'), $('.ctrl'), D.lab[c.id] ??= {}); if (link) { applyLink(link); link = null; } terms(); ask($('.q'), qi, null, a => { if (a == QZ[qi][2][0]) { D.seen[c.id] = 2; nav(c.id); } save(); });
}
function quiz() {
  const A = D.quiz, paint = () => { const n = Object.keys(A).length, ok = Object.entries(A).filter(([i, a]) => a == QZ[i][2][0]).length; $('.sc').innerHTML = `已答 ${n}／${QZ.length}，答對 ${ok} 題`; if (n == QZ.length) { D.best = Math.max(D.best, ok); const w = CH.filter(c => QZ.some((q, i) => q[0] == c.id && A[i] != q[2][0])); $('.res').innerHTML = w.length ? `<section class="card"><h2>建議複習</h2><div class="row">${w.map(c => `<a class="ghost" href="#${c.id}">${c.t}</a>`).join('')}</div></section>` : '<section class="card"><p class="good">全部答對！</p></section>'; } else $('.res').innerHTML = ''; save(); };
  main.innerHTML = `<div class="head"><h1>測驗</h1><p>${QZ.length} 題，作答後立即看解釋。</p></div><div class="end"><b class="sc" role="status" style="align-self:center"></b><button type="button" class="ghost" id="redo">重新作答</button></div><div style="display:grid;gap:14px">${QZ.map((q, i) => `<section class="card" data-q="${i}"><small class="mu">第 ${i + 1} 題　${byId(q[0]).t}</small><div></div></section>`).join('')}</div><div class="res"></div>`;
  main.querySelectorAll('[data-q]').forEach(s => { const i = +s.dataset.q; ask($('div', s), i, A[i], a => { A[i] = a; paint(); }); }); $('#redo').onclick = () => { D.quiz = {}; save(); quiz(); }; paint();
}
function glossary() {
  main.innerHTML = `<div class="head"><h1>名詞表</h1></div><input class="search" id="gs" type="search" placeholder="搜尋，例如 TE、脂肪、假影" aria-label="搜尋名詞"><section class="card"><dl class="gl"></dl></section>`;
  const f = () => { const k = $('#gs').value.trim().toLowerCase(), r = GL.filter(g => (g[0] + g[1]).toLowerCase().includes(k)); $('.gl').innerHTML = r.map(g => `<div><dt>${g[0]}</dt><dd>${g[1]}</dd></div>`).join('') || '<p>沒有符合的名詞。</p>'; }; $('#gs').oninput = f; f();
}
/* 名詞：每張卡片第一次出現時可點開解釋 */
const TI = {}; GL.forEach((g, i) => g[0].split('／').forEach(t => TI[t] = i)); Object.assign(TI, { 訊雜比: TI.SNR, 比吸收率: TI.SAR, 失超: TI.Quench, 共振頻率: undefined }); delete TI.共振頻率;
const TR = new RegExp('(?<![A-Za-z0-9])(' + Object.keys(TI).sort((a, b) => b.length - a.length).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![A-Za-z0-9*′])', 'g');
function terms() { main.querySelectorAll('.cols .card').forEach(card => { const used = new Set(); card.querySelectorAll('dd,li,p').forEach(el => { [...el.childNodes].filter(n => n.nodeType == 3).forEach(n => { const f = document.createDocumentFragment(); let at = 0; for (const m of n.data.matchAll(TR)) { const i = TI[m[0]]; if (used.has(i)) continue; used.add(i); f.append(n.data.slice(at, m.index)); const b = document.createElement('button'); b.type = 'button'; b.className = 'term'; b.dataset.g = i; b.textContent = m[0]; f.append(b); at = m.index + m[0].length; } if (at) { f.append(n.data.slice(at)); n.replaceWith(f); } }); }); }); }
const pop = $('#pop'); let from = null;
addEventListener('click', e => { const b = e.target.closest('.term'); if (!b) { if (!e.target.closest('#pop') || e.target.closest('a')) pop.hidden = true; return; } if (from == b && !pop.hidden) { pop.hidden = true; return; } from = b; const g = GL[b.dataset.g]; pop.innerHTML = `<b>${g[0]}</b><p>${g[1]}</p><a href="#glossary">看全部名詞</a>`; pop.hidden = false; const r = b.getBoundingClientRect(), w = Math.min(330, innerWidth - 32); pop.style.width = w + 'px'; pop.style.left = Math.max(16, Math.min(r.left, innerWidth - w - 16)) + scrollX + 'px'; const below = r.bottom + pop.offsetHeight + 12 < innerHeight; pop.style.top = scrollY + (below ? r.bottom + 6 : Math.max(4, r.top - pop.offsetHeight - 6)) + 'px'; });
addEventListener('keydown', e => { if (e.key == 'Escape' && !pop.hidden) { pop.hidden = true; from?.focus(); } });
/* 設定連結：只記畫面上控制元件的狀態；讀回時只接受存在的選項與範圍內的數值 */
const BASE = 'https://cxrfile39-cell.github.io/mri-board/';
function makeLink() { const q = new URLSearchParams(); $('.ctrl').querySelectorAll('[data-w]').forEach(w => { const k = w.dataset.w; if (w.hidden || k == 'pre' || k == 'pb' || k == 'run') return; const p = w.querySelector('.seg [aria-pressed=true]'), i = w.querySelector('input'); if (p) q.set(k, p.dataset.v); else if (i) q.set(k, i.type == 'checkbox' ? +i.checked : i.value); }); return BASE + '?' + q + location.hash; }
function applyLink(q) { const C = $('.ctrl'), ks = [...q.keys()].filter(k => /^[A-Za-z0-9]{1,8}$/.test(k)); for (const k of ks) [...C.querySelectorAll(`button[data-k="${k}"]`)].find(b => b.dataset.v == q.get(k))?.click(); for (const type of ['checkbox', 'range']) for (const k of ks) { const i = C.querySelector('#c-' + k), v = Number(q.get(k)); if (i?.type != type || !Number.isFinite(v)) continue; if (type == 'checkbox') { if (i.checked != !!v) i.click(); } else { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); } } }
addEventListener('click', async e => { if (e.target.id != 'copy') return; const u = makeLink(); try { await navigator.clipboard.writeText(u); $('#cmsg').textContent = '已複製，貼給別人就會看到同樣的設定。'; } catch (x) { $('#cmsg').textContent = '請長按下方網址複製。'; const i = $('#curl'); i.hidden = false; i.value = u; i.select(); } });
let link = location.search.length > 1 ? new URLSearchParams(location.search) : null; if (link) history.replaceState(null, '', location.pathname + location.hash);
let first = true;
function route() { stopLab(); pop.hidden = true; const id = location.hash.slice(1), c = byId(id); nav(c ? id : ''); c ? chapter(c) : id == 'quiz' ? quiz() : id == 'glossary' ? glossary() : home(); save(); document.title = (c ? c.t + '｜' : '') + 'MRI 原理互動教室'; if (!first) { if (innerWidth < 1000) fold(true, 1); scrollTo(0, 0); main.focus({ preventScroll: true }); } first = false; }
/* 手機：第一次進站展開章節；選了章節後收合，讓模擬器直接出現 */
const fb = $('#fold'), fold = (shut, auto) => { fb.setAttribute('aria-expanded', !shut); if (!auto) { D.shut = shut; save(); } };
fb.onclick = () => fold(fb.getAttribute('aria-expanded') == 'true'); fold(innerWidth < 1000 ? D.shut ?? !!location.hash.slice(1) : !!D.shut, 1);
const db = $('#dark'), dark = on => { document.body.classList.toggle('dk', on); db.setAttribute('aria-pressed', on); db.textContent = on ? '淺色' : '深色'; };
dark(!!D.dark); db.onclick = () => { D.dark = !D.dark; dark(D.dark); save(); route(); };
addEventListener('hashchange', route); route();
/* 瀏覽人次；讀不到就不顯示 */
if (location.hostname.endsWith('github.io')) { const get = () => fetch('https://cxrfile2.goatcounter.com/counter/' + encodeURIComponent('/mri-board/') + '.json').then(r => r.ok ? r.json() : Promise.reject()).then(d => { $('#viewn').textContent = d.count; $('#views').hidden = false; }); get().catch(() => setTimeout(() => get().catch(() => {}), 12000)); }
if ('serviceWorker' in navigator && location.hostname.endsWith('github.io')) navigator.serviceWorker.register('sw.js').catch(() => {});
}
