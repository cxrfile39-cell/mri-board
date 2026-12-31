/* 各廠牌序列名稱對照。欄位：[英文通用名稱, 常用來看什麼, 認影像與注意, 章節, Siemens, GE, Philips, Canon, Fujifilm（原 Hitachi）]；空字串＝來源未列 */
const VENDORS = ['Siemens', 'GE', 'Philips', 'Canon', 'Fujifilm'];
/* 名稱的來源；沒列在這裡的用預設 */
const VS0 = 'siemens,mrimaster', VS = { 'Multi-echo spin echo':'imaios', 'Inversion recovery (IR)':'siemens,imaios', 'Ultrafast GRE':'imaios', 'Steady-state GRE (FISP / GRASS)':'siemens,mrimaster', 'Time-reversed SSFP (PSIF)':'siemens,mrimaster', 'Spin-echo EPI':'imaios', 'Gradient-echo EPI':'imaios', 'Free-breathing radial 3D T1 GRE':'siemens,academy', 'High temporal resolution dynamic 3D':'siemens,academy', 'Segmented / low-distortion DWI':'siemens,mrimaster,academy', 'Whole-body DWI':'siemens', 'Chemical fat saturation':'siemens', 'Adiabatic inversion fat suppression':'siemens', 'Water excitation':'siemens', 'Liver fat and iron quantification':'siemens,mrimaster', 'MR elastography':'siemens,mrimaster,academy', 'Simultaneous multislice (SMS)':'siemens', 'Compressed sensing':'siemens', 'Metal artifact reduction, through-plane':'siemens,mrimaster', 'Receiver bandwidth':'siemens,mrimaster', 'Signal averages':'siemens,mrimaster', 'Slice gap':'siemens,mrimaster', 'Presaturation band':'siemens,mrimaster', 'Flow compensation':'siemens,mrimaster', 'Volumetric (3D) TSE':'siemens,academy' };
/* 其他寫法與較舊的名稱（IMAIOS 分類表），搜尋也找得到 */
const VALT = { 'Turbo / fast spin echo (TSE / FSE)':'Turbo SE、Fast SE', 'Single-shot TSE':'UFSE（Philips）、SSTSE（Siemens）、FSE-ADA（Hitachi）、DIET（Toshiba）', 'Short-tau inversion recovery (STIR)':'STIR TSE（Philips）、Turbo STIR（Siemens）、Fast STIR（GE、Hitachi、Toshiba）', 'Fluid-attenuated inversion recovery (FLAIR)':'FLAIR TSE（Philips）、Turbo FLAIR（Siemens）、Fast FLAIR（GE、Hitachi、Toshiba）', '2D spoiled GRE':'MPSPGR（GE）', 'Ultrafast GRE':'FMPSPGR（GE）', 'Magnetization-prepared 3D T1 GRE':'IR-TFE（Philips）、T1-TurboFLASH（Siemens）、IR-FSPGR（GE）', '3D fat-suppressed spoiled GRE':'FAME（GE）', 'Steady-state GRE (FISP / GRASS)':'MPGR（GE）' };
const VEN = [
['Spin echo family', [
['Spin echo (SE)', '脊椎骨髓 T1 ^marrow^、腦部顯影後 T1 ^kaufmann^', '對比單純、磁化率影響小 ^chavhan^；慢，現多由 TSE 取代 ^ridgway^', 'echo', 'SE', 'SE', 'SE', 'SE', 'SE'],
['Multi-echo spin echo', '一次得到 PD 與 T2、測量 T2 值 ^x^', '每個 TE 各成一張影像；TSE 則是把多個 echo 合成一張 ^x^', 'echo', 'Multi echo', 'SE', 'Multi SE', 'Multi echo', 'SE'],
['Turbo / fast spin echo (TSE / FSE)', '全身 T2、PD：腰椎 ^spinefse^與頸椎 ^cervfse^、半月板 ^menfse^、韌帶與肌肉骨骼水腫 ^grande^', '脂肪偏亮 ^henkelman^，找骨髓水腫要加 fat suppression', 'sequence', 'TSE', 'FSE', 'TSE', 'FSE（FastSE）', 'FSE（FastSE）'],
['Single-shot TSE', 'MRCP ^chavhanm^、胎兒 ^levine^、腸道 ^enterog^、躁動或未鎮靜的兒童 ^ssfseped,hastechild^', '單張很快；邊緣較糊，小病灶可能漏掉 ^hastechild^', 'sequence', 'HASTE', 'SSFSE', 'SSh-TSE', 'FASE', 'Single-Shot FSE'],
['Volumetric (3D) TSE', '內耳與小腦橋腦角 ^cistern^、3D FLAIR ^wattjes^、血管壁 ^mandell^、3D MRCP ^feng^、髖關節 ^hipthd^', '薄片可任意重組 ^spinefse^；1.5T 膝關節單用 3D 看半月板與軟骨，準確度較 2D 低 ^kneethd^', 'sequence', 'SPACE', 'CUBE', 'VISTA', 'FASE3D／mVox', 'isoFSE'],
['Driven-equilibrium TSE', '腦脊髓液包圍的顱神經、其他充滿液體的構造 ^drivet^', '掃描時間較短，腦脊髓液流動假影較少 ^drivet^', 'sequence', 'RESTORE', 'FRFSE', 'DRIVE', 'T2 Plus FSE', 'Driven Equilibrium'],
['Turbo gradient spin echo (TGSE / GRASE)', '膽脂瘤 DWI ^tgse^、單次閉氣 3D MRCP ^grase^、ASL 讀取 ^alsop^', 'DWI 變形少，但整體訊號偏低 ^tgse^', 'sequence', 'TGSE', '', 'GRASE', 'Hybrid EPI', '']]],
['Inversion recovery family', [
['Inversion recovery (IR)', '依 TI 分成 STIR、FLAIR 等 ^x^', '每次都要等 TI，所以比較慢 ^x^', 'contrast', 'IR／TIR', 'IR／FSE-IR', 'IR-TSE', 'IR／Fast IR', 'IR／FIR'],
['Short-tau inversion recovery (STIR)', '骨髓水腫、臂神經叢、大視野 ^grande^、脊椎轉移 ^vertstir^、金屬旁 ^hargreaves^', 'Fat suppression 均勻；不能用於顯影後 ^grande^', 'contrast', 'STIR／TIRM', 'STIR', 'STIR', 'FastSTIR', 'STIR'],
['Fluid-attenuated inversion recovery (FLAIR)', '多發性硬化的腦室旁與皮質病灶 ^wattjes^、蛛網膜下腔異常 ^stuckey^、癲癇 ^epimri^', '腦脊髓液黑 ^kaufmann^；腦溝變亮不一定是出血 ^stuckey^', 'contrast', 'FLAIR／TIRM Dark Fluid', 'FLAIR', 'FLAIR', 'FastFLAIR', 'FLAIR'],
['Double inversion recovery (DIR)', '皮質與近皮質的脫髓鞘病灶 ^favaretto^、局部皮質發育不良 ^fcddir^', '同時抑制腦脊髓液與白質；訊號低。單用仍會漏掉多數皮質病灶，搭配 PSIR 較好 ^favaretto^', 'contrast', 'DIR SPACE', 'CUBE DIR', 'Dual IR-TSE', 'Double IR', ''],
['True (real) inversion recovery', '海馬迴硬化 ^mtsir^、嬰兒髓鞘化 ^psirinf^、灰白質界線 ^x^', '保留訊號正負號 ^kellman^，T1 對比強 ^x^', 'contrast', 'True IR', '', 'Real IR', 'Real IR', 'Real IR']]],
['Gradient echo: T1 & anatomy', [
['2D spoiled GRE', '腹部同／反相位 ^merkle,adam^、快速 T1 與動態顯影 ^rapidgre^', 'T1 加權，液體黑 ^ridgway^', 'sequence', 'FLASH', 'SPGR', 'T1-FFE', 'T1-FFE', 'RF Spoiled SARGE（RSSG）'],
['Ultrafast GRE', '心肌首次通過灌流、快速動態 ^x^', '單獨用時對比弱，常先加 inversion ^x^', 'sequence', 'TurboFLASH', 'Fast SPGR／FGRE', 'TFE', 'Fast FE', 'SARGE'],
['Magnetization-prepared 3D T1 GRE', '腦部薄片解剖與萎縮測量 ^adni^、癲癇 ^epimri,fcddir^、顯影後腦轉移 ^kaufmann^', '灰白質對比好；血管也亮，小轉移要和血管區分 ^kaufmann^', 'contrast', 'MPRAGE', 'BRAVO', '3D TFE', 'FastFE 3D', 'MPRAGE'],
['3D fat-suppressed spoiled GRE', '肝動態顯影 ^vibeliv^、其他腹部器官 ^vibeabd^、乳房 ^dixonbr^、肺結節 ^vibelung^、骨盆 ^x^', '一次閉氣掃完；動脈期時機最重要 ^vibeliv^。肺結節仍以 CT 較準 ^vibelung^', 'sequence', 'VIBE', 'LAVA', 'THRIVE', 'Quick 3D', 'TIGRE'],
['Free-breathing radial 3D T1 GRE', '無法閉氣者 ^fujinaga^、小兒腹部 ^shin^、頸部 ^vibeneck^與眼眶 ^vibeorb^顯影', '移動變成條紋而非鬼影 ^feng^', 'artifact', 'StarVIBE', '', '3D VANE XD', '', ''],
['High temporal resolution dynamic 3D', '肝動脈多期 ^multiart^、前列腺 ^prosdce^與乳房 ^ufbreast^的動態顯影', '共用外圍 k 空間以加快速度；共用時移動假影可能較多 ^multiart^', 'kspace', 'TWIST-VIBE', 'DISCO', '4D THRIVE', '', ''],
['Dynamic 3D breast GRE', '乳癌偵測與範圍 ^mann^、乳房切除後追蹤 ^x^', 'Fat suppression 不均會誤判顯影 ^harvey^', 'fat', 'VIEWS', 'VIBRANT', 'BLISS', 'RADIANCE', 'TIGRE']]],
['Gradient echo: steady state & T2*', [
['Steady-state GRE (FISP / GRASS)', '早期的快速 GRE；現在較少單獨使用 ^x^', '液體偏亮 ^x^；和 TrueFISP 不同，只有部分 gradient 歸零 ^x^', 'sequence', 'FISP', 'GRASS', 'FFE', 'SSFP', 'Rephased SARGE'],
['Time-reversed SSFP (PSIF)', '重 T2 對比；腦脊髓液流動 ^x^', '對流動與移動很敏感 ^x^；GE 把它叫 SSFP，不要和 bSSFP 混淆 ^siemens^', 'sequence', 'PSIF', 'SSFP', 'T2-FFE', '', 'TRSG'],
['Balanced steady-state free precession (bSSFP)', '心臟電影 ^kramer^、胎兒心臟與血管 ^fetal^、腸道與膽道 ^bssfpab^、不打藥看血管 ^miyazaki^', '液體與血都亮；磁場不均時出現黑帶 ^ridgway,huang^', 'cardiac', 'TrueFISP', 'FIESTA', 'bFFE（Balanced FFE）', 'True SSFP', 'BASG'],
['Dual-excitation bSSFP', '顱神經腦池段與內聽道 ^sheth^、三叉神經血管壓迫 ^trigem^、內耳 ^x^、脊髓腔囊腫 ^x^', '重 T2、薄片；神經為黑線 ^sheth^', 'sequence', 'CISS', 'FIESTA-C', '', '', 'PBSG'],
['Double-echo steady state (DESS)', '膝關節軟骨與形態測量 ^eckstein^', '關節液亮、軟骨中等 ^x^', 'sequence', 'DESS', '', '', '', ''],
['Multi-echo combined T2* GRE', '頸髓灰白質 ^asiri^、頸髓多發性硬化 ^whitem^、頸椎神經孔 ^cervgre^', '磁化率與移動會影響神經孔判讀，TE 要短 ^cervgre^', 'echo', 'MEDIC', 'MERGE', 'mFFE', '', 'ADAGE'],
['Susceptibility-weighted imaging (SWI)', '微出血 ^greenberg^、腦靜脈血栓 ^cvtswi^、海綿狀血管瘤 ^ccmswi^、中央靜脈徵象 ^sati^、鈣化 ^calcswi^', '看相位分辨鈣與血 ^haller,haacke^', 'swi', 'SWI', 'SWAN', 'SWIp', 'FSBB', 'BSI']]],
['Diffusion', [
['Spin-echo EPI', 'DWI 與 DTI 的基本架構 ^x^', '對磁場不均敏感，會變形 ^huang^', 'sequence', 'EPI SE', 'SE EPI', 'SE-EPI', 'SE EPI', 'SE EPI'],
['EPI diffusion-weighted imaging (DWI)', '急性中風 ^thomalla^、膿瘍 ^xu^、淋巴瘤 ^wblymph^、各部位腫瘤 ^baliyan^', '一定配 ADC 圖 ^baliyan^；顱底與腸氣旁變形 ^lebihan^', 'diffusion', 'DWI', 'DWI', 'DWI', 'DWI', 'DWI'],
['Segmented / low-distortion DWI', '乳房 ^song^、顱底 ^skullrs^、膽脂瘤 ^choldwi^、前列腺 ^prosrs^', '變形少，時間較長 ^prosrs^', 'diffusion', 'RESOLVE', 'MUSE／PROPELLER DWI', 'Segmented EPI DWI', 'FASE DWI', 'RADAR DWI'],
['Reduced-FOV DWI', '前列腺 ^hu^、脊髓 ^cordfov^、胰臟 ^pancfov^、子宮內膜癌 ^endofov^', '只 excite 目標區，解析度高 ^cordfov^', 'diffusion', 'ZOOMit', 'FOCUS', 'Zoom Diffusion', '', ''],
['Whole-body DWI', '淋巴瘤 ^toledano^、骨髓瘤 ^wbmyel^、骨轉移 ^wbbone^的分期與追蹤', '反白顯示像 PET ^x^；正常淋巴結、脾也亮 ^chavhanp^', 'diffusion', 'REVEAL', 'eDWI', 'DWIBS', 'Body Vision', '']]],
['Angiography & perfusion', [
['Time of flight (TOF)', '顱內動脈瘤 ^aneumra^與狹窄 ^miyazaki^、頸動脈 ^carotof^', '依賴流入 ^miyazaki^，慢流會消失；頸動脈狹窄容易高估 ^carotof^；亮血栓像血流 ^bonneville^', 'flow', 'TOF', 'TOF／Inhance Inflow', 'TOF', 'TOF', 'TOF'],
['Phase contrast (PC)', '靜脈竇 ^pcmrv^、流速與流量 ^nayak^、腦脊髓液流動 ^csfpc^', 'VENC 用不反折的最低值 ^kramer^', 'flow', 'PC', 'PC／Inhance Velocity', 'PC', 'PS（Phase Shift）', 'PC'],
['Time-resolved contrast-enhanced MRA', '頭頸動靜脈畸形 ^razek^、硬腦膜廔管 ^davftr^、顱內病灶的血流時序 ^zou^、下肢動脈 ^legtr^、透析通路 ^dialtr^', '不必抓時機 ^x^；犧牲部分空間解析度 ^x^', 'flow', 'TWIST', 'TRICKS', '4D-TRAK', 'DRKS', 'TRAQ'],
['Non-contrast MRA: gated TSE subtraction', '下肢動脈 ^legfse^；不適合打顯影劑者 ^miyazaki^', '靠收縮與舒張期相減 ^miyazaki^；一項 3T 研究中，下肢診斷表現不如 QISS ^legfse^', 'flow', 'NATIVE-SPACE', 'Inhance DeltaFlow', 'TRANCE', 'FBI', ''],
['Non-contrast MRA: inflow bSSFP', '腎動脈、肝動脈與門靜脈 ^miyazaki^', '呼吸觸發；依賴流入 ^x^', 'flow', 'NATIVE-TrueFISP', 'Inhance Inflow IR', 'B-TRANCE', 'Time-SLIP', 'VASC'],
['Gradient-echo EPI', 'DSC 灌流 ^chavhan^與功能性影像 ^chavhan^', '對磁場不均最敏感，會變形 ^huang^', 'sequence', 'EPI Perf／EPIFI', 'GRE EPI', 'FFE-EPI／TFE-EPI', 'FE-EPI', 'SG-EPI'],
['Arterial spin labeling (ASL)', '中風與側枝循環、動靜脈分流 ^alsop^、癲癇 ^aslepi^、失智 ^asldem^', '血管亮點代表到得晚 ^alsop,amuk^', 'perfusion', 'ASL', 'ASL', 'ASL', 'ASL', 'ASL']]],
['Fat suppression & quantification', [
['Chemical fat saturation', '顯影後 T1、膝踝 PD ^grande^', '怕磁場不均 ^grande^', 'fat', 'FatSat', 'ChemSat／FatSat', 'SPIR', 'MSOFT', 'H-Sinc'],
['Adiabatic inversion fat suppression', '腹部 T2 ^spairab^、3T 乳房 DWI ^spairbr^', '不怕 B₁ 不均，仍怕 B₀ 不均 ^grande^', 'fat', 'SPAIR', 'ASPIR', 'SPAIR', 'SPAIR', ''],
['Water excitation', '軟骨、關節 GRE ^grande^', '只 excite 水，時間短 ^grande^', 'fat', 'Water Excitation', 'Water Excitation', 'ProSet', 'PASTA', 'Water Excitation'],
['Dixon TSE', '頸部、手足 ^grande^、脊椎與其他骨骼關節 ^dixonms^、金屬旁顯影 ^hargreaves^', '一次得到四組影像 ^ma,eggers^；注意水脂互換 ^grande^', 'fat', 'Dixon TSE', 'IDEAL', 'mDixon TSE', 'WFOP', 'FatSep'],
['Dixon 3D GRE', '肝 ^cassidy^、腎上腺 ^platzek^、骨髓 ^suh^、乳房 ^dixonbr^', '同時得到同／反相位 ^ma^', 'fat', 'Dixon VIBE', 'LAVA-Flex', 'mDixon', 'WFS', 'FatSep'],
['Liver fat and iron quantification', '脂肪肝分級 ^yokoo^、肝鐵沉積 ^chavhan^', '報質子密度脂肪分率 ^yokoo^與 R2* ^chavhan^', 'fat', 'LiverLab', 'IDEAL-IQ', 'mDixon Quant', '', ''],
['MR elastography', '肝纖維化分期 ^jang^', '鐵沉積、大量腹水與高 BMI 容易失敗 ^mrefail^', 'relax', 'Elastography', 'MR-Touch', 'Elastography', '', '']]],
['Motion, metal & acceleration', [
['Rotating-blade k-space', '躁動病人與兒童腦部 ^pipe,ssfseped^、肩關節 ^bladesh^、肝 T2 ^bladeliv^', '減少移動與搏動鬼影 ^bladesh^；可能有條紋 ^x^', 'kspace', 'BLADE', 'PROPELLER', 'MultiVane', 'JET', 'RADAR'],
['Metal artifact reduction, in-plane', '螺釘、固定板旁軟組織 ^hargreaves^', '以 VAT 與高頻寬為主 ^hargreaves^', 'artifact', 'WARP', '', 'O-MAR VAT', 'VAT', 'VAT'],
['Metal artifact reduction, through-plane', '人工關節旁骨溶解、感染、假腫瘤 ^hargreaves^', '時間長；搭配 STIR ^hargreaves^', 'artifact', 'Advanced WARP（SEMAC）', 'MAVRIC SL', 'O-MAR XD', '', ''],
['Parallel imaging, image domain', '縮短閉氣、減少 EPI 變形 ^glockner,huang^', 'FOV 太小或校正不符時有殘影 ^yanasak^', 'parallel', 'mSENSE', 'ASSET', 'SENSE', 'SPEEDER', 'RAPID'],
['Parallel imaging, k-space domain', '縮短閉氣、減少 EPI 變形 ^glockner,huang^；較能容忍小 FOV ^deshmane^', '掃描時順便收幾條自動校正線，用來推算沒收的線 ^deshmane^', 'parallel', 'GRAPPA', 'ARC', '', '', 'k-RAPID'],
['Simultaneous multislice (SMS)', '多方向 DWI、功能性影像 ^barth^', '切片間洩漏：一片的訊號混進另一片 ^barth,poser^', 'parallel', 'SMS', 'HyperBand', 'MultiBand SENSE', 'MultiBand SPEEDER', ''],
['Compressed sensing', '3D MRCP ^feng^、TOF ^cstof^、動態肝臟 ^csliver^、心臟電影 ^cscine^', '過度加速會變平滑 ^feng^', 'kspace', 'Compressed Sensing', 'HyperSense', 'Compressed SENSE', 'Compressed SPEEDER', 'IP-RAPID'],
['Ultrashort / zero TE silent 3D', '小兒骨骼 ^ztebone^、肺 ^ztelung^', '噪音較低；短 T2 組織也有訊號 ^ztelung^', 'safety', 'PETRA', 'SILENZ', '', 'mUTE 3D T1（Pianissimo Zen）', '']]],
['Parameter names', [
['Echo train length', '決定 TSE 速度與模糊 ^ridgway^', '愈長愈快、愈糊 ^deshmane^', 'sequence', 'Turbo Factor', 'ETL', 'TSE／Turbo Factor', 'ETL', 'Echo Factor'],
['Signal averages', '提高訊雜比 ^horska^', '訊雜比 ∝ √次數 ^horska^', 'tradeoff', 'Averages', 'NEX', 'NSA', 'NAQ', 'NSA'],
['Receiver bandwidth', '化學位移 ^hood^、金屬假影 ^hargreaves^、訊雜比 ^huang^', '單位不同：不可直接比數字 ^siemens^', 'tradeoff', 'Hz/pixel', '±kHz', 'Fat/water shift (pixel)', '', ''],
['Slice gap', '層間干擾 ^crosstalk^與漏掃', 'Siemens 用厚度的百分比 ^siemens^', 'gradient', 'Distance Factor（%）', 'Spacing／Gap', 'Gap', 'Gap', 'Slice Interval'],
['Presaturation band', '壓低血流或腹壁移動 ^huang^', '放在流入側 ^huang^', 'flow', 'Sat Region', 'SAT', 'REST', 'Presat', 'Presat'],
['Flow compensation', '減少血流與腦脊髓液鬼影 ^huang^', '最短 TE 會變長 ^x^', 'gradient', 'GMR／Flow Comp', 'Flow Comp', 'Flow Comp', 'FC', 'GR']]]
];
