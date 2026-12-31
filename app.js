{
const $ = (s, r = document) => r.querySelector(s), main = $('#main'), K = 'mri_v1';
let D = {}; try { D = JSON.parse(localStorage.getItem(K)) || {}; } catch (e) {}
D.lab ??= {}; D.seen ??= {}; D.quiz ??= {}; D.best ??= 0;
const save = window.saveLab = () => { try { localStorage.setItem(K, JSON.stringify(D)); } catch (e) {} };
const byId = id => CH.find(c => c.id == id), esc = s => s;
/* 章節選單：手機用分段切換一次看一部分；電腦版各部分全列 */
let part = 0;
const nav = cur => { const k = CH.findIndex(c => c.id == cur); if (k >= 0) part = CH[k].g; $('#cur').textContent = k >= 0 ? `第 ${k + 1} 章　${CH[k].t}` : '選擇章節';
  $('#list').innerHTML = `<div class="tabs" role="group" aria-label="部分">${PARTS.map((p, i) => `<button type="button" data-p="${i}" aria-pressed="${i == part}" aria-label="${p}">${['訊號來源', '影像形成', '序列應用', '進階檢查', '品質安全'][i]}</button>`).join('')}</div>` + PARTS.map((p, i) => `<section ${i == part ? 'class="on"' : ''}><h2>${p}</h2><ol>${CH.map((c, n) => c.g != i ? '' : `<li><a href="#${c.id}" ${c.id == cur ? 'aria-current="page"' : ''}><b>${n + 1}</b><span>${c.t}<small>${c.e}</small></span>${D.seen[c.id] == 2 ? '<i aria-label="已完成">✓</i>' : ''}</a></li>`).join('')}</ol></section>`).join(''); };
$('#list').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; part = +b.dataset.p; $('#list').querySelectorAll('[data-p]').forEach(x => x.setAttribute('aria-pressed', x == b)); $('#list').querySelectorAll('section').forEach((s, i) => s.classList.toggle('on', i == part)); });
/* 正文與引用：編號依出現順序 */
let RL = []; const num = k => { let i = RL.indexOf(k); if (i < 0) i = RL.push(k) - 1; return i + 1; };
const cite = t => t.replace(/([^\s>^]{1,2})?\s?\^([a-z,]+)\^/g, (m, pre, ks) => `<span class="nb">${pre || ''}<sup>${ks.split(',').map(k => `<button type="button" class="ref" data-r="${k}" aria-label="文獻 ${num(k)}">${num(k)}</button>`).join('')}</sup></span>`);
const block = b => typeof b == 'string' ? `<p>${cite(b)}</p>` : b.l ? `<ul>${b.l.map(x => `<li>${cite(x)}</li>`).join('')}</ul>` : `<div class="tb"><table><thead><tr>${b.t.map(x => `<th>${cite(x)}</th>`).join('')}</tr></thead><tbody>${b.r.map(r => `<tr>${r.map((x, i) => `<td data-l="${b.t[i].replace(/\s?\^.*?\^/g, '')}"><div>${cite(x)}</div></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const refItem = k => { const r = REFS[k]; return `${r[0]}. <a href="${r[5]}">${r[1]}</a>. ${r[2]} ${r[3]}${r[4] ? ';' + r[4] : ''}. <span class="mu">（讀到${r[6]}）</span>`; };
/* 選項順序依題目固定打散，重新整理不會改變 */
const mix = (a, s) => { const R = PH.rng(s * 97 + 5), b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function ask(box, qi, ans, done) { const q = QZ[qi]; const op = mix(q[2], qi); box.innerHTML = `<h3>${q[1]}</h3><div class="opts" style="margin-top:10px">${op.map((o, i) => `<button type="button" data-i="${i}" ${ans ? 'disabled' : ''} class="${ans ? (o == q[2][0] ? 'ok' : o == ans ? 'no' : '') : ''}">${o}</button>`).join('')}</div><p role="status" style="margin-top:10px">${ans ? `<span class="${ans == q[2][0] ? 'good' : 'bad'}">${ans == q[2][0] ? '✓ 答對了。' : '✗ 正解是「' + q[2][0] + '」。'}</span>${q[3].replace(/\s?\^([a-z,]+)\^/g, (m, k) => `<sup>${k.split(',').map(x => `<button type="button" class="ref" data-r="${x}">文獻</button>`).join('')}</sup>`)}` : ''}</p>`; box.querySelectorAll('.opts button').forEach(b => b.onclick = () => { const o = op[b.dataset.i]; ask(box, qi, o, done); done(o); }); english($('h3', box)); box.querySelectorAll('.opts button').forEach(b => english(b)); english($('p[role=status]', box)); }

function home() { main.className = 'home';
  const n = CH.filter(c => D.seen[c.id] == 2).length, last = byId(D.last);
  main.innerHTML = `<section class="card head-home"><div class="head"><h1>拉動 TR 與 TE，看對比怎麼變</h1><p>給放射科住院醫師的 MRI 原理。每章先操作模擬器，再讀判讀重點、協定參數與陷阱，最後做一個案例。</p></div><div class="lab" style="margin-top:14px"><div class="stage"></div><div class="ctrl"></div></div></section>
  <div class="end"><a class="pri" href="#${last ? last.id : 'larmor'}">${last ? '繼續：' + last.t : '從第一章開始'}</a><span class="mu" style="align-self:center">已完成 ${n}／${CH.length} 章，測驗最佳 ${D.best}／${QZ.length}</span></div>
  <div class="map" aria-label="章節總覽">${PARTS.map((p, i) => `<section class="card"><h2>${p}</h2>${CH.filter(c => c.g == i).map(c => `<a href="#${c.id}"><b>${CH.indexOf(c) + 1}. ${c.t}${D.seen[c.id] == 2 ? ' ✓' : ''}</b><span>${LES[c.id].o[0]}</span></a>`).join('')}</section>`).join('')}</div>
  <section class="card"><h2>學會原理後，自己寫一個序列</h2><p style="margin:6px 0 10px">Pulseq 互動手冊教你用 MATLAB 或 Python 寫出可以上機的序列：GRE 實驗室、FID、自旋回波、上機檢查與重建。</p><a class="ghost" href="${PQ}">前往 Pulseq 互動手冊</a></section>
  <section class="card"><h2>模擬器的數值來源</h2><p style="margin-top:6px">腦灰白質 T1：Wright 2008；其他組織 T1、T2：<a href="https://doi.org/10.1002/mrm.20605">Stanisz 2005</a>；腦脊髓液 T1：Rooney 2007；3T 脂肪：<a href="https://doi.org/10.1148/radiol.2303021331">de Bazelaire 2004</a>。1.5T 脂肪、病灶、T2*、擴散係數與顯影劑效果為教學設定值；「訊雜比」章的 g 因子以簡化公式估計；進階檢查各章的血流、灌流、頻譜濃度與心肌 T1 為教學模型。各章內文另有編號引用。</p></section>`;
  const c = $('.ctrl'); LAB.contrast($('.stage'), c, D.lab.home ??= { pre: 'T1' }, true); c.insertAdjacentHTML('beforeend', '<a class="ghost" href="#contrast">完整版：GRE、顯影劑、五個任務</a>');
}
function chapter(c) {
  const i = CH.indexOf(c), p = CH[i - 1], n = CH[i + 1], qi = QZ.map(q => q[0]).lastIndexOf(c.id), L = LES[c.id]; RL = []; D.last = c.id; D.seen[c.id] ||= 1;
  main.innerHTML = `<div class="head"><small>第 ${i + 1} 章　${c.e}</small><h1>${c.t}</h1><p>${c.a}</p></div>
  <section class="card lab" aria-label="互動實驗"><div class="stage"></div><div class="ctrl"></div></section>
  <div class="share"><button type="button" class="ghost" id="copy">複製目前設定的連結</button><span role="status" id="cmsg"></span><input class="search" id="curl" readonly hidden aria-label="設定連結"></div>
  <div class="trio"><section class="card"><h2>學習目標</h2><ul>${L.o.map(t => `<li>${t}</li>`).join('')}</ul></section><section class="card"><h2>動手試試</h2><ol>${c.try.map(t => `<li>${t}</li>`).join('')}</ol></section><section class="card"><h2>公式</h2><div class="fx">${c.f.map(f => `<div>${f}</div>`).join('')}</div></section></div>
  <article class="card less"><nav class="toc" aria-label="本章段落">${L.s.map((x, i) => `<button type="button" data-s="s${i}">${x[0]}</button>`).join('')}</nav>${L.s.map((x, i) => `<section id="s${i}"><h2>${x[0]}</h2>${x[1].map(block).join('')}</section>`).join('')}</article>
  <section class="card pearl"><h2>考前重點</h2><ul>${L.p.map(t => `<li>${cite(t)}</li>`).join('')}</ul></section>
  ${PULSEQ[c.id] ? `<section class="card"><h2>動手寫序列</h2><p style="margin:6px 0 10px">${PULSEQ[c.id][0]}</p><a class="ghost" href="${PQ + PULSEQ[c.id][2]}">Pulseq：${PULSEQ[c.id][1]}</a></section>` : ''}
  <section class="card"><h2>案例</h2><div class="q" style="margin-top:8px"></div></section>
  <section class="card" id="refs"><h2>參考文獻</h2><p class="mu" style="margin-top:4px">內文沒有編號的句子是教科書層級的通則。「讀到摘要」表示只依摘要整理，細節請看原文。</p><ol class="rl"></ol></section>
  <div class="end">${p ? `<a class="ghost" href="#${p.id}">上一章：${p.t}</a>` : '<span></span>'}${n ? `<a class="pri" href="#${n.id}">下一章：${n.t}</a>` : '<a class="pri" href="#quiz">開始測驗</a>'}</div>`;
  LAB[c.id]($('.stage'), $('.ctrl'), D.lab[c.id] ??= {}); if (link) { applyLink(link); link = null; } $('.rl').innerHTML = RL.map(k => `<li>${refItem(k)}</li>`).join(''); terms(); decorate(); ask($('.q'), qi, null, a => { if (a == QZ[qi][2][0]) { D.seen[c.id] = 2; nav(c.id); } save(); });
}
function decorate() { const sq = new Set(); main.querySelectorAll('.less section').forEach(c => english(c, new Set(), sq)); main.querySelectorAll('.head p, .trio .card:not(:has(.fx)), .pearl').forEach(c => english(c)); main.querySelectorAll('.ctrl .lb, .ctrl .seg button, .ctrl .tog span').forEach(e => english(e)); const s = $('.stage .say'); if (s) { const ob = new MutationObserver(() => { ob.disconnect(); english(s); ob.observe(s, { childList: true }); }); english(s); ob.observe(s, { childList: true }); } }
function quiz() {
  const A = D.quiz, paint = () => { const n = Object.keys(A).length, ok = Object.entries(A).filter(([i, a]) => a == QZ[i][2][0]).length; $('.sc').innerHTML = `已答 ${n}／${QZ.length}，答對 ${ok} 題`; if (n == QZ.length) { D.best = Math.max(D.best, ok); const w = CH.filter(c => QZ.some((q, i) => q[0] == c.id && A[i] != q[2][0])); $('.res').innerHTML = w.length ? `<section class="card"><h2>建議複習</h2><div class="row">${w.map(c => `<a class="ghost" href="#${c.id}">${c.t}</a>`).join('')}</div></section>` : '<section class="card"><p class="good">全部答對！</p></section>'; } else $('.res').innerHTML = ''; save(); };
  main.innerHTML = `<div class="head"><h1>測驗</h1><p>${QZ.length} 題，作答後立即看解釋。</p></div><div class="end"><b class="sc" role="status" style="align-self:center"></b><button type="button" class="ghost" id="redo">重新作答</button></div><div style="display:grid;gap:14px">${QZ.map((q, i) => `<section class="card" data-q="${i}"><small class="mu">第 ${i + 1} 題　${byId(q[0]).t}</small><div></div></section>`).join('')}</div><div class="res"></div>`;
  main.querySelectorAll('[data-q]').forEach(s => { const i = +s.dataset.q; ask($('div', s), i, A[i], a => { A[i] = a; paint(); }); }); $('#redo').onclick = () => { D.quiz = {}; save(); quiz(); }; paint();
}
/* 目錄：一次只顯示一類；搜尋時跨全部類別 */
const dirBar = (t, items, cur, off) => `<h2>${t}</h2><div class="dir" role="group" aria-label="${t}">${items.map(([k, n, c]) => `<button type="button" data-d="${k}" aria-pressed="${!off && k == cur}">${n}<small>${c}</small></button>`).join('')}</div>`;
function glossary(at) {
  const A = PARTS.map((p, i) => ['p' + i, p, GL.map((g, n) => [g, n]).filter(([g]) => byId(gch(g)).g == i)]), B = [...Object.entries(ENG), ['序列縮寫全名', Object.fromEntries(Object.entries(FULL).filter(x => x[1]))]].map(([t, o], i) => ['e' + i, t, Object.entries(o)]), all = [...A, ...B];
  let cur = at && GL[at] ? 'p' + byId(gch(GL[at])).g : all.some(x => x[0] == D.gd) ? D.gd : 'p0';
  main.innerHTML = `<div class="head"><h1>名詞表</h1><p>內文中有底線的藍字，點一下就會跳出同樣的解釋。</p></div><input class="search" id="gs" type="search" placeholder="搜尋全部名詞，中文或英文" aria-label="搜尋名詞"><section class="card dirs"></section><div class="gl"></div><button type="button" class="ghost updir">回到目錄</button>`;
  const one = ([id, t, r]) => id[0] == 'p' ? `<section class="card"><h2>${t}<small>${r.length} 個</small></h2><dl>${r.map(([g, n]) => `<div id="g${n}"><dt>${g[0]}<small>${GEN[g[0]]}</small></dt><dd>${g[1]}<a href="#${gch(g)}">${byId(gch(g)).t} ›</a></dd></div>`).join('')}</dl></section>` : `<section class="card"><h2>${t}<small>${r.length} 個</small></h2><ul class="zh">${r.map(x => `<li>${x[0]}<span>${x[1]}</span></li>`).join('')}</ul></section>`;
  const f = () => { const k = $('#gs').value.trim().toLowerCase(), cnt = x => [x[0], x[1], x[2].length]; $('.dirs').innerHTML = dirBar('有解釋的名詞', A.map(cnt), cur, k) + dirBar('中英對照', B.map(cnt), cur, k);
    const hit = k ? all.map(([id, t, r]) => [id, t, r.filter(x => (id[0] == 'p' ? x[0][0] + x[0][1] + GEN[x[0][0]] : x.join(' ')).toLowerCase().includes(k))]).filter(x => x[2].length) : all.filter(x => x[0] == cur);
    $('.gl').innerHTML = hit.map(one).join('') || '<section class="card"><p>沒有符合的名詞。</p></section>'; };
  $('#gs').oninput = f; $('.dirs').onclick = e => { const b = e.target.closest('[data-d]'); if (!b) return; cur = D.gd = b.dataset.d; $('#gs').value = ''; save(); f(); $(`[data-d="${cur}"]`).focus({ preventScroll: true }); $('.gl').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }; f();
  const e = at && $('#g' + at); if (e) { e.classList.add('hit'); requestAnimationFrame(() => e.scrollIntoView({ block: 'center' })); }
}
/* 一格名稱裡每個縮寫的全名 */
const FK = new RegExp('(?<![A-Za-z0-9])(?:' + Object.keys(FULL).sort((a, b) => b.length - a.length).join('|') + ')(?![A-Za-z0-9])', 'g');
const full = s => { const m = [...new Set(s.match(FK) || [])], q = [...new Set(m.map(x => FULL[x]).filter(Boolean))].filter(x => !s.toLowerCase().includes(x.toLowerCase())); return q.length ? q.join('；') : m.length && m.every(x => !FULL[x]) ? '商品名' : ''; };
/* 廠牌序列對照：可搜尋任何廠牌名稱，也可只看自己醫院的機器 */
function vendors() {
  let vd = D.vendor ?? -1, cur = VEN[D.vg] ? D.vg : 0; main.innerHTML = `<div class="head"><h1>各廠牌序列名稱對照</h1><p>每個序列先寫「常用來看什麼」，再列五家廠牌的縮寫與英文全名。</p></div><input class="search" id="vs" type="search" placeholder="搜尋序列或用途，例如 VIBE、內耳、金屬" aria-label="搜尋序列"><div class="seg vseg" role="group" aria-label="只看廠牌">${['全部', ...VENDORS].map((v, i) => `<button type="button" data-v="${i - 1}">${v}</button>`).join('')}</div><section class="card dirs"></section><div class="ven"></div><button type="button" class="ghost updir">回到目錄</button><section class="card"><h2>名稱來源</h2><p style="margin-top:6px">${VSRC.map(s => `<a href="${s[1]}">${s[0]}</a>`).join('；')}。Fujifilm 欄為原 Hitachi 機型的名稱；少數名稱依廠牌常見用法補上；「—」表示來源沒有列出，不代表該廠牌沒有。全名為通用寫法，標「商品名」者是廠牌命名、不是縮寫。用途為教科書層級通則。名稱隨軟體版本改變，請以機台顯示為準。</p></section>`;
  const f = () => { const k = $('#vs').value.trim().toLowerCase(); main.querySelectorAll('.vseg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v == vd));
    const has = r => r.filter(x => vd < 0 || x[4 + vd]).length; $('.dirs').innerHTML = dirBar('目錄', VEN.map(([t, r], i) => [i, t, has(r)]), cur, k);
    $('.ven').innerHTML = (k ? VEN : [VEN[cur]]).map(([t, r]) => { const q = r.filter(x => (x.join(' ') + x.slice(4).map(full).join(' ')).toLowerCase().includes(k) && (vd < 0 || x[4 + vd])); return q.length ? `<section class="card"><h2>${t}</h2>${q.map(x => `<div class="vr"><h3>${vd < 0 ? x[0] : x[4 + vd]}${vd < 0 ? '' : `<small>${x[0]}</small>`}</h3>${vd < 0 || !full(x[4 + vd]) ? '' : `<p class="fn">${full(x[4 + vd])}</p>`}<p class="use"><b>常用來看</b>${x[1]}</p><p class="mu">${x[2]}　<a href="#${x[3]}">${byId(x[3]).t} ›</a></p>${vd < 0 ? `<dl>${VENDORS.map((v, i) => `<div><dt>${v}</dt><dd>${x[4 + i] || '—'}${full(x[4 + i]) ? `<small>${full(x[4 + i])}</small>` : ''}</dd></div>`).join('')}</dl>` : ''}</div>`).join('')}</section>` : ''; }).join('') || '<section class="card"><p>沒有符合的序列。</p></section>'; main.querySelectorAll('.vr').forEach(r => english(r)); };
  $('#vs').oninput = f; $('.dirs').onclick = e => { const b = e.target.closest('[data-d]'); if (!b) return; cur = D.vg = +b.dataset.d; $('#vs').value = ''; save(); f(); $('.ven').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }; $('.vseg').onclick = e => { const b = e.target.closest('button'); if (b) { vd = D.vendor = +b.dataset.v; save(); f(); } }; f();
}
/* 名詞：每張卡片第一次出現時可點開解釋 */
const TI = {}; GL.forEach((g, i) => g[0].split('／').forEach(t => TI[t] = i)); Object.assign(TI, { 訊雜比: TI.SNR, 比吸收率: TI.SAR, 失超: TI.Quench, 共振頻率: undefined }); delete TI.共振頻率;
const TR = new RegExp('(?<![A-Za-z0-9])(' + Object.keys(TI).sort((a, b) => b.length - a.length).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![A-Za-z0-9*′])', 'g');
function terms() { main.querySelectorAll('.head, .trio .card, .less section, .pearl').forEach(card => { const used = new Set(), w = document.createTreeWalker(card, 4), ns = []; while (w.nextNode()) { const n = w.currentNode, p = n.parentElement; if (p.closest('p,li,td,.fx') && !p.closest('button,a,sup')) ns.push(n); }
  ns.forEach(n => { const f = document.createDocumentFragment(); let at = 0; for (const m of n.data.matchAll(TR)) { const i = TI[m[0]]; if (used.has(i)) continue; used.add(i); f.append(n.data.slice(at, m.index)); const b = document.createElement('button'); b.type = 'button'; b.className = 'term'; b.dataset.g = i; b.textContent = m[0]; f.append(b); at = m.index + m[0].length; } if (at) { f.append(n.data.slice(at)); n.replaceWith(f); } }); }); }
/* 中文術語第一次出現時補英文；前後已經寫了同一個英文或縮寫就不重複 */
const EN = Object.assign({}, ...Object.values(ENG)), byLen = o => Object.keys(o).sort((a, b) => b.length - a.length).join('|'), FN = '(?<![A-Za-z0-9*-])(?:' + byLen(Object.fromEntries(Object.entries(FULL).filter(x => x[1]))) + ')(?![A-Za-z0-9-])', ER = new RegExp(byLen(EN), 'g'), EF = new RegExp(byLen(EN) + '|' + FN, 'g');
const same = (w, e) => { if (!w) return false; w = w.toLowerCase(); const l = e.toLowerCase(); return l.includes(w) || l.split(/[\s/–-]+/).map(x => x[0]).join('').startsWith(w); };
function english(box, used = new Set(), seq) { /* seq：另外補序列縮寫全名，整章只補一次 */
  if (!box) return; box.querySelectorAll('.nb').forEach(s => { const t = s.firstChild, p = s.previousSibling; if (t?.nodeType == 3 && p?.nodeType == 3) { p.data += t.data; t.remove(); } }); const w = document.createTreeWalker(box, 4), ns = []; while (w.nextNode()) if (!w.currentNode.parentElement.closest('a,.ref,.en,output,sup,option')) ns.push(w.currentNode);
  for (const n of ns) { const b = n.parentElement.closest('.term'), f = document.createDocumentFragment(); let at = 0;
    for (const m of n.data.matchAll(seq ? EF : ER)) { const e = EN[m[0]] || FULL[m[0]], end = m.index + m[0].length, u = EN[m[0]] ? used : seq; if (u.has(e)) continue; u.add(e); const next = n.data.slice(end) || (b || n).nextSibling?.textContent || '', prev = n.data.slice(0, m.index) || (b || n).previousSibling?.textContent || '';
      if (EN[m[0]] ? same(next.match(/^[\s（(]*([A-Za-z][\w*-]+)/)?.[1], e) || same(prev.match(/([A-Za-z][\w*-]+)[\s（(]*$/)?.[1], e) : (prev + next).toLowerCase().includes(e.toLowerCase())) continue;
      const i = document.createElement('i'); i.className = 'en'; i.lang = 'en'; i.textContent = ' ' + e; if (b) { b.after(i); break; } f.append(n.data.slice(at, end), i); at = end; }
    if (at) { f.append(n.data.slice(at)); n.replaceWith(f); } } }
const pop = $('#pop'); let from = null;
addEventListener('click', e => { const s = e.target.closest('[data-s]'); if (s) { $('#' + s.dataset.s).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); return; } const b = e.target.closest('.term,.ref'); if (!b) { if (!e.target.closest('#pop') || e.target.closest('a')) pop.hidden = true; return; } if (from == b && !pop.hidden) { pop.hidden = true; return; } from = b; if (b.dataset.r) pop.innerHTML = `<p style="margin:0">${refItem(b.dataset.r)}</p>`; else { const g = GL[b.dataset.g]; const c = gch(g); pop.innerHTML = `<b class="pt">${g[0]}</b><i class="en">${GEN[g[0]]}</i><p>${g[1]}</p><div class="pl">${location.hash.slice(1) == c ? '' : `<a href="#${c}">${byId(c).t} ›</a>`}<a href="#glossary-${b.dataset.g}">在名詞表中看 ›</a></div>`; } pop.hidden = false; const r = b.getBoundingClientRect(), w = Math.min(330, innerWidth - 32); pop.style.width = w + 'px'; pop.style.left = Math.max(16, Math.min(r.left, innerWidth - w - 16)) + scrollX + 'px'; const below = r.bottom + pop.offsetHeight + 12 < innerHeight; pop.style.top = scrollY + (below ? r.bottom + 6 : Math.max(4, r.top - pop.offsetHeight - 6)) + 'px'; });
addEventListener('click', e => { if (e.target.closest('.updir')) $('.dirs').scrollIntoView({ block: 'start' }); });
addEventListener('keydown', e => { if (e.key == 'Escape' && !pop.hidden) { pop.hidden = true; from?.focus(); } });
/* 設定連結：只記畫面上控制元件的狀態；讀回時只接受存在的選項與範圍內的數值 */
const BASE = 'https://cxrfile39-cell.github.io/mri-board/';
function makeLink() { const q = new URLSearchParams(); $('.ctrl').querySelectorAll('[data-w]').forEach(w => { const k = w.dataset.w; if (w.hidden || k == 'pre' || k == 'pb' || k == 'run') return; const p = w.querySelector('.seg [aria-pressed=true]'), i = w.querySelector('input'); if (p) q.set(k, p.dataset.v); else if (i) q.set(k, i.type == 'checkbox' ? +i.checked : i.value); }); return BASE + '?' + q + location.hash; }
function applyLink(q) { const C = $('.ctrl'), ks = [...q.keys()].filter(k => /^[A-Za-z0-9]{1,8}$/.test(k)); for (const k of ks) [...C.querySelectorAll(`button[data-k="${k}"]`)].find(b => b.dataset.v == q.get(k))?.click(); for (const type of ['checkbox', 'range']) for (const k of ks) { const i = C.querySelector('#c-' + k), v = Number(q.get(k)); if (i?.type != type || !Number.isFinite(v)) continue; if (type == 'checkbox') { if (i.checked != !!v) i.click(); } else { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); } } }
addEventListener('click', async e => { if (e.target.id != 'copy') return; const u = makeLink(); try { await navigator.clipboard.writeText(u); $('#cmsg').textContent = '已複製，貼給別人就會看到同樣的設定。'; } catch (x) { $('#cmsg').textContent = '請長按下方網址複製。'; const i = $('#curl'); i.hidden = false; i.value = u; i.select(); } });
let link = location.search.length > 1 ? new URLSearchParams(location.search) : null; if (link) history.replaceState(null, '', location.pathname + location.hash);
let first = true;
function route() { stopLab(); main.className = ''; pop.hidden = true; const id = location.hash.slice(1), c = byId(id); nav(c ? id : ''); c ? chapter(c) : id == 'quiz' ? quiz() : id == 'vendors' ? vendors() : id.startsWith('glossary-') ? glossary(id.slice(9)) : id == 'glossary' ? glossary() : home(); save(); document.title = (c ? c.t + '｜' : '') + 'MRI 原理互動教室'; if (!first) { if (innerWidth < 1000) fold(!!c || id == 'quiz' || id == 'vendors' || id.startsWith('glossary'), 1); scrollTo(0, 0); main.focus({ preventScroll: true }); } first = false; }
/* 手機：第一次進站展開章節；選了章節後收合，讓模擬器直接出現 */
const fb = $('#fold'), fold = (shut, auto) => { fb.setAttribute('aria-expanded', !shut); if (!auto) { D.shut = shut; save(); } };
fb.onclick = () => fold(fb.getAttribute('aria-expanded') == 'true'); fold(innerWidth < 1000 ? D.shut ?? !!location.hash.slice(1) : !!D.shut, 1);
const db = $('#dark'), dark = on => { document.body.classList.toggle('dk', on); db.setAttribute('aria-pressed', on); db.textContent = on ? '淺色' : '深色'; };
dark(!!D.dark); db.onclick = () => { D.dark = !D.dark; dark(D.dark); save(); route(); };
addEventListener('hashchange', route); route();
/* 主畫面 App 沒有網址列：提供重新整理鍵；回到前景時比對 sw.js 的版號，有新版就提示 */
const reload = async () => { $('#rel').disabled = true; try { await (await navigator.serviceWorker?.getRegistration())?.update(); } catch (e) {} location.reload(); };
$('#rel').onclick = $('#upd').onclick = reload;
let ver = null, vt = 0; const check = async () => { if (document.hidden || Date.now() - vt < 60000) return; vt = Date.now(); try { const v = (await (await fetch('sw.js', { cache: 'no-store' })).text()).match(/mriphysics-v\d+/)?.[0]; if (ver && v && v != ver) $('#upd').hidden = false; ver ||= v; } catch (e) {} };
check(); addEventListener('visibilitychange', check); addEventListener('pageshow', check);
/* 瀏覽人次；讀不到就不顯示 */
if (location.hostname.endsWith('github.io')) { const get = () => fetch('https://cxrfile2.goatcounter.com/counter/' + encodeURIComponent('/mri-board/') + '.json').then(r => r.ok ? r.json() : Promise.reject()).then(d => { $('#viewn').textContent = d.count; $('#views').hidden = false; }); get().catch(() => setTimeout(() => get().catch(() => {}), 12000)); }
if ('serviceWorker' in navigator && location.hostname.endsWith('github.io')) navigator.serviceWorker.register('sw.js').catch(() => {});
}
