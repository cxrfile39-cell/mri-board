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
  <section class="card"><h2>資料來源</h2><p style="margin-top:6px">T1、T2 為文獻測量值。1.5T 脂肪、病灶、T2*、擴散係數與顯影劑效果為教學設定值；g 因子以簡化公式估計。</p><ul>${SRC.map(s => `<li><a href="${s[1]}">${s[0]}</a></li>`).join('')}</ul></section>`;
  const c = $('.ctrl'); LAB.contrast($('.stage'), c, D.lab.home ??= { pre: 'T1' }, true); c.insertAdjacentHTML('beforeend', '<a class="ghost" href="#contrast">完整版：GRE、顯影劑、五個任務</a>');
}
function chapter(c) {
  const i = CH.indexOf(c), p = CH[i - 1], n = CH[i + 1], qi = QZ.findIndex(q => q[0] == c.id); D.last = c.id; D.seen[c.id] ||= 1;
  main.innerHTML = `<div class="head"><small>第 ${i + 1} 章　${c.e}</small><h1>${c.t}</h1><p>${c.a}</p></div>
  <section class="card lab" aria-label="互動實驗"><div class="stage"></div><div class="ctrl"></div></section>
  <div class="cols"><section class="card"><h2>重點說明</h2><dl>${c.n.map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl></section><div style="display:grid;gap:18px;align-content:start"><section class="card"><h2>動手試試</h2><ol>${c.try.map(t => `<li>${t}</li>`).join('')}</ol></section><section class="card"><h2>公式</h2><div class="fx">${c.f.map(f => `<div>${f}</div>`).join('')}</div></section><section class="card"><h2>${c.id == 'sequence' || c.id == 'safety' ? '注意' : '臨床連結'}</h2><p style="margin-top:6px">${c.c}</p></section></div></div>
  <section class="card"><h2>答一題</h2><div class="q" style="margin-top:8px"></div></section>
  <div class="end">${p ? `<a class="ghost" href="#${p.id}">上一章：${p.t}</a>` : '<span></span>'}${n ? `<a class="pri" href="#${n.id}">下一章：${n.t}</a>` : '<a class="pri" href="#quiz">開始測驗</a>'}</div>`;
  LAB[c.id]($('.stage'), $('.ctrl'), D.lab[c.id] ??= {}); ask($('.q'), qi, null, a => { if (a == QZ[qi][2][0]) { D.seen[c.id] = 2; nav(c.id); } save(); });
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
let first = true;
function route() { stopLab(); const id = location.hash.slice(1), c = byId(id); nav(c ? id : ''); c ? chapter(c) : id == 'quiz' ? quiz() : id == 'glossary' ? glossary() : home(); save(); document.title = (c ? c.t + '｜' : '') + 'MRI 原理互動教室'; if (!first) { if (innerWidth < 1000) fold(true, 1); scrollTo(0, 0); main.focus({ preventScroll: true }); } first = false; }
/* 手機：第一次進站展開章節；選了章節後收合，讓模擬器直接出現 */
const fb = $('#fold'), fold = (shut, auto) => { fb.setAttribute('aria-expanded', !shut); if (!auto) { D.shut = shut; save(); } };
fb.onclick = () => fold(fb.getAttribute('aria-expanded') == 'true'); fold(innerWidth < 1000 ? D.shut ?? !!location.hash.slice(1) : !!D.shut, 1);
const db = $('#dark'), dark = on => { document.body.classList.toggle('dk', on); db.setAttribute('aria-pressed', on); db.textContent = on ? '淺色' : '深色'; };
dark(!!D.dark); db.onclick = () => { D.dark = !D.dark; dark(D.dark); save(); route(); };
addEventListener('hashchange', route); route();
if ('serviceWorker' in navigator && location.hostname.endsWith('github.io')) navigator.serviceWorker.register('sw.js').catch(() => {});
}
