/* 序列關係圖：家族樹、組合表、附加 pulse 或 gradient。節點沿用廠牌對照（VEN）與截圖解讀（scan.js）的介紹與文獻，這裡只寫「和上一層差在哪裡」 */
window.treePage = (() => {
/* 編號:[上一層, 顯示名稱, 和上一層的差別, 時序圖, 資料來源（VEN 列名或 SX 代號；陣列＝自寫 [全名, 介紹, 常用來看, 注意, 章節]）]
   時序圖記號：數字＝pulse 角度、a＝小角度、i＝180° inversion、e＝echo、E＝EPI 連續 echo、d＝diffusion gradient、v＝velocity-encoding gradient、f＝fat suppression pulse、s＝飽和血液以外的組織、x＝打散、r＝保留、-＝等待（可加字）、...＝後面還有；開頭 * ＝和上一層不同 */
const TN = {
se:['','Spin echo (SE)','90° excitation 後，加一個 180° refocusing pulse','90 *180 e','Spin echo (SE)'],
tse:['se','Turbo spin echo (TSE)','一次 excitation，連續收好幾條線','90 180 e *180 *e *180 *e','Turbo / fast spin echo (TSE / FSE)'],
mse:['se','Multi-echo SE','每個 echo 各成一張不同 TE 的影像','90 180 e *180 *e','Multi-echo spin echo'],
sst:['tse','Single-shot TSE','一次 excitation 就收完整張','90 180 e 180 e 180 e *180 *e *180 *e *...','Single-shot TSE'],
t3d:['tse','3D TSE','收整塊立體，refocusing angle 會變動','90 *120 e *60 e *80 e ...','Volumetric (3D) TSE'],
drv:['tse','Driven-equilibrium TSE','收完再把磁化量推回縱向','90 180 e 180 e *-90','Driven-equilibrium TSE'],
gra:['tse','GRASE / TGSE','Echo 之間再插入 gradient echo','90 180 *e e *e 180 *e e *e','Turbo gradient spin echo (TGSE / GRASE)'],
bla:['tse','PROPELLER / BLADE','k 空間改成一片片旋轉的葉片','90 180 e 180 e 180 e','Rotating-blade k-space'],
ir:['se','Inversion recovery (IR)','前面先加一個 180° inversion pulse','*i *-TI 90 180 e','Inversion recovery (IR)'],
stir:['ir','STIR','TI 短：等脂肪走到零點','i *-Short_TI 90 180 e 180 e','Short-tau inversion recovery (STIR)'],
fla:['ir','FLAIR','TI 長：等腦脊髓液走到零點','i *--Long_TI 90 180 e 180 e','Fluid-attenuated inversion recovery (FLAIR)'],
dir:['ir','Double inversion recovery (DIR)','兩次 inversion，同時壓掉兩種組織','i - *i *- 90 180 e 180 e','Double inversion recovery (DIR)'],
psi:['ir','True IR / PSIR','保留訊號的正負號','i -TI 90 180 *e','True (real) inversion recovery'],
sep:['se','SE-EPI','改用 EPI，一次 excitation 收完整張','90 180 *E','Spin-echo EPI'],
dwi:['sep','EPI DWI','180° 前後各加一個 diffusion gradient','90 *d 180 *d E','EPI diffusion-weighted imaging (DWI)'],
rsl:['dwi','Segmented DWI','分成幾段收，或改用非 EPI','90 d 180 d *e *e *...','Segmented / low-distortion DWI'],
rfv:['dwi','Reduced-FOV DWI','只 excite 要看的小範圍','*90 d 180 d E','Reduced-FOV DWI'],
gre:['','Gradient echo (GRE)','不用 180°，只靠 gradient 反向做出 echo','*a *e','gre'],
spo:['gre','Spoiled GRE','每次收完，打散剩下的橫向磁化','a e *x a e *x','2D spoiled GRE'],
ugr:['spo','TurboFLASH / TFE','TR 壓到最短，很快收完一張','*a e x *a e x *a e x','Ultrafast GRE'],
mpr:['ugr','MPRAGE / BRAVO','前面加 inversion，再快速收 3D','*i *-TI a e a e a e ...','Magnetization-prepared 3D T1 GRE'],
vib:['spo','VIBE / LAVA / THRIVE','收 3D，並加上 fat suppression','*f a e x a e x ...','3D fat-suppressed spoiled GRE'],
dix:['spo','Dixon 3D GRE','每次多收幾個 TE，分開水與脂肪','a e *e x a e *e x','Dixon 3D GRE'],
tof:['spo','Time of flight (TOF)','靜止組織被反覆 excite 而變暗，新流入的血較亮','a e x a e x a e x','Time of flight (TOF)'],
pc:['spo','Phase contrast (PC)','加一對 velocity-encoding gradient','a *v e x a *v e x','Phase contrast (PC)'],
ute:['spo','UTE / ZTE','Excitation 後幾乎立刻收訊號','a*e x a*e x','Ultrashort / zero TE silent 3D'],
ssf:['gre','FISP / GRASS','保留剩下的橫向磁化，下一次再用','a e *r a e *r','Steady-state GRE (FISP / GRASS)'],
bss:['ssf','Balanced SSFP (bSSFP)','每次都讓三個方向的 gradient 完全歸零，訊號更強','a e *r a e *r a e *r','Balanced steady-state free precession (bSSFP)'],
cis:['bss','CISS / FIESTA-C','收兩組再合併，去掉黑色條帶','a e r a e r *-Repeat *a *e *r','Dual-excitation bSSFP'],
psf:['ssf','PSIF','只收下一次 excitation 前聚起來的 echo','a - *e a - *e','Time-reversed SSFP (PSIF)'],
des:['ssf','DESS','FISP 與 PSIF 兩種 echo 都收，再合併','a *e *e r a *e *e r','Double-echo steady state (DESS)'],
t2s:['gre','T2* GRE','TE 拉長，讓出血與鐵變黑','a *-Long_TE e','star'],
med:['t2s','MEDIC / MERGE','收好幾個 echo 再加總','a e *e *e *e','Multi-echo combined T2* GRE'],
swi:['t2s','Susceptibility-weighted imaging (SWI)','收 3D，再加入相位資訊','a -Long_TE *e','Susceptibility-weighted imaging (SWI)'],
gep:['gre','GRE-EPI','用 EPI 一次 excitation 收完整張','a *E','Gradient-echo EPI'],
dsc:['gep','DSC 灌流','打顯影劑，重複收，看訊號下降','a E a E a E','dsc'],
bol:['gep','BOLD fMRI','不打藥，看血氧變化','a E a E a E','bold'],
};
/* 組合表：直的是 echo 怎麼來，橫的是一次 excitation 收多少 */
const TM = [['單條',['se','mse'],['spo','bss','tof','swi']],['多條',['tse','t3d','rsl'],[]],['整張',['sst','sep','dwi'],['gep','dsc','bol']]];
/* 附加 pulse 或 gradient */
const TP = [['Inversion pulse','讓某種組織走到零點，或加強 T1 對比',['stir','fla','dir','psi','mpr']],['Fat suppression pulse','收訊號前先消掉脂肪',['vib']],['Diffusion gradient','讓自由移動的水失去訊號',['dwi','rsl','rfv']],['Velocity-encoding gradient','把流速變成相位',['pc']]];
const kids = k => Object.keys(TN).filter(x => TN[x][0] == k), path = k => k ? [...path(TN[k][0]), k] : [];

/* 時序圖：上排 pulse 與 gradient、下方 echo；只示意先後，不照比例 */
function glyph(s) {
  let x = 14, o = ''; const Y = 62, tx = (t, X, y, h) => `<text x="${X}" y="${y}"${h ? ' class="h"' : ''}>${t}</text>`;
  const T = s.replace(/a\*e/g, 'a @').split(' ');
  for (let t of T) { let h = t[0] == '*'; if (h) t = t.slice(1); const c = h ? ' class="h"' : '';
    const bar = (l, H, w = 9) => { o += `<rect${c} x="${x + 13 - w / 2}" y="${Y - H}" width="${w}" height="${H}" rx="1.5"/>` + tx(l, x + 13, Y + 16, h); x += 30; };
    const wave = (n, w, a) => { let d = `M${x} ${Y}`; for (let i = 0; i <= 40; i++) { const u = i / 40, e = Math.sin(Math.PI * u) ** 2; d += `L${(x + u * w).toFixed(1)} ${(Y - 14 - e * a * Math.cos((u - .5) * Math.PI * 2 * n)).toFixed(1)}`; } o += `<path class="w${h ? ' h' : ''}" d="${d.replace(/^M\S+ \S+L/, 'M')}"/>`; x += w + 4; };
    if (t == '@') { h = true; x -= 12; wave(3, 26, 14); o += tx('UTE', x - 11, Y + 16, 1); x += 10; }
    else if (/^-?\d+$/.test(t)) bar(t + '°', { 90: 26, '-90': 26, 180: 48, 120: 36, 60: 20, 80: 26 }[t]);
    else if (t == 'a') bar('α', 14, 8);
    else if (t == 'i') bar('Inv', 48, 13), x += 2;
    else if (t == 'f') bar('FS', 26, 13), x += 2;
    else if (t == 'e') wave(3, 26, 14);
    else if (t == 'E') { for (let i = 0; i < 6; i++) { wave(1.5, 11, 12); x -= 3; } o += tx('EPI', x - 24, Y + 16, h); x += 8; }
    else if (t == 'd' || t == 'v') { o += `<path${c} d="M${x + 2} ${Y}l4-22h14l4 22z"/>` + tx(t == 'd' ? 'Diff' : 'VENC', x + 13, Y + 16, h); x += 30; }
    else if (t == 'x' || t == 'r') { o += tx(t == 'x' ? 'Spoil' : 'Rewind', x + 12, Y + 16, h) + `<path class="w${h ? ' h' : ''}" d="${t == 'x' ? `M${x + 4} ${Y - 6}l16-16m0 16l-16-16` : `M${x + 3} ${Y - 8}q9-20 18 0m0 0l-1-8m1 8l-8-1`}"/>`; x += 30; }
    else if (t == '...') { o += tx('…', x + 8, Y - 10, h); x += 20; }
    else if (t[0] == '-') { const L = t.replace(/^-+/, '').replace('_', ' '), w = t[1] == '-' ? 84 : L ? Math.max(38, L.length * 7 + 8) : 24; if (L) o += tx(L, x + w / 2, Y - 14, h); o += `<path class="w g${h ? ' h' : ''}" d="M${x + 2} ${Y - 7}h${w - 6}"/>`; x += w; } }
  const W = Math.max(150, x + 8); return `<svg class="gly" viewBox="0 0 ${W} 86" style="width:${W}px" role="img" aria-label="pulse 先後示意圖"><path class="b" d="M4 ${Y}h${W - 8}"/>${o}</svg>`;
}
/* 圖上縮寫的說明，只列出有用到的 */
const KEY = [[/[ *]a/, 'α＝小角度 excitation（small flip angle）。'], [/[ *]i /, 'Inv＝inversion。'], [/[ *]f /, 'FS＝fat suppression。'], [/[ *]d /, 'Diff＝diffusion gradient。'], [/[ *]v /, 'VENC＝流速編碼（velocity encoding）。'], [/[ *]x /, 'Spoil＝打散橫向磁化（spoiling）。'], [/[ *]r /, 'Rewind＝保留橫向磁化（rewinding）。'], [/a\*e/, 'UTE＝excitation 後立刻收（ultrashort TE）。'], [/[ *]E /, 'EPI＝一次收很多 echo（echo-planar imaging）。']];
let cur = null, fam = 0;
return app => { const { $, main, cite, srefs, terms, english, byId, newRefs } = app;
  const lab = k => `<b>${TN[k][1]}</b><span>${TN[k][2]}</span>`;
  const node = k => `<li><button type="button" class="nd" data-n="${k}" aria-expanded="false">${lab(k)}</button><div class="nx" id="n-${k}"></div>${kids(k).length ? `<ul>${kids(k).map(node).join('')}</ul>` : ''}</li>`;
  const chip = k => `<button type="button" class="chp" data-go="${k}">${TN[k][1].match(/\(([^)]+)\)$/)?.[1] || TN[k][1]}</button>`;
  newRefs();
  main.innerHTML = `<div class="head"><h1>序列關係圖</h1><p>序列名稱很多，但都是同一套零件的不同組合。先看是哪一家，再看多加了什麼。</p></div>
  <nav class="vt" aria-label="序列頁面"><a href="#vendors">名稱對照表</a><a href="#tree" aria-current="page">關係圖</a></nav>
  <section class="card"><h2>一個序列＝三個零件</h2><div class="eq"><div><small>另外加什麼</small><b>附加 pulse 或 gradient</b><span>Inversion、fat suppression、diffusion gradient，也可以不加</span></div><i aria-hidden="true">＋</i><div><small>怎麼做出訊號</small><b>Echo 方式</b><span>Spin echo 或 gradient echo</span></div><i aria-hidden="true">＋</i><div><small>一次收多少</small><b>讀取方式</b><span>一條線、好幾條，或整張</span></div></div><p class="mu">${cite('例：inversion（等腦脊髓液歸零）＋ spin echo ＋ 一次收好幾條＝ FLAIR。 ^x^')}</p></section>
  <section class="card" id="fam"><h2>家族樹</h2><p class="mu">每往下一層，就是多改一個地方。點名稱看 pulse 圖與用途。</p><div class="seg ft" role="group" aria-label="選擇家族"><button type="button" data-f="0">Spin echo</button><button type="button" data-f="1">Gradient echo</button></div><div class="fam"><div class="t1"><h3>有 180° refocusing：spin echo 家族</h3><ul class="tr">${node('se')}</ul></div><div class="t2"><h3>沒有 180°：gradient echo 家族</h3><ul class="tr">${node('gre')}</ul></div></div></section>
  <section class="card"><h2>依「echo 方式」與「一次收多少」分類</h2><p class="mu">愈往下愈快，但愈容易模糊或變形。${cite(' ^x^')}</p><div class="mx"><div class="mh"></div><div class="mh a">Spin echo</div><div class="mh b">Gradient echo</div>${TM.map(([t, a, b]) => `<div class="ml">${t}</div><div class="a">${a.map(chip).join('')}</div><div class="b">${b.map(chip).join('') || '<span>分段 EPI（multishot EPI）</span>'}</div>`).join('')}</div><p class="mu" style="margin-top:10px">${cite('這是常見做法；同一個名稱在不同機器、不同設定下，一次收的量可能不同。 ^x^')}</p></section>
  <section class="card"><h2>依「附加 pulse 或 gradient」分類</h2><div class="pp">${TP.map(([t, d, ks]) => `<div><h3>${t}</h3><p>${cite(d + ' ^x^')}</p><div class="cs">${ks.map(chip).join('')}</div></div>`).join('')}</div></section>
  <section class="card"><p class="mu">家族樹只放常見序列，層級是為了好記的教學分類，廠牌文件的分法可能不同。Pulse 圖只示意先後，不照比例。${cite(' ^x^')}</p><div class="end" style="margin-top:10px"><a class="ghost" href="#sequence">Pulse sequence diagram（逐步播放）</a><a class="ghost" href="#vendors">五廠牌名稱對照</a></div></section>`;
  const used = new Set(), sq = new Set(); main.querySelectorAll('.eq,.nd span,.pp h3,.pp p').forEach(e => english(e, used));
  const show = window.treePage.show = (k, go) => { const same = k == null; main.dataset.n = k || ''; main.querySelectorAll('.nx').forEach(e => e.innerHTML = ''); cur = k; if (k) fam = +(path(k)[0] == 'gre'); $('.fam').classList.toggle('g', !!fam); main.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f == fam)); const P = same ? [] : path(k);
    main.querySelectorAll('.nd').forEach(b => { b.classList.toggle('on', P.includes(b.dataset.n)); b.classList.toggle('me', b.dataset.n == k); b.setAttribute('aria-expanded', b.dataset.n == k); }); if (same) return;
    newRefs(); const [up, , , g, R] = TN[k], [n, d, u, c, ch, src] = Array.isArray(R) ? [...R, ''] : scanPage.sinfo(R), row = VEN.flatMap(v => v[1]).find(r => r[0] == R), v = row ? VENDORS.map((x, i) => row[4 + i] ? `<div><dt>${x}</dt><dd>${row[4 + i]}</dd></div>` : '').join('') : '', box = $('#n-' + k);
    box.innerHTML = `<div class="nc">${glyph(g)}<p class="lg"><b>${!g.includes('*') ? '時序和上一層大致相同，差別不在 pulse 順序。' : up ? '橘色：和上一層不同的地方。' : '橘色：這一家的特徵。'}</b>${KEY.filter(x => x[0].test(' ' + g + ' ')).map(x => x[1]).join('')}</p><div class="nt"><p>${cite(d)}</p><p><b>常用來看</b>${cite(u)}</p>${c ? `<p><b>注意</b>${cite(c)}</p>` : ''}</div>${v ? `<h4>各廠牌名稱${src ? cite(' ^' + src + '^') : ''}</h4><dl class="vn">${v}</dl>${VALT[R] ? `<p class="mu">其他寫法：${cite(VALT[R] + ' ^imaios^')}</p>` : ''}` : ''}<details><summary>本段文獻</summary>${srefs()}</details><a class="more" href="#${ch}">詳見：${byId(ch).t} ›</a></div>`;
    terms([$('.nt', box)]); const a = new Set(), b = new Set(); box.querySelectorAll('.nt p').forEach(p => english(p, a, b));
    if (go) { const b = $(`.nd[data-n="${k}"]`); b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); } };
  main.onclick = e => { const n = e.target.closest('.nd'), g = e.target.closest('[data-go]'); const F = e.target.closest('[data-f]'); if (F) { fam = +F.dataset.f; show(null); } else if (g) show(g.dataset.go, 1); else if (n) { const y = n.getBoundingClientRect().top; show(n.dataset.n == cur ? null : n.dataset.n); scrollBy(0, n.getBoundingClientRect().top - y); } };
  show(cur);
};
})();
