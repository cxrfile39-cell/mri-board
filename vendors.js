/* 各廠牌序列名稱對照。欄位：[英文通用名稱, 常用來看什麼, 認影像與注意, 章節, Siemens, GE, Philips, Canon, Fujifilm（原 Hitachi）]；空字串＝來源未列 */
const VENDORS = ['Siemens', 'GE', 'Philips', 'Canon', 'Fujifilm'];
/* 名稱的來源；沒列在這裡的用預設 */
const VS0 = 'siemens,mrimaster', VS = { 'Free-breathing radial 3D T1 GRE':'siemens,academy', 'High temporal resolution dynamic 3D':'siemens,academy', 'Segmented / low-distortion DWI':'mrimaster,academy', 'Whole-body DWI':'siemens', 'Chemical fat saturation':'siemens', 'Adiabatic inversion fat suppression':'siemens', 'Water excitation':'siemens', 'Fat & iron quantification':'mrimaster', 'MR elastography':'mrimaster,academy', 'Simultaneous multislice (SMS)':'siemens', 'Compressed sensing':'siemens', 'Metal artifact reduction, through-plane':'siemens,mrimaster', 'Receiver bandwidth':'mrimaster', 'Signal averages':'mrimaster', 'Slice gap':'mrimaster', 'Presaturation band':'mrimaster', 'Flow compensation':'mrimaster', '3D TSE with variable flip angle':'siemens,academy' };
const VEN = [
['Spin echo family', [
['Spin echo (SE)', '骨髓與腦部 T1、顯影後 T1', '對比單純、磁化率影響小；慢，現多由 TSE 取代', 'echo', 'SE', 'SE', 'SE', 'SE', 'SE'],
['Turbo / fast spin echo (TSE / FSE)', '全身 T2、PD：水腫、腫瘤、韌帶、半月板、椎間盤', '脂肪偏亮 ^henkelman^，找骨髓水腫要加抑脂', 'sequence', 'TSE', 'FSE', 'TSE', 'FSE（FastSE）', 'FSE（FastSE）'],
['Single-shot TSE', 'MRCP ^chavhanm^、胎兒 ^levine^、腸道、無法閉氣或躁動的病人', '單張不到一秒；邊緣較糊、小病灶對比差', 'sequence', 'HASTE', 'SSFSE', 'SSh-TSE', 'FASE', 'Single-Shot FSE'],
['3D TSE with variable flip angle', '內耳與顱神經、3D FLAIR ^wattjes^、血管壁 ^mandell^、3D MRCP、關節', '薄片可任意重組；血管呈黑色，可看管壁', 'sequence', 'SPACE', 'CUBE', 'VISTA', 'FASE3D／mVox', 'isoFSE'],
['TSE with 90° flip-back pulse', '脊椎、內耳、關節液：在較短 TR 讓液體更亮', '腦脊髓液亮而時間短', 'sequence', 'RESTORE', 'FRFSE', 'DRIVE', 'T2 Plus FSE', 'Driven Equilibrium'],
['Turbo gradient spin echo (TGSE / GRASE)', '不易變形的 DWI（膽脂瘤）、3D MRCP、ASL 讀取', '介於 TSE 與 EPI 之間', 'sequence', 'TGSE', '', 'GRASE', 'Hybrid EPI', '']]],
['Inversion recovery family', [
['Short-tau inversion recovery (STIR)', '骨髓水腫、全脊椎轉移、臂神經叢、金屬旁 ^hargreaves^、大視野 ^grande^', '抑脂均勻；不能用於顯影後 ^grande^', 'contrast', 'STIR／TIRM', 'STIR', 'STIR', 'FastSTIR', 'STIR'],
['Fluid-attenuated inversion recovery (FLAIR)', '多發性硬化 ^wattjes^、腦室旁病灶、皮質病灶、蛛網膜下腔異常、癲癇', '腦脊髓液黑；腦溝變亮不一定是出血 ^stuckey^', 'contrast', 'FLAIR／TIRM Dark Fluid', 'FLAIR', 'FLAIR', 'FastFLAIR', 'FLAIR'],
['Double inversion recovery (DIR)', '皮質與近皮質的脫髓鞘病灶 ^favaretto^、局部皮質發育不良', '同時抑制腦脊髓液與白質；訊號低。單用仍會漏掉多數皮質病灶，搭配 PSIR 較好 ^favaretto^', 'contrast', 'DIR SPACE', 'CUBE DIR', 'Dual IR-TSE', '', ''],
['True (real) inversion recovery', '灰白質界線、髓鞘化、海馬迴硬化', '保留訊號正負號，T1 對比強', 'contrast', 'True IR', '', 'Real IR', 'Real IR', 'Real IR']]],
['Gradient echo: T1 & anatomy', [
['2D spoiled GRE', '腹部同／反相位 ^grande^、動態顯影、動脈期', '液體黑；血管亮', 'sequence', 'FLASH', 'SPGR', 'T1-FFE', 'T1-FFE', 'RF Spoiled SARGE'],
['Magnetization-prepared 3D T1 GRE', '腦部薄片解剖、癲癇、萎縮測量、導航；顯影後腦轉移 ^kaufmann^', '灰白質對比好；血管也亮，小轉移要和血管區分 ^kaufmann^', 'contrast', 'MPRAGE', 'BRAVO', '3D TFE', 'FastFE 3D', 'MPRAGE'],
['3D fat-suppressed spoiled GRE', '肝、胰、腎動態顯影；乳房、骨盆顯影；肺結節', '一次閉氣掃完；動脈期時機最重要', 'sequence', 'VIBE', 'LAVA', 'THRIVE', 'Quick 3D', 'TIGRE'],
['Free-breathing radial 3D T1 GRE', '無法閉氣者 ^fujinaga^、小兒腹部 ^shin^、頸部與眼眶顯影', '移動變成條紋而非鬼影 ^feng^', 'artifact', 'StarVIBE', '', '3D VANE XD', '', ''],
['High temporal resolution dynamic 3D', '肝動脈多期、前列腺與乳房灌流', '共用外圍 k 空間，速度快', 'kspace', 'TWIST-VIBE', 'DISCO', '4D THRIVE', '', ''],
['High-resolution bilateral breast imaging', '乳癌偵測與範圍 ^mann^、顯影動力曲線', '抑脂不均會誤判顯影', 'fat', 'VIEWS', 'VIBRANT', 'BLISS', 'RADIANCE', 'TIGRE']]],
['Gradient echo: steady state & T2*', [
['Balanced steady-state free precession (bSSFP)', '心臟電影 ^kramer^、胎兒、腸道、膽道、不打藥看血管 ^miyazaki^', '液體與血都亮；磁場不均時出現黑帶 ^ridgway,huang^', 'cardiac', 'TrueFISP', 'FIESTA', 'bFFE（Balanced FFE）', 'True SSFP', 'BASG'],
['Dual-excitation bSSFP', '顱神經腦池段 ^sheth^、內耳、內聽道、三叉神經血管壓迫、脊髓腔囊腫', '重 T2、薄片；神經為黑線', 'sequence', 'CISS', 'FIESTA-C', '', '', 'PBSG'],
['Double-echo steady state (DESS)', '膝關節軟骨與形態測量 ^eckstein^', '關節液亮、軟骨中等', 'sequence', 'DESS', '', '', '', ''],
['Multi-echo combined T2* GRE', '頸椎神經孔與椎間盤、頸髓灰白質 ^asiri^、頸髓多發性硬化 ^whitem^、軟骨', '骨刺與椎間盤分得清；會高估狹窄', 'echo', 'MEDIC', 'MERGE', 'mFFE', '', 'ADAGE'],
['Susceptibility-weighted imaging (SWI)', '微出血 ^greenberg^、靜脈血栓、海綿狀血管瘤、中央靜脈徵象 ^sati^、鈣化', '看相位分辨鈣與血 ^haller,haacke^', 'swi', 'SWI', 'SWAN', 'SWIp', 'FSBB', 'BSI']]],
['Diffusion', [
['EPI diffusion-weighted imaging (DWI)', '急性中風 ^thomalla^、膿瘍 ^xu^、淋巴瘤、膽脂瘤、各部位腫瘤', '一定配 ADC 圖；顱底與腸氣旁變形 ^lebihan^', 'diffusion', 'DWI', 'DWI', 'DWI', 'DWI', 'DWI'],
['Segmented / low-distortion DWI', '乳房 ^song^、顱底、膽脂瘤、前列腺、脊髓', '變形少，時間較長', 'diffusion', 'RESOLVE', 'MUSE／PROPELLER DWI', 'Segmented EPI DWI', 'FASE DWI', 'RADAR DWI'],
['Reduced-FOV DWI', '前列腺 ^hu^、脊髓、胰臟、子宮', '只激發目標區，解析度高', 'diffusion', 'ZOOMit', 'FOCUS', 'Zoom Diffusion', '', ''],
['Whole-body DWI', '淋巴瘤 ^toledano^、骨髓瘤、骨轉移的分期與追蹤', '反白顯示像 PET；正常淋巴結、脾也亮', 'diffusion', 'REVEAL', 'eDWI', 'DWIBS', 'Body Vision', '']]],
['Angiography & perfusion', [
['Time of flight (TOF)', '顱內動脈狹窄與動脈瘤、頸動脈', '依賴流入 ^miyazaki^，慢流會消失；亮血栓像血流', 'flow', 'TOF', 'TOF／Inhance Inflow', 'TOF', 'TOF', 'TOF'],
['Phase contrast (PC)', '靜脈竇、流速與流量 ^nayak^、腦脊髓液流動', 'VENC 用不反折的最低值 ^kramer^', 'flow', 'PC', 'PC／Inhance Velocity', 'PC', 'PS（Phase Shift）', 'PC'],
['Time-resolved contrast-enhanced MRA', '頭頸動靜脈畸形 ^razek^、顱內病灶的血流時序 ^zou^、廔管、下肢動脈、透析通路', '不必抓時機；犧牲部分空間解析度', 'flow', 'TWIST', 'TRICKS', '4D-TRAK', 'DRKS', 'TRAQ'],
['Non-contrast MRA, TSE-based', '下肢、手足動脈；腎功能不全者', '靠收縮與舒張期相減 ^miyazaki^；心律不整會失敗', 'flow', 'NATIVE-SPACE', 'Inhance DeltaFlow', 'TRANCE', 'FBI', ''],
['Non-contrast MRA, bSSFP-based', '腎動脈、肝動脈與門靜脈 ^miyazaki^', '呼吸觸發；依賴流入', 'flow', 'NATIVE-TrueFISP', 'Inhance Inflow IR', 'B-TRANCE', 'Time-SLIP', 'VASC'],
['Arterial spin labeling (ASL)', '中風與側枝循環、癲癇、失智、動靜脈分流 ^alsop^；不打藥看灌流', '血管亮點代表到得晚 ^alsop,amuk^', 'perfusion', 'ASL', 'ASL', 'ASL', 'ASL', 'ASL']]],
['Fat suppression & quantification', [
['Chemical fat saturation', '顯影後 T1、膝踝 PD ^grande^', '怕磁場不均 ^grande^', 'fat', 'FatSat', 'ChemSat／FatSat', 'SPIR', 'MSOFT', 'H-Sinc'],
['Adiabatic inversion fat suppression', '3T 腹部與乳房、DWI', '不怕 B₁ 不均，仍怕 B₀ 不均 ^grande^', 'fat', 'SPAIR', 'ASPIR', 'SPAIR', 'SPAIR', ''],
['Water excitation', '軟骨、關節 GRE ^grande^', '只激發水，時間短', 'fat', 'Water Excitation', 'Water Excitation', 'ProSet', 'PASTA', 'Water Excitation'],
['Dixon TSE', '頸部、脊椎、手足 ^grande^、金屬旁顯影 ^hargreaves^', '一次得到四組影像 ^ma,eggers^；注意水脂互換 ^grande^', 'fat', 'Dixon TSE', 'IDEAL', 'mDixon TSE', 'WFOP', 'FatSep'],
['Dixon 3D GRE', '肝、腎上腺 ^platzek^、骨髓 ^suh^、乳房', '同時得到同／反相位', 'fat', 'Dixon VIBE', 'LAVA-Flex', 'mDixon', 'WFS', 'FatSep'],
['Fat & iron quantification', '脂肪肝分級 ^yokoo^、肝鐵沉積 ^chavhan^', '報質子密度脂肪分率與 R2*', 'fat', 'LiverLab', 'IDEAL-IQ', 'mDixon Quant', '', ''],
['MR elastography', '肝纖維化分期 ^jang^', '鐵沉積時容易失敗', 'relax', 'Elastography', 'MR-Touch', 'Elastography', '', '']]],
['Motion, metal & acceleration', [
['Rotating-blade k-space', '躁動病人與兒童腦部 ^pipe,wichtmann^、肩關節、肝 T2', '減少鬼影；可能有條紋', 'kspace', 'BLADE', 'PROPELLER', 'MultiVane', 'JET', 'RADAR'],
['Metal artifact reduction, in-plane', '螺釘、固定板旁軟組織 ^hargreaves^', '以 VAT 與高頻寬為主', 'artifact', 'WARP', '', 'O-MAR', 'VAT', 'VAT'],
['Metal artifact reduction, through-plane', '人工關節旁骨溶解、感染、假腫瘤 ^hargreaves^', '時間長；搭配 STIR', 'artifact', 'Advanced WARP（SEMAC）', 'MAVRIC SL', 'O-MAR XD', '', ''],
['Parallel imaging, image domain', '縮短閉氣、減少 EPI 變形 ^glockner,huang^', 'FOV 太小或校正不符時有殘影 ^yanasak^', 'parallel', 'mSENSE', 'ASSET', 'SENSE', 'SPEEDER', 'RAPID'],
['Parallel imaging, k-space domain', '同上；較能容忍小 FOV', '自動校正線', 'parallel', 'GRAPPA', 'ARC', '', '', 'k-RAPID'],
['Simultaneous multislice (SMS)', '多方向 DWI、功能性影像 ^barth^', '切片間洩漏', 'parallel', 'SMS', 'HyperBand', 'MultiBand SENSE', 'MultiBand SPEEDER', ''],
['Compressed sensing', '3D MRCP ^feng^、TOF、動態肝臟、心臟電影', '過度加速會變平滑 ^feng^', 'kspace', 'Compressed Sensing', 'HyperSense', 'Compressed SENSE', 'Compressed SPEEDER', 'IP-RAPID'],
['Ultrashort / zero TE silent 3D', '小兒腦部、骨皮質、肺', '噪音極低；短 T2 組織也有訊號', 'safety', 'PETRA', 'SILENZ', '', '', '']]],
['Parameter names', [
['Echo train length', '決定 TSE 速度與模糊', '愈長愈快、愈糊', 'sequence', 'Turbo Factor', 'ETL', 'TSE／Turbo Factor', 'ETL', 'Echo Factor'],
['Signal averages', '提高訊雜比', '訊雜比 ∝ √次數', 'tradeoff', 'Averages', 'NEX', 'NSA', 'NAQ', 'NSA'],
['Receiver bandwidth', '化學位移 ^hood^、金屬假影 ^hargreaves^、訊雜比', '單位不同：不可直接比數字', 'tradeoff', 'Hz/pixel', '±kHz', 'Fat/water shift (pixel)', '', ''],
['Slice gap', '層間干擾與漏掃', 'Siemens 用厚度的百分比', 'gradient', 'Distance Factor（%）', 'Spacing／Gap', 'Gap', 'Gap', 'Slice Interval'],
['Presaturation band', '壓低血流或腹壁移動 ^huang^', '放在流入側 ^huang^', 'flow', 'Sat Region', 'SAT', 'REST', 'Presat', 'Presat'],
['Flow compensation', '減少血流與腦脊髓液鬼影 ^huang^', '最短 TE 會變長 ^huang^', 'gradient', 'GMR／Flow Comp', 'Flow Comp', 'Flow Comp', 'FC', 'GR']]]
];
