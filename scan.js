/* 截圖解讀：在瀏覽器內辨識文字（ocr/，Tesseract.js），再把序列名稱對到 VEN 或 SX。截圖不上傳、不儲存 */
window.scanPage = (() => {
/* 每種序列的一句話介紹；鍵＝VEN 的英文名稱或下面 SX 的代號 */
const SD = {
'Parallel imaging, image domain':'加速技術，不是獨立序列：少收一些線，再用各線圈的靈敏度把折疊的影像解開。 ^huang^',
'Parallel imaging, k-space domain':'加速技術，不是獨立序列：少收一些線，再由鄰近的線推算補回 k 空間。 ^deshmane^',
'Simultaneous multislice (SMS)':'加速技術，不是獨立序列：一次 excite 好幾片，再用線圈靈敏度分開。 ^barth^',
'Compressed sensing':'加速技術，不是獨立序列：隨機少收資料，再用反覆運算還原。 ^feng^',
'Multi-echo spin echo':'一次 excitation 後加好幾個 180°，每個 echo 各成一張不同 TE 的影像。 ^x^',
'Inversion recovery (IR)':'先把磁化量整個倒過來（inversion），等一段 TI 再 excite。等多久，決定哪一種組織剛好走到零點而沒有訊號。 ^x^',
'Ultrafast GRE':'TR 與 TE 都壓到很短的 spoiled GRE，很快收完一張。 ^x^',
'Steady-state GRE (FISP / GRASS)':'不打散剩下的橫向磁化，留到下一次 excitation 繼續用。 ^x^',
'Time-reversed SSFP (PSIF)':'只收下一次 excitation 前重新聚起來的 echo，對比偏 T2。 ^x^',
'Spin-echo EPI':'90° 與 180° 之後，用 EPI 一次 excitation 收完整張。 ^x^',
'Gradient-echo EPI':'一次 excitation 後，readout gradient 來回切換，很快收完整張 T2* 影像。 ^paschal^ 速度快，能一直重複收，看訊號隨時間變化。 ^x^',
'Spin echo (SE)':'90° excitation 後加一個 180° refocusing pulse，每次只收一條線。慢，但對磁場不均最不敏感。 ^ridgway,chavhan^',
'Turbo / fast spin echo (TSE / FSE)':'一次 excitation 後用多個 180° pulse 連續收好幾條線，比傳統 spin echo 快很多，是 T2 影像的主力。 ^ridgway^',
'Single-shot TSE':'一次 excitation 就收完整張影像，不怕病人動，代價是邊緣較糊。 ^chavhanm,hastechild^',
'Volumetric (3D) TSE':'整塊立體收集的 TSE，refocusing angle 會變動，可重組成任意平面。 ^spinefse,poser^',
'Driven-equilibrium TSE':'TSE 收完後再用 pulse 把磁化量推回縱向，TR 不必很長，液體仍然很亮。 ^drivet^',
'Turbo gradient spin echo (TGSE / GRASE)':'在 TSE 的 echo 之間再插入 gradient echo，收得更快。 ^x^ 用在 DWI 時變形比 EPI 少。 ^tgse^',
'Short-tau inversion recovery (STIR)':'先做 inversion，再等脂肪走到零點時收訊號，所以脂肪黑、水腫很亮。 ^grande^',
'Fluid-attenuated inversion recovery (FLAIR)':'先做 inversion，再等腦脊髓液走到零點時收訊號；看起來像 T2，但腦脊髓液是黑的。 ^kaufmann^',
'Double inversion recovery (DIR)':'用兩次 inversion 同時壓掉腦脊髓液與白質，皮質病灶因此突出。 ^favaretto^',
'True (real) inversion recovery':'Inversion recovery 後保留訊號的正負號，T1 對比更強。 ^kellman^',
'2D spoiled GRE':'每次收完就把剩餘的橫向磁化打散，很快就能收一張 T1 影像。 ^ridgway,rapidgre^',
'Magnetization-prepared 3D T1 GRE':'先做 inversion 再快速收集整塊 3D，腦部薄片 T1，灰白質對比好。 ^kaufmann,adni^',
'3D fat-suppressed spoiled GRE':'一次閉氣收完整塊的 fat-suppressed T1，用來做多期動態顯影。 ^vibeliv,vibeabd^',
'Free-breathing radial 3D T1 GRE':'以放射狀取樣收集的 3D T1，不必閉氣；移動只會變成條紋或輕微模糊。 ^fujinaga,feng^',
'High temporal resolution dynamic 3D':'共用外圍 k 空間，幾秒就更新一次的 3D T1，可拍到多個動脈期。 ^multiart^',
'Dynamic 3D breast GRE':'兩側乳房同時收的 fat-suppressed 3D T1，注射前後重複收，看病灶顯影快慢。 ^mann^',
'Balanced steady-state free precession (bSSFP)':'TR 很短，並把剩餘磁化留下來重複用，液體和血液都很亮。 ^ridgway^',
'Dual-excitation bSSFP':'收兩組 bSSFP 再合併，去掉黑色條帶；重 T2、薄片，神經在亮的腦脊髓液中是黑線。 ^sheth^',
'Double-echo steady state (DESS)':'一次 excitation 收兩種 echo 再合併，關節液亮，可同時看軟骨。 ^eckstein,x^',
'Multi-echo combined T2* GRE':'收好幾個 gradient echo 再加總，讓脊髓灰白質分得更清楚。 ^whitem,asiri^',
'Susceptibility-weighted imaging (SWI)':'同時利用強度與相位的 3D GRE，出血、鐵、鈣化與靜脈都變黑。 ^haacke^',
'EPI diffusion-weighted imaging (DWI)':'用 diffusion gradient 讓自由移動的水失去訊號；擴散受限的地方仍然亮。 ^baliyan^',
'Segmented / low-distortion DWI':'把 EPI 分成幾段收，或改用非 EPI 方式，顱底與腸氣旁變形較少。 ^skullrs,prosrs^',
'Reduced-FOV DWI':'只 excite 要看的小範圍再做 DWI，解析度較高、變形較少。 ^cordfov,pancfov^',
'Whole-body DWI':'抑制背景的大範圍 DWI，常反白顯示，用來找全身病灶。 ^toledano,chavhanp^',
'Time of flight (TOF)':'不打顯影劑的血管攝影：背景組織被飽和，新流入的血液很亮。 ^miyazaki,ridgway^',
'Phase contrast (PC)':'利用流動造成的相位差來顯示血管，也能測流速與方向。 ^nayak^',
'Time-resolved contrast-enhanced MRA':'打顯影劑後快速重複收 3D，像動態血管攝影一樣看血流先後。 ^davftr,zou^',
'Non-contrast MRA: gated TSE subtraction':'收縮期動脈黑、舒張期動脈亮，兩組相減只剩動脈，不必打顯影劑。 ^miyazaki^',
'Non-contrast MRA: inflow bSSFP':'先對背景做 inversion，再用 bSSFP 收新流入的亮血，不必打顯影劑。 ^miyazaki^',
'Arterial spin labeling (ASL)':'在頸部標記動脈血的水當示蹤劑，不打藥就得到腦血流量。 ^alsop^',
'Chemical fat saturation':'先用只對準脂肪頻率的 pulse 把脂肪打掉。怕磁場不均。 ^grande^',
'Adiabatic inversion fat suppression':'用 adiabatic pulse 只對脂肪做 inversion，較不怕 B₁ 不均。 ^grande^',
'Water excitation':'只 excite 水，不 excite 脂肪。 ^grande^',
'Dixon TSE':'在不同 TE 收 TSE，算出水、脂肪、同相位、反相位四組影像。 ^ma,grande^',
'Dixon 3D GRE':'在不同 TE 收 3D T1，一次得到水、脂肪、同相位、反相位影像。 ^ma,merkle^',
'Liver fat and iron quantification':'收多個 TE，算出脂肪百分比與 R2*（反映鐵）。 ^yokoo,chavhan^',
'MR elastography':'讓肝臟輕微振動，由波的傳遞算出硬度，用來評估肝纖維化。 ^x^',
'Rotating-blade k-space':'k 空間以葉片狀旋轉收集，中央重複取樣，可校正病人移動。 ^pipe^',
'Metal artifact reduction, in-plane':'以高頻寬加 VAT（View angle tilting）修正平面內的金屬變形。 ^hargreaves^',
'Metal artifact reduction, through-plane':'連同切片方向的金屬變形一起修正，時間較長。 ^hargreaves^',
'Ultrashort / zero TE silent 3D':'Excitation 後幾乎立刻收訊號，骨頭與肺等短 T2 組織也看得到，噪音較低。 ^ztelung,ztebone^'
};
/* 不在廠牌對照表的類型：[名稱, 介紹, 常用來看, 注意, 章節] */
const SX = {
gre:['Gradient echo（GRE）','用小角度 excitation，再用 gradient 反向做出 echo，沒有 180° refocusing。比 spin echo 快，但較怕磁場不均，容易顯出出血。 ^ridgway,chavhan^','名稱沒有寫是哪一種 GRE，用途要看加權與 TE ^x^','金屬、空氣旁會變黑 ^x^','echo'],
cal:['校正掃描（Calibration / reference scan）','先量各線圈的靈敏度或磁場，給後面的平行造影與勻場使用。 ^x^','平行造影重建 ^x^','不用判讀；校正後病人移動，後面的影像會有假影，要重做。 ^huang,yanasak^','parallel'],
bol2:['顯影劑時機（Bolus timing）','快速重複收同一個位置，看顯影劑何時到達，再啟動正式掃描。 ^x^','抓動脈期 ^x^','不是診斷用影像 ^x^','flow'],
fa:['FA 圖（Fractional anisotropy map）','由擴散張量影像算出來的圖。愈亮，代表水愈偏向單一方向移動。彩色圖再加上走向。 ^hagmann,x^','白質纖維走向 ^hagmann^','不是另外掃的序列 ^x^','diffusion'],
pmap:['灌流參數圖（Perfusion maps）','由灌流影像計算出來：CBV 是血量，CBF 是血流量，MTT 是平均通過時間，TTP 與 Tmax 反映血到得多晚。 ^jahng^','腦腫瘤分級 ^law^、急性中風低灌流 ^albers^','要回頭看原始影像有沒有移動或滲漏 ^x^','perfusion'],
bb:['黑血影像（Black-blood imaging）','用額外 pulse 或 spin echo 的流空，讓流動的血變黑，血管壁才看得清楚。 ^x^','血管壁 ^mandell^、心肌與心臟腫塊 ^x^','慢流的血可能沒有變黑，看起來像管壁變厚或血栓。 ^x^','flow'],
syn:['合成影像（Synthetic MRI）','一次掃描量出 T1、T2 與質子密度，再用計算產生不同加權的影像。 ^x^','一次得到多種對比 ^x^','合成的 FLAIR 較容易有假影 ^x^','relax'],
cest:['CEST／APT 影像','先飽和可以和水交換的質子，再看水訊號下降多少，間接反映蛋白質等物質。 ^x^','腦腫瘤 ^x^','對磁場不均與移動敏感 ^x^','mrs'],
nm:['神經黑色素影像（Neuromelanin MRI）','利用磁化轉移與 T1 效應，讓黑質與藍斑核變亮。 ^x^','巴金森氏症 ^x^','各機構做法不同，沒有統一判讀標準 ^x^','relax'],
phs:['強度與相位影像（Magnitude / phase）','同一次掃描分開輸出的兩種影像：一張是訊號大小，一張是相位。 ^x^','SWI 用相位分辨鈣與血 ^haller,haacke^','相位影像的正負號，各廠牌可能相反。 ^x^','swi'],
phase:['顯影後各期（Dynamic phases）','名稱只寫出顯影後的時間點，多半是 fat-suppressed 3D T1，例如 VIBE、LAVA 或 THRIVE。 ^x^','比較病灶在動脈期、門脈期與延遲期的顯影 ^vibeliv^','實際序列要看機台參數 ^x^','sequence'],
rep:['報告或畫面擷取','這不是序列，而是機器或工作站存下來的報告、圖表或擷取畫面。 ^x^','查閱用 ^x^','','artifact'],
loc:['定位影像（Localizer）','快速收幾張低解析度影像，用來規劃後面的切片。 ^x^','規劃掃描位置 ^x^','不是診斷用影像，但仍要看一眼有沒有意外發現。 ^x^','gradient'],
adc:['ADC 圖（Apparent diffusion coefficient map）','由兩個以上 b 值的 DWI 計算出來，不是另外掃的序列。愈暗代表擴散愈受限。 ^baliyan^','確認 DWI 亮是真正受限，還是 T2 shine-through ^baliyan^','一定要和 DWI 一起看；血液產物會讓數值不可靠。 ^x^','diffusion'],
mip:['最大強度投影（MIP）','把一疊薄片沿視線取最亮的點疊成一張，是後處理影像，不是另外掃的。 ^x^','一眼看血管或膽道走向 ^x^','會蓋掉小病灶與管腔細節，判讀要回頭看原始薄片。 ^bonneville^','flow'],
sub:['減影（Subtraction）','顯影後減去顯影前，只留下真正顯影的部分。 ^x^','病灶在顯影前就很亮時，確認有沒有顯影 ^x^','兩次之間病人移動，會出現假的邊緣顯影。 ^x^','contrast'],
mpr:['多平面重組（MPR）','由 3D 影像重新切成其他平面，不是另外掃的。 ^spinefse^','換平面看同一個病灶','品質取決於原始 3D 的體素是否接近等向性。 ^x^','gradient'],
dti:['擴散張量影像（Diffusion tensor imaging，DTI）','在至少六個方向測擴散，算出纖維走向與 FA（Fractional anisotropy）。 ^hagmann^','白質纖維走向與束描繪 ^hagmann^','纖維束是計算出來的，不等於真正的神經。 ^x^','diffusion'],
bold:['功能性影像（fMRI，BOLD）','活化腦區氧合血增加，T2* 訊號略為上升，藉此找出負責某功能的位置。 ^chavhan^','術前找語言或運動區 ^x^','訊號變化很小，怕移動；顱底附近有空洞。 ^x^','swi'],
dsc:['DSC 灌流（Dynamic susceptibility contrast）','顯影劑首次通過時 T2* 訊號下降，由下降程度算出 rCBV、rCBF、MTT、Tmax。 ^jahng^','腦腫瘤分級與假性惡化 ^law,essigb^、急性中風低灌流 ^albers^','顯影劑滲漏會讓 rCBV 算錯，要做預先給藥或滲漏校正。 ^boxerman^','perfusion'],
dce:['DCE 灌流（Dynamic contrast-enhanced）','重複收 T1 影像，看顯影劑漏出血管的快慢，算出 Ktrans。 ^essig^','血管通透性 ^essig^、前列腺與乳房病灶 ^prosdce,mann^','不同軟體算出的數值不適合直接比較。 ^x^','perfusion'],
mrs:['磁振頻譜（MR spectroscopy）','不是影像，而是量出組織裡代謝物的波峰，例如 NAA、Cho、Cr、乳酸。 ^horska^','腦腫瘤、膿瘍與代謝疾病 ^oz,horska^','框要避開頭皮脂肪、骨頭與鼻竇，先確認基線與線寬再判讀。 ^cecil^','mrs'],
map:['定量圖（T1／T2／T2* mapping）','每個像素直接給出 T1、T2 或 T2* 的毫秒值，不只是亮暗。 ^messroghli^','心肌纖維化、水腫與鐵沉積 ^messroghli^','數值隨機型與序列改變，要用自己院內的參考值。 ^messroghli^','cardiac'],
lge:['心肌延遲顯影（Late gadolinium enhancement，LGE）','打顯影劑至少 10 分鐘後，把正常心肌調成黑色再收；疤痕會亮。 ^kellman,kramer^','心肌梗塞、心肌炎與心肌病 ^mahrholdt,satoh^','TI 選錯，正常心肌不會全黑。 ^kellman^','cardiac'],
star:['T2* 加權 gradient echo','沒有 180° refocusing 的 GRE，出血、鐵與鈣化會變黑，而且看起來比實際大。 ^chavhan,greenberg^','微出血與陳舊出血 ^greenberg^','敏感度不如 SWI ^x^；空氣與骨頭旁有黑洞。 ^chavhan^','echo'],
mrcp:['磁振膽胰管攝影（MRCP）','極長 TE 的重 T2 影像，只剩靜止的液體是亮的。 ^chavhanm^','膽管與胰管的結石、狹窄 ^x^','腸液會重疊；小結石要看薄片，不要只看投影。 ^x^','sequence'],
cema:['顯影血管攝影（Contrast-enhanced MRA，CE-MRA）','打顯影劑後，趁動脈最亮時收 3D T1。 ^biglands^','頸動脈、主動脈與周邊血管 ^x^','太早或太晚收，血管會有亮邊或靜脈干擾。 ^biglands^','flow'],
fm:['磁場圖（Field map）','量測磁場哪裡不均，用來校正 EPI 變形，不是診斷用影像。 ^x^','校正功能性影像與擴散影像的變形 ^x^','不用判讀，但缺了它後處理可能做不了。 ^x^','gradient'],
w:['只寫了加權方式','名稱只寫出加權與方向，沒有寫序列種類。T2 與質子密度最常見的是 TSE；T1 可能是 SE、TSE 或 GRE。 ^x^','見下方的加權說明','要知道實際序列，請看機台參數頁或掃描協定。 ^x^','contrast']
};
/* 加權：亮暗怎麼看 */
const SW = {
T1:['T1 加權','亮：脂肪、含釓顯影劑、亞急性出血。暗：水、腦脊髓液、多數病灶。 ^ridgway,ginat^'],
T2:['T2 加權','亮：水、水腫、多數病灶。暗：纖維、皮質骨、含鐵病灶。 ^ridgway,pooley^'],
PD:['質子密度加權','灰質略亮於白質，液體中等亮。加上 fat suppression 時，水腫與軟骨、半月板病灶較明顯。 ^ridgway,grande^'],
'T2*':['T2* 加權','出血、鐵、鈣化與空氣旁都暗。 ^chavhan^']
};
/* 修飾詞：fat suppression 與加速，附在主序列後面 */
const SM = [
[/\b(?:spair|aspir)\b/,'Adiabatic inversion fat suppression','SPAIR fat suppression'],[/\bspir\b/,'Chemical fat saturation','SPIR fat suppression'],[/\b(?:proset|water ?exc\w*|we|pasta)\b/,'Water excitation','只 excite 水'],[/\b(?:fs|fatsat|fat ?sat|chem ?sat|h ?sinc|msoft|fatsup)\b/,'Chemical fat saturation','Fat suppression'],
[/\b(?:sms|mb\d?|multiband|hyperband)\b/,'','Simultaneous multislice（SMS）'],[/\b(?:cs|hypersense|compressed)\b/,'','壓縮感知'],[/\b(?:grappa|asset|arc|sense|ipat|pat\d?|p[234]|caipi\w*|speeder)\b/,'','平行造影'],[/\b(?:trig|triggered|rt|nav|navi|pace|resp)\b/,'','呼吸觸發或導航'],[/\b(?:bh|breath ?hold)\b/,'','閉氣'],[/\b(?:db|black ?blood|dark ?blood)\b/,'','黑血']
];
/* 主序列規則：由上往下，第一個符合的為準 */
const SR = [
[/\b(?:dose report|screen ?(?:save|shot)\w*|prog ?bar|^results?$|not diagnostic|processed images?|exam summary|phoenix\w*)\b/,'rep'],[/\bt1 ?mpr\b|\bmpr ?ns\b/,'Magnetization-prepared 3D T1 GRE'],
[/\b(?:smart ?prep\w*|bolus ?tra[ck]k?\w*|care ?bolus|test ?bolus|bolus ?timing|fluoro ?trig\w*)\b/,'bol2'],
[/\b(?:cal|calib\w*|ref (?:head|body|spine|neck|knee|breast|scan)|(?:sense|coronal|sagittal|axial|coil) ref|reference scan|shim\w*|b1 ?map\w*|prescan|coilsens\w*)\b/,'cal'],
[/\b(?:symri|magic|mdme|synthetic|synt[12]\w*|qalas)\b/,'syn'],[/\b(?:cest|apt\w?|amide)\b/,'cest'],[/\b(?:neuromelanin|nm ?mri)\b/,'nm'],
[/\b(?:r?r?(?:el)?(?:cbv|cbf|mtt)\w*|ttp|tmax|pbp|gbp)\b/,'pmap'],[/\b(?:fractional ?anisotropy|col ?fa|colou?r ?fa|cfa)\b|^(?!.*\b(?:tr|te|ti|nex|nsa|fov|thk|slice|angle)\b).*\bfa$/,'fa'],
[/\b(?:localizer|localiser|loc|scout|survey|3 ?plane?|3 ?pl|plan scan|scanogram|aahead\w*|autoalign|smartbrain)\b/,'loc'],
[/\b(?:field ?map\w*|field|b0 ?map\w*)\b/,'fm'],[/\b(?:e?adc|apparent diffusion|dadc|adcmap)\b/,'adc'],[/\b(?:subtraction|sub|subtracted)\b/,'sub'],[/\bmip\w*\b/,'mip'],[/\b(?:mpr|reformat\w*|cpr)\b/,'mpr'],
[/\b(?:svs|csi|mrs|mrsi|press|steam|probe|spectro\w*|spectra)\b/,'mrs'],
[/\b(?:p?c?asl|pasl|casl|arterial spin)\b/,'Arterial spin labeling (ASL)'],[/\b(?:dce|ktrans|perm)\b/,'dce'],[/\b(?:dsc|perf\w*|pwi)\b/,'dsc'],[/\b(?:bold|fmri|resting)\b/,'bold'],
[/\b(?:dti|mddw|tensor|tracto\w*|\d\d ?dir\w*)\b/,'dti'],
[/\b(?:tgse|haste|blade|tse|fse|ssfse)\b.*\b(?:dwi|diff\w*)\b|\b(?:dwi|diff\w*)\b.*\b(?:tgse|haste|blade|tse|fse)\b/,'Turbo gradient spin echo (TGSE / GRASE)'],
[/\b(?:resolve|muse|rs ?epi|fase dwi|radar dwi|propeller dwi|segmented)\b/,'Segmented / low-distortion DWI'],[/\b(?:zoomit|focus|rfov|zoom diff\w*|zoom dwi)\b/,'Reduced-FOV DWI'],[/\b(?:dwibs|reveal|body vision|wb ?dwi|whole body d\w+)\b/,'Whole-body DWI'],
[/\bep2d ?pace\b/,'bold'],[/\b(?:(?:s|d|e|iso|ss)?dwi\w*|diff\w*|ep2d|edwi|trace\w*|b ?(?:50|100|400|500|600|800|1000|1400|1500|2000))\b/,'EPI diffusion-weighted imaging (DWI)'],
[/\b(?:se ?epi|epi ?se)\b/,'Spin-echo EPI'],[/\b(?:(?:gre?|ffe|tfe|fe|sg) ?epi|epi ?(?:gre|ffe)|epifi)\b/,'Gradient-echo EPI'],
[/\b(?:mag|pha|filtered phase|magnitude|phase) ?images?\b|\bfiltered ?phase\b/,'phs'],
[/\b(?:swi\w*|swan|swip|fsbb|bsi|qsm|suscept\w*)\b/,'Susceptibility-weighted imaging (SWI)'],
[/\b(?:de ?tfl|tfl ?psir|psir ?tfl|lge|de ?mri|delayed?|late ?enh\w*|psir (?:sa|2ch|4ch|lax))\b/,'lge'],[/\b(?:molli\w*|shmolli|myomaps?|mapit|t1 ?rho|relaxometry|cartigram|t[12]\*? ?map\w*|\w*mapping)\b/,'map'],
[/\b(?:liverlab|ideal ?iq|m?dixon ?quant|pdff|r2\*?|q ?dixon)\b/,'Liver fat and iron quantification'],[/\b(?:mre|elasto\w*|mr ?touch)\b/,'MR elastography'],
[/\bmrcp\w*\b/,'mrcp'],
[/\b(?:twist ?vibe|disco|4d ?thrive|grasp\w*)\b/,'High temporal resolution dynamic 3D'],[/\b(?:starvibe|star ?vibe|vane|vanexd|3d ?vane\w*|radial ?vibe)\b/,'Free-breathing radial 3D T1 GRE'],
[/\b(?:tricks\w*|twist|4d ?trak|trak|drks|traq|treats)\b/,'Time-resolved contrast-enhanced MRA'],[/\b(?:native ?space|delta ?flow|trance|fbi)\b/,'Non-contrast MRA: gated TSE subtraction'],[/\b(?:native\w*|inflow ?ir|time ?slip|b ?trance|vasc|qiss)\b/,'Non-contrast MRA: inflow bSSFP'],
[/\binhance ?velocity\b|\b(?:3d ?pca|phase ?shift)\b/,'Phase contrast (PC)'],[/\b(?:s?tof\w*|inhance|s?3di ?mc\w*)\b/,'Time of flight (TOF)'],[/\b(?:pc|pca|phase ?contrast|venc\w*|flow ?quant\w*|4d ?flow|pcmra|csf ?flow)\b/,'Phase contrast (PC)'],[/\b(?:fl3d ?ce|ce ?mra|mra|angio\w*|care ?bolus)\b/,'cema'],
[/\b(?:dir|double ?ir|dual ?ir)\b/,'Double inversion recovery (DIR)'],[/\b(?:flair\w*|dark ?fluid|darkfluid|fastflair)\b/,'Fluid-attenuated inversion recovery (FLAIR)'],[/\b(?:stir\w*|tirm|faststir)\b/,'Short-tau inversion recovery (STIR)'],[/\b(?:psir|real ?ir|true ?ir|tir)\b/,'True (real) inversion recovery'],
[/\b(?:psif|trsg)\b/,'Time-reversed SSFP (PSIF)'],[/\b(?:multi ?echo ?se|multi ?se|me ?se|msme|se ?mc)\b/,'Multi-echo spin echo'],
[/\b(?:ciss|ci3d|fiesta ?c|pbsg)\b/,'Dual-excitation bSSFP'],[/\b(?:dess|de3d)\b/,'Double-echo steady state (DESS)'],[/\b(?:medic|merge|m ?ffe|me2d|me3d|adage|cosmic)\b/,'Multi-echo combined T2* GRE'],
[/\b(?:trufi\w*|true ?fisp|tfi2d|tfi3d|tf2d|fiesta|s?b ?ffe|s?b ?tfe|balanced|ssfp|bssfp|basg|cine\w*)\b/,'Balanced steady-state free precession (bSSFP)'],
[/\b(?:fisp|grass)\b/,'Steady-state GRE (FISP / GRASS)'],
[/\b(?:vibrant\w*|views|bliss|radiance)\b/,'Dynamic 3D breast GRE'],
[/\b(?:vibe|thrive|e ?thrive|lava|fl3d|quick ?3d|tigre)\b.*\b(?:dixon|flex)\b|\b(?:dixon|mdixon)\b.*\b(?:vibe|thrive|lava|fl3d|ffe|gre|3d)\b|\bmdixon\b(?!.*\btse\b)|\b(?:lava ?flex|wfs)\b/,'Dixon 3D GRE'],
[/\b(?:mprage|mp2rage|bravo|3d ?t1 ?tfe|t1w? ?3d ?tfe|t1w? ?tfe|3d ?tfe|tfl3d|tfl|ir ?f?spgr|fastfe ?3d|fspgr ?3d|ir ?tfe|3d ?f?spgr)\b/,'Magnetization-prepared 3D T1 GRE'],
[/\b(?:vibe|e ?thrive|thrive|lava\w*|fl3d|quick ?3d|tigre)\b/,'3D fat-suppressed spoiled GRE'],
[/\b(?:mavric\w*|semac|advanced ?warp|o ?mar ?xd)\b/,'Metal artifact reduction, through-plane'],[/\b(?:warp|vat|o ?mar)\b/,'Metal artifact reduction, in-plane'],
[/\b(?:o?zteo?|silent|silenz|petra|ute|mute|pianissimo)\b/,'Ultrashort / zero TE silent 3D'],
[/\b(?:f?blade|prop|propeller|multivane|mvxd|jet|radar)\b/,'Rotating-blade k-space'],
[/\b(?:t2\*|t2 ?star|hemo|t2w? ?\w* ?(?:fl2d|gre|ffe))\b|t2\*/,'star'],
[/\b(?:space|spc|cube|vista|isofse|3d ?view|brainview|spineview|fase3d|mvox|3d ?tse|3d ?fse|tse3d)\b/,'Volumetric (3D) TSE'],[/\b(?:haste|ssfse|ssh|sshtse|single ?shot|fase)\b/,'Single-shot TSE'],[/\b(?:restore|rst|frfse|drive)\b/,'Driven-equilibrium TSE'],[/\b(?:tgse|grase)\b/,'Turbo gradient spin echo (TGSE / GRASE)'],
[/\b(?:dixon|mdixon|ideal|flex|wfop|fatsep)\b/,'Dixon TSE'],
[/\b(?:turbo ?flash|tfl2d|fgre|fast ?spgr|fmpspgr|fast ?fe|tfe)\b/,'Ultrafast GRE'],
[/\b(?:flash|fl2d|f?spgr|t1w? ?ffe|mpspgr|rssg|rf ?spoiled\w*|spoiled|t1w? ?(?:gre|fe)|in ?(?:and|&)? ?opp\w*|in ?out|iop|in ?phase|out ?phase|opp\w*|dual ?echo)\b/,'2D spoiled GRE'],
[/\b(?:t?ir|fir)\b/,'Inversion recovery (IR)'],
[/\b(?:black ?blood|dark ?blood|bb|db)\b/,'bb'],[/\b(?:\w?tse|f?fse|(?:turbo|fast) ?se|fastse|tse2d)\b/,'Turbo / fast spin echo (TSE / FSE)'],[/\bse\b/,'Spin echo (SE)'],[/\b(?:gre|ffe|sarge|gradient ?echo)\b/,'gre'],
[/\b(?:arterial|art|portal|pv|venous|late|early|delay\w*|dyn\w*|hbp|hepatobiliary|(?:10|15|20|30) ?min)\b/,'phase']
];
/* 文字清理：統一分隔符號，並修正常見的辨識錯字（l/1/i、2/z、0/o…） */
const VOC = 'localizer scout survey flair stir tirm mprage mp2rage bravo vibe starvibe thrive lava space cube vista haste ssfse restore frfse propeller blade multivane resolve zoomit focus trace diff ep2d dwi adc swi swan swip medic merge trufi fiesta ciss dess tof twist tricks disco dixon mdixon ideal spair spir fatsat asl pcasl tse fse spgr fspgr flash fl2d fl3d tfl3d tfe ffe sag cor tra axial sagittal coronal fluid dark perf silenz petra warp semac mavric grappa sense post pre t1 t2 pd t1w t2w pdw fs 2d 3d'.split(' ');
const shape = s => s.replace(/[il1|!]/g, 'i').replace(/[z2]/g, 'z').replace(/[o0]/g, 'o').replace(/[s5$]/g, 's').replace(/[b8]/g, 'b').replace(/rn/g, 'm').replace(/[gq9]/g, 'g'), VS2 = new Map(VOC.map(v => [shape(v), v]));
const near = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] == b[i]) i++; const x = a.slice(i), y = b.slice(i); return x.slice(1) == y.slice(1) || x.slice(1) == y || x == y.slice(1); };
const word = w => { if (VOC.includes(w) || KNOWN.has(w)) return w; const s = shape(w), v = VS2.get(s); if (v && !(/^\d+$/.test(w) && w.length > 2)) return v; if (w.length > 4 && !/\d/.test(w)) for (const c of VOC) if (c.length > 4 && c[0] == w[0] && near(s, shape(c))) return c; return w; };
function clean(raw) { let s = raw.toLowerCase().replace(/[‐–—−]/g, '-').replace(/t\s?2\s?[*＊°'"”]/g, 't2* ').replace(/\(?\+\s?c\b\)?|\bc\s?\+/g, ' post ').replace(/[^a-z0-9*.+&=|!$]+/g, ' ').trim(); const P = []; s = s.replace(/\b(tr|te|ti|fa)\s?[:=]?\s?(\d+(?:\.\d+)?)/g, (m, k, v) => { P.push([k.toUpperCase(), v]); return ' '; });
  s = s.split(/\s+/).filter(Boolean).map(w => w == 't2*' ? w : word(w.replace(/^[.=|!]+|[.=|!]+$/g, ''))).join(' '); s = s.replace(/^12(?= [a-z])/, 't2').replace(/^11(?= [a-z])/, 't1').replace(/^t[1il]{2}w?\b/, 't1w').replace(/\bst([12]w)\b/g, 't$1'); return { s, P }; }
/* 名稱字典：對照表五家廠牌的名稱、英文通名與其他寫法。整行相同時直接採用；規則都不中時，再找行內有沒有這些名稱。同名多義的（SKIP）交給規則 */
const nk = x => x.toLowerCase().replace(/[^a-z0-9*]+/g, ' ').trim(), DIC = new Map(), SKIP = new Set(['ssfp', 'ffe', 'gre', 'sarge', 't2 ffe', 'edwi', 'epi perf', 'ps', 'pc', 'ir', 'tigre', 'fatsep', 'focus', 'distance factor', 'cs']);
{ const add = (n, k) => { n = nk(n); if (n.length > 1 && !SKIP.has(n) && !DIC.has(n)) DIC.set(n, k); }; VEN.slice(0, 8).forEach(v => v[1].forEach(r => { add(r[0], r[0]); add(r[0].replace(/\(.*?\)/g, ''), r[0]); r.slice(4).forEach(c => c.split('／').forEach(n => n.split(/[（）]/).forEach(m => add(m, r[0])))); })); Object.entries(VALT).forEach(([k, v]) => v.replace(/（.*?）/g, '').split('、').forEach(n => add(n, k)));
  [['super fase', 'Single-shot TSE'], ['superfase', 'Single-shot TSE'], ['fse ada', 'Single-shot TSE'], ['multi cho ms', 'Multi-echo spin echo'], ['multi echo ms', 'Multi-echo spin echo'], ['irm', 'Inversion recovery (IR)'], ['turboir', 'Inversion recovery (IR)'], ['turbo ir', 'Inversion recovery (IR)'], ['ge', 'gre'], ['fe', 'gre'], ['phase contrast', 'Phase contrast (PC)'], ['wats', 'Water excitation'], ['watsf', 'Water excitation'], ['watsc', 'Water excitation'], ['kwic', 'High temporal resolution dynamic 3D'], ['black blood', 'bb'], ['ps', 'Phase contrast (PC)']].forEach(([n, k]) => DIC.set(n, k)); }
const DLONG = [...DIC.keys()].filter(n => n.length > 3 || n == 'wats').sort((a, b) => b.length - a.length), inDic = n => DIC.get(DLONG.find(d => (' ' + n + ' ').includes(' ' + d + ' ')));
const KNOWN = new Set([...DIC.keys()].join(' ').split(' ').concat('track field fields images image reference dynamic arterial portal venous delay delayed phase blood black perfusion weighted mapping results screen report processed calibration head neck spine brain knee liver'.split(' ')));
/* 一行文字 → 序列；認不出來回傳 null */
function readLine(raw) { const { s, P } = clean(raw); if (!s) return null; const raw1 = nk(raw), exact = DIC.get(raw1), hit = SR.find(r => r[0].test(s)); let w = /\bt2\*/.test(s) ? 'T2*' : /\bt1\w?\b/.test(s) ? 'T1' : /\bt2\w?\b/.test(s) ? 'T2' : /\bpdw?\b/.test(s) ? 'PD' : ''; let k = exact || hit?.[1]; if (!k || k == 'phase') { const d = inDic(raw1) || inDic(s); /* 只有 fat suppression 或加速名稱、但寫了加權的，仍以加權為主 */ if (d && !(w && /fat sat|fat supp|Water exc|Parallel|multislice|Compressed/.test(d))) k = d; }
  const plane = /\b(?:tra|ax|axial|axi|trans\w*)\b/.test(s) ? '軸向' : /\b(?:sag|sagittal|sagital)\b/.test(s) ? '矢狀' : /\b(?:cor|coronal)\b/.test(s) ? '冠狀' : /\b(?:obl\w*)\b/.test(s) ? '斜切' : '';
  if (k == 'Spin echo (SE)' && !w && !exact && (/\d/.test(s) || !/\b(?:tra|ax|axial|sag\w*|cor\w*)\b/.test(s))) k = ''; if (k == 'gre' && w == 'T1') k = '2D spoiled GRE'; if (!k) { if (!w || !plane && !/\b(?:w|fs|post|t[12]w|pdw)\b/.test(s) && s.split(' ').length > 3) return null; k = 'w'; }
  if (/flair|tirm|stir/.test(s) && w == 'T2') w = ''; if (/^(loc|adc|mrs|map|fm|mip|mpr|sub|Suscept|Dual-exc|Balanced|Double-echo|EPI diff|Segmented|Reduced|Whole|Time of|Phase)/.test(k)) w = ''; if (k == 'Multi-echo combined T2* GRE') w = 'T2*';
  const post = /\b(?:post|gd|km|ce|gad\w*|contrast|enh\w*)\b/.test(s) && !/\b(?:non|no|without|wo)\b/.test(s) && !['dce', 'cema'].includes(k), pre = /\bpre\b/.test(s), b = [...s.matchAll(/\bb ?=? ?(\d{1,4})\b/g)].map(m => m[1]), mods = SM.filter(m => m[0].test(s) && m[1] != k); if (mods.filter(m => /suppression/i.test(m[2])).length > 1) mods.splice(mods.findIndex(m => m[2] == 'Fat suppression'), 1);
  return { raw: raw.trim(), k, w, tags: [w && SW[w][0], plane, /\b(?:3d|\w*3d)\b/.test(s) && '3D', post ? '顯影後' : pre ? '顯影前' : '', b.length && 'b = ' + b.join('、'), ...mods.map(m => m[2]), P.length && P.map(p => p.join(' ')).join('、')].filter(Boolean), mods: mods.map(m => m[1]).filter(Boolean) }; }
const readText = t => { const out = [], miss = []; for (const l of t.split(/\n/)) { if (l.trim().length < 2) continue; const parts = l.split(/\s{3,}|\t|[;；、]/).filter(x => x.trim().length > 1), R = parts.map(readLine), ok = R.filter(Boolean); if (ok.length) out.push(...ok); else if (/[a-z]{2}/i.test(l)) miss.push(l.trim()); } return { out, miss }; };
/* 影像前處理：放大、轉灰階，再做兩個版本，辨識後合併。[0] 整張統一調整，適合照片；[1] 逐區去底色，抓得到反白的選取列 */
async function prep(file) { const b = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => null); if (!b) throw Error('open'); const k = Math.min(b.width < 1400 ? 2.4 : b.width < 2200 ? 1.6 : 1, 4200 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, c.width, c.height); b.close?.();
  const d = x.getImageData(0, 0, c.width, c.height), a = d.data, W = c.width, H = c.height, tw = 48, th = 16, tx = Math.ceil(W / tw), ty = Math.ceil(H / th), g = new Uint8Array(W * H), h = new Uint16Array(tx * ty * 16), B = new Float32Array(tx * ty); /* 每個小區塊取最常見的灰階當底色，只留下和底色的差距；深底、淺底、反白的選取列都變成白底黑字 */
  const at = i => ((i / W | 0) / th | 0) * tx + ((i % W) / tw | 0); for (let i = 0; i < g.length; i++) { const v = g[i] = .3 * a[i * 4] + .59 * a[i * 4 + 1] + .11 * a[i * 4 + 2]; h[at(i) * 16 + (v >> 4)]++; }
  for (let t = 0; t < B.length; t++) { let m = 0; for (let k = 1; k < 16; k++) if (h[t * 16 + k] > h[t * 16 + m]) m = k; B[t] = m * 16 + 8; } const M = new Float32Array(B.length), dark = Float32Array.from(B).sort()[B.length >> 1] < 118; for (let i = 0; i < g.length; i++) { const t = at(i), v = Math.abs(g[i] - B[t]); if (v > M[t]) M[t] = v; }
  const c0 = document.createElement('canvas'); c0.width = W; c0.height = H; { const d0 = new ImageData(W, H), p = d0.data; for (let i = 0; i < g.length; i++) { p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = Math.max(0, Math.min(255, ((dark ? 255 - g[i] : g[i]) - 128) * 1.35 + 140)); p[i * 4 + 3] = 255; } c0.getContext('2d').putImageData(d0, 0, 0); }
  for (let i = 0; i < g.length; i++) { const t = at(i), o = M[t] < 34 ? 255 : 255 - Math.min(1, Math.max(0, Math.abs(g[i] - B[t]) - 12) / (M[t] * .8)) * 255; a[i * 4] = a[i * 4 + 1] = a[i * 4 + 2] = o; } x.putImageData(d, 0, 0); return [c0, c]; }
/* 取出每行文字與位置；第二次辨識只補第一次沒認出的位置 */
const linesOf = d => (d.blocks || []).flatMap(b => b.paragraphs).flatMap(p => p.lines).map(l => ({ t: l.text.trim(), x: l.bbox.x0, y: (l.bbox.y0 + l.bbox.y1) / 2, h: l.bbox.y1 - l.bbox.y0 })).filter(l => l.t);
function merge(a, b) { const ok = l => readText(l.t).out.length, A = a.filter(ok), hit = l => A.some(m => Math.abs(m.y - l.y) < Math.max(m.h, l.h) * .6 && Math.abs(m.x - l.x) < m.h * 12); return [...a, ...b.filter(l => ok(l) && !hit(l))].sort((p, q) => Math.abs(p.y - q.y) < Math.max(p.h, q.h) * .5 ? p.x - q.x : p.y - q.y); }
let ocrW; const ocrBase = new URL('ocr/', document.baseURI).href;
async function ocr(say) { if (!window.Tesseract) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = ocrBase + 'tesseract.min.js'; s.onload = ok; s.onerror = () => { s.remove(); no(Error('load')); }; document.head.append(s); });
  ocr.say = say; return ocrW ??= Tesseract.createWorker('eng', 1, { workerPath: ocrBase + 'worker.min.js', corePath: ocrBase.replace(/\/$/, ''), langPath: ocrBase.replace(/\/$/, ''), workerBlobURL: false, logger: m => ocr.say?.(m) }).then(async w => { await w.setParameters({ tessedit_pageseg_mode: '11', preserve_interword_spaces: '1' }); return w; }).catch(e => { ocrW = null; throw e; }); }
const SEX = 'localizer\nt2_tirm_tra_dark-fluid\nt2_tse_tra\nt1_tse_sag\nresolve_trace_b1000_tra\nresolve_ADC\nt2_swi3d_tra\nTOF_fl3d_tra\nep2d_perf\nt1_mprage_sag_iso +C';
let $, main, cite, srefs, terms, english, byId, newRefs;
function scanPage(app) { ({ $, main, cite, srefs, terms, english, byId, newRefs } = app);
  main.innerHTML = `<div class="head"><h1>截圖解讀</h1><p>上傳掃描協定或影像清單的截圖，會認出每個序列的名稱，並說明它是什麼、常用來看什麼。</p></div>
  <section class="card scan"><label class="drop"><input type="file" id="sf" accept="image/*" multiple><b>選擇截圖</b><span>可一次選多張，也可以拍機台螢幕</span></label><p class="priv">截圖只在你的裝置上處理，不會上傳，也不會儲存。仍建議先裁掉病人姓名與病歷號。</p><div class="thumbs" hidden></div><div class="prog" hidden><p role="status"></p><progress max="1" value="0"></progress></div>
  <label class="lb" for="st"><span>或直接輸入序列名稱，一行一個</span></label><textarea id="st" rows="5" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="t2_tse_tra\nAx T2 FLAIR\nT1W_3D_TFE"></textarea><div class="sbtn"><button type="button" class="act" id="sgo">解讀</button><button type="button" class="act alt" id="sex">試試範例</button><button type="button" class="act alt" id="scl">清除</button></div></section><div class="sout"></div>`;
  const ta = $('#st'), prog = $('.prog'), st = prog.firstChild, bar = $('progress'), th = $('.thumbs'), out = $('.sout'); let urls = [];
  const show = scroll => { const { out: L, miss } = readText(ta.value); if (!ta.value.trim()) { out.innerHTML = ''; return; } scanOut(out, L, miss); if (scroll) out.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
  const run = async files => { files = [...files].filter(f => f.type.startsWith('image/')); if (!files.length) return; urls.forEach(URL.revokeObjectURL); urls = files.map(f => URL.createObjectURL(f)); th.hidden = false; th.innerHTML = urls.map((u, i) => `<img src="${u}" alt="第 ${i + 1} 張截圖">`).join(''); prog.hidden = false; bar.value = 0; st.textContent = '準備文字辨識，第一次使用約需下載 7 MB…'; const T = [];
    try { let n = 0, half = 0; const w = await ocr(m => { if (!prog.isConnected) return; if (m.status == 'recognizing text') { st.textContent = `辨識中：第 ${n + 1}／${files.length} 張`; bar.value = (n + (half + m.progress) / 2) / files.length; } }); for (const f of files) { const cs = await prep(f), R = []; for (const c of cs) { half = R.length; R.push(linesOf((await w.recognize(c, {}, { text: true, blocks: true })).data)); c.width = 0; } T.push(merge(...R).map(l => l.t).join('\n')); n++; } if (!prog.isConnected) return; const { out: L, miss } = readText(T.join('\n')); /* 只把認得的行放進文字框，避免病人資料留在畫面 */ ta.value = L.map(x => x.raw).join('\n'); prog.hidden = true; if (L.length) { scanOut(out, L, miss, true); out.scrollIntoView({ block: 'start' }); } else scanOut(out, [], miss, true); }
    catch (e) { prog.hidden = false; bar.value = 0; st.textContent = e.message == 'open' ? '這個檔案打不開，請改用 JPG 或 PNG 截圖。' : '文字辨識沒有啟動，請確認網路後再選一次；也可以直接在下面輸入序列名稱。'; } };
  $('#sf').onchange = e => { run(e.target.files); e.target.value = ''; }; $('#sgo').onclick = () => show(1); $('#sex').onclick = () => { ta.value = SEX; show(1); }; $('#scl').onclick = () => { ta.value = ''; out.innerHTML = ''; th.innerHTML = ''; th.hidden = prog.hidden = true; urls.forEach(URL.revokeObjectURL); urls = []; ta.focus(); };
  const drop = $('.scan'); drop.ondragover = e => e.preventDefault(); drop.ondrop = e => { e.preventDefault(); run(e.dataTransfer.files); }; ta.onpaste = e => { if (e.clipboardData.files.length) { e.preventDefault(); run(e.clipboardData.files); } };
}
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), VROW = Object.fromEntries(VEN.flatMap(v => v[1].map(r => [r[0], r])));
/* 一種序列的資料：[名稱, 介紹, 用途, 注意, 章節, 名稱來源] */
const sinfo = k => SX[k] ? [...SX[k], ''] : [k, SD[k], VROW[k][1], VROW[k][2], VROW[k][3], VS[k] || VS0];
function scanOut(box, L, miss, pic) {
  const seen = new Set(); L = L.filter(x => { const k = x.raw.toLowerCase().replace(/\s+/g, ' '); return !seen.has(k) && seen.add(k); }); const G = new Map(); L.forEach(x => G.set(x.k, [...G.get(x.k) || [], x])); newRefs();
  const strip = s => s.replace(/\s?\^[a-z,]+\^/g, '').replace(/<[^>]+>/g, ''), W = [...new Set(L.map(x => x.w).filter(Boolean))];
  const missed = miss.length ? pic ? `<p class="mu">${miss.length} 行沒有認出來。</p><details class="ms"><summary>看看略過了哪些文字</summary><p class="mu">若有序列名稱被讀錯，點一下放進上面的文字框，改好再按「解讀」。</p><div class="cs">${miss.map(m => `<button type="button" class="chp" data-add="${esc(m)}">${esc(m)}</button>`).join('')}</div></details>` : `<p class="mu">認不出來：${miss.map(esc).join('、')}。請檢查拼字，或到<a href="#vendors">序列對照</a>搜尋。</p>` : '';
  if (!L.length) { box.innerHTML = `<section class="card"><h2>沒有認出序列名稱</h2><p>請確認截圖裡有序列名稱的文字，而且字夠清楚。只有影像、沒有文字的截圖無法判斷。</p>${pic ? '' : missed}</section>`; return; }
  box.innerHTML = `<section class="card"><h2>認出 ${L.length} 個序列</h2><p class="mu">名稱由程式比對，請和原圖核對；看錯的字可以在上面修改後再解讀。</p><div class="slist">${L.map(x => `<button type="button" data-s="k${[...G.keys()].indexOf(x.k)}"><code>${esc(x.raw)}</code><b>${sinfo(x.k)[0]}</b>${x.tags.length ? `<small>${x.tags.join('・')}</small>` : ''}</button>`).join('')}</div>${missed}<button type="button" class="ghost" id="scp">複製結果</button></section>
  ${[...G].map(([k, xs], i) => { const [n, d, u, c, ch, src] = sinfo(k); return `<section class="card sq" id="k${i}"><h2>${n}${src ? cite(' ^' + src + '^') : ''}</h2><p class="snm">${xs.map(x => `<code>${esc(x.raw)}</code>`).join('')}</p><p>${cite(d)}</p><p><b>常用來看</b>${cite(u)}</p>${c ? `<p><b>注意</b>${cite(c)}</p>` : ''}${[...new Set(xs.map(x => x.w).filter(Boolean))].map(w => `<p><b>${SW[w][0]}</b>${cite(SW[w][1])}</p>`).join('')}<a class="more" href="#${ch}">詳見：${byId(ch).t} ›</a></section>`; }).join('')}
  ${[...new Set(L.flatMap(x => x.mods))].filter(k => !G.has(k)).map(k => { const [n, d, , c] = sinfo(k); return `<section class="card sq"><h2>${n}</h2><p class="mu">搭配使用的 fat suppression 方式，不是獨立序列。</p><p>${cite(d)}</p><p><b>注意</b>${cite(c)}</p></section>`; }).join('')}<section class="card">${srefs()}<p class="mu" style="margin-top:12px">標「編」的是編者整理，還沒有找到文獻。各廠牌與各院命名不同，請以機台參數為準。</p></section>`;
  box.querySelectorAll('.sq').forEach(s => { terms([s]); const u = new Set(), q = new Set(); s.querySelectorAll('p:not(.snm)').forEach(p => english(p, u, q)); });
  $('#scp').onclick = async e => { const t = L.map(x => { const [n, d, u] = sinfo(x.k); return `${x.raw}\n${n}${x.tags.length ? '（' + x.tags.join('、') + '）' : ''}\n${strip(d)}\n常用來看：${strip(u)}`; }).join('\n\n'); try { await navigator.clipboard.writeText(t); e.target.textContent = '已複製'; } catch { e.target.textContent = '無法複製'; } setTimeout(() => e.target.isConnected && (e.target.textContent = '複製結果'), 2000); };
}
addEventListener('click', e => { const b = e.target.closest('[data-add]'), t = document.querySelector('#st'); if (!b || !t) return; t.value = (t.value.trim() + '\n' + b.dataset.add).trim(); b.remove(); t.focus(); t.scrollTop = t.scrollHeight; });
return Object.assign(scanPage, { readLine, readText, sinfo });
})();
