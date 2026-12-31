/* 各廠牌序列名稱對照。欄位：[通用名稱, 常用來看什麼, 認影像與注意, 章節, Siemens, GE, Philips, Canon, Fujifilm（原 Hitachi）]；空字串＝來源未列 */
const VENDORS = ['Siemens', 'GE', 'Philips', 'Canon', 'Fujifilm'];
const VSRC = [['Siemens Healthineers：MRI Acronyms, Cross-Vendor Comparison', 'https://marketing.webassets.siemens-healthineers.com/7c27289490b774c4/7494aa896362/siemens-healthineers_mri_mri-acronyms_cross-vendor-comparison_v2.pdf'], ['mrimaster：MRI Cross Vendor Terminology', 'https://mrimaster.com/mri-acronyms/']];
const VEN = [
['自旋回波家族', [
['自旋回波 SE', '骨髓與腦部 T1、顯影後 T1', '對比單純、磁化率影響小；慢，現多由 TSE 取代', 'echo', 'SE', 'SE', 'SE', 'SE', 'SE'],
['快速自旋回波 TSE／FSE', '全身 T2、PD：水腫、腫瘤、韌帶、半月板、椎間盤', '脂肪偏亮，找骨髓水腫要加抑脂', 'sequence', 'TSE', 'FSE', 'TSE', 'FSE（FastSE）', 'FSE（FastSE）'],
['單次激發 TSE', 'MRCP、胎兒、腸道、無法閉氣或躁動的病人', '單張不到一秒；邊緣較糊、小病灶對比差', 'sequence', 'HASTE', 'SSFSE（Single-Shot FSE）', 'SSh-TSE', 'FASE', 'Single-Shot FSE'],
['3D TSE（可變翻轉角）', '內耳與顱神經、3D FLAIR、血管壁、3D MRCP、關節', '薄片可任意重組；血管呈黑色，可看管壁', 'sequence', 'SPACE', 'CUBE', 'VISTA', 'FASE3D／mVox', 'isoFSE'],
['TSE 加 90° 回復脈衝', '脊椎、內耳、關節液：在較短 TR 讓液體更亮', '腦脊髓液亮而時間短', 'sequence', 'RESTORE', 'FRFSE', 'DRIVE', 'T2 Plus FSE', 'Driven Equilibrium'],
['TGSE／GRASE', '不易變形的 DWI（膽脂瘤）、3D MRCP、ASL 讀取', '介於 TSE 與 EPI 之間', 'sequence', 'TGSE', '', 'GRASE', 'Hybrid EPI', '']]],
['反轉回復家族', [
['短 TI：STIR', '骨髓水腫、全脊椎轉移、臂神經叢、金屬旁、大視野', '抑脂均勻；不能用於顯影後', 'contrast', 'STIR／TIRM', 'STIR', 'STIR', 'FastSTIR', 'STIR'],
['長 TI：FLAIR', '多發性硬化、腦室旁病灶、皮質病灶、蛛網膜下腔異常、癲癇', '腦脊髓液黑；腦溝變亮不一定是出血', 'contrast', 'FLAIR／TIRM Dark Fluid', 'FLAIR', 'FLAIR', 'FastFLAIR', 'FLAIR'],
['雙反轉 DIR', '皮質與近皮質的脫髓鞘病灶、局部皮質發育不良', '同時抑制腦脊髓液與白質；訊號低', 'contrast', 'DIR SPACE', 'CUBE DIR', 'Dual IR-TSE', '', ''],
['真實反轉回復', '灰白質界線、髓鞘化、海馬迴硬化', '保留訊號正負號，T1 對比強', 'contrast', 'True IR', '', 'Real IR', 'Real IR', 'Real IR']]],
['梯度回波：T1 與解剖', [
['擾相 GRE（2D）', '腹部同／反相位、動態顯影、動脈期', '液體黑；血管亮', 'sequence', 'FLASH', 'SPGR', 'T1-FFE', 'T1-FFE', 'RF Spoiled SARGE'],
['磁化準備 3D T1', '腦部薄片解剖、癲癇、萎縮測量、導航；顯影後腦轉移', '灰白質對比好；血管也亮，小轉移要和血管區分', 'contrast', 'MPRAGE', 'BRAVO', '3D TFE', 'FastFE 3D', 'MPRAGE'],
['3D 擾相 GRE 加抑脂', '肝、胰、腎動態顯影；乳房、骨盆顯影；肺結節', '一次閉氣掃完；動脈期時機最重要', 'sequence', 'VIBE', 'LAVA', 'THRIVE', 'Quick 3D', 'TIGRE'],
['放射狀 3D T1（自由呼吸）', '無法閉氣者、小兒腹部、頸部與眼眶顯影', '移動變成條紋而非鬼影', 'artifact', 'StarVIBE', '', '3D VANE XD', '', ''],
['高時間解析動態 3D', '肝動脈多期、前列腺與乳房灌流', '共用外圍 k 空間，速度快', 'kspace', 'TWIST-VIBE', 'DISCO', '4D THRIVE', '', ''],
['乳房雙側高解析動態', '乳癌偵測與範圍、顯影動力曲線', '抑脂不均會誤判顯影', 'fat', 'VIEWS', 'VIBRANT', 'BLISS', 'RADIANCE', 'TIGRE']]],
['梯度回波：穩態與 T2*', [
['平衡穩態 bSSFP', '心臟電影、胎兒、腸道、膽道、不打藥看血管', '液體與血都亮；磁場不均時出現黑帶', 'cardiac', 'TrueFISP', 'FIESTA', 'bFFE（Balanced FFE）', 'True SSFP', 'BASG'],
['雙激發 bSSFP', '內耳、內聽道、三叉神經血管壓迫、脊髓腔囊腫', '重 T2、薄片；神經為黑線', 'sequence', 'CISS', 'FIESTA-C', '', '', 'PBSG'],
['雙回波穩態 DESS', '膝關節軟骨與形態測量', '關節液亮、軟骨中等', 'sequence', 'DESS', '', '', '', ''],
['多回波合併 T2* GRE', '頸椎神經孔與椎間盤、脊髓灰白質、軟骨', '骨刺與椎間盤分得清；會高估狹窄', 'echo', 'MEDIC', 'MERGE', 'mFFE', '', 'ADAGE'],
['磁化率加權 SWI', '微出血、靜脈血栓、海綿狀血管瘤、中央靜脈徵象、鈣化', '看相位分辨鈣與血', 'swi', 'SWI', 'SWAN', 'SWIp', 'FSBB', 'BSI']]],
['擴散', [
['EPI 擴散 DWI', '急性中風、膿瘍、淋巴瘤、膽脂瘤、各部位腫瘤', '一定配 ADC 圖；顱底與腸氣旁變形', 'diffusion', 'DWI', 'DWI', 'DWI', 'DWI', 'DWI'],
['分段／低變形擴散', '顱底、膽脂瘤、乳房、前列腺、脊髓', '變形少，時間較長', 'diffusion', 'RESOLVE', 'MUSE／PROPELLER DWI', '分段 EPI DWI', 'FASE DWI', 'RADAR DWI'],
['小視野擴散', '前列腺、脊髓、胰臟、子宮', '只激發目標區，解析度高', 'diffusion', 'ZOOMit', 'FOCUS', 'Zoom Diffusion', '', ''],
['全身擴散', '淋巴瘤、骨髓瘤、骨轉移的分期與追蹤', '反白顯示像 PET；正常淋巴結、脾也亮', 'diffusion', 'REVEAL', 'eDWI', 'DWIBS', 'Body Vision', '']]],
['血管', [
['時間飛越 TOF', '顱內動脈狹窄與動脈瘤、頸動脈', '慢流會消失；亮血栓像血流', 'flow', 'TOF', 'TOF／Inhance Inflow', 'TOF', 'TOF', 'TOF'],
['相位對比 PC', '靜脈竇、流速與流量、腦脊髓液流動', 'VENC 要設對', 'flow', 'PC', 'PC／Inhance Velocity', 'PC', 'PS（Phase Shift）', 'PC'],
['時間解析顯影 MRA', '動靜脈畸形、廔管、下肢動脈、透析通路', '不必抓時機；犧牲部分空間解析度', 'flow', 'TWIST', 'TRICKS', '4D-TRAK', 'DRKS', 'TRAQ'],
['不打藥 MRA（TSE 類）', '下肢、手足動脈；腎功能不全者', '靠收縮與舒張期相減；心律不整會失敗', 'flow', 'NATIVE-SPACE', 'Inhance DeltaFlow', 'TRANCE', 'FBI', ''],
['不打藥 MRA（bSSFP 類）', '腎動脈、肝動脈與門靜脈', '呼吸觸發；依賴流入', 'flow', 'NATIVE-TrueFISP', 'Inhance Inflow IR', 'B-TRANCE', 'Time-SLIP', 'VASC'],
['動脈自旋標記 ASL', '中風與側枝循環、癲癇、失智、動靜脈分流；不打藥看灌流', '血管亮點代表到得晚', 'perfusion', 'ASL', 'ASL', 'ASL', 'ASL', 'ASL']]],
['脂肪抑制與定量', [
['化學飽和', '顯影後 T1、膝踝 PD', '怕磁場不均', 'fat', 'FatSat', 'ChemSat／FatSat', 'SPIR（混合型）', 'MSOFT', 'H-Sinc'],
['絕熱反轉抑脂', '3T 腹部與乳房、DWI', '不怕 B₁ 不均，仍怕 B₀ 不均', 'fat', 'SPAIR', 'ASPIR', 'SPAIR', 'SPAIR', ''],
['水激發', '軟骨、關節 GRE', '只激發水，時間短', 'fat', 'Water Excitation', 'Water Excitation', 'ProSet', 'PASTA', 'Water Excitation'],
['Dixon（TSE）', '頸部、脊椎、手足、金屬旁顯影', '一次得到四組影像；注意水脂互換', 'fat', 'Dixon TSE', 'IDEAL', 'mDixon TSE', 'WFOP', 'FatSep'],
['Dixon（3D GRE）', '肝、腎上腺、骨髓、乳房', '同時得到同／反相位', 'fat', 'Dixon VIBE', 'LAVA-Flex', 'mDixon', 'WFS', 'FatSep'],
['脂肪與鐵定量', '脂肪肝分級、肝鐵沉積', '報質子密度脂肪分率與 R2*', 'fat', 'LiverLab', 'IDEAL-IQ', 'mDixon Quant', '', ''],
['磁振彈性造影', '肝纖維化分期', '鐵沉積時容易失敗', 'relax', 'Elastography', 'MR-Touch', 'Elastography', '', '']]],
['移動、金屬與加速', [
['旋轉葉片 k 空間', '躁動病人腦部、肩關節、肝 T2', '減少鬼影；可能有條紋', 'kspace', 'BLADE', 'PROPELLER', 'MultiVane', 'JET', 'RADAR'],
['金屬假影（平面內校正）', '螺釘、固定板旁軟組織', '以 VAT 與高頻寬為主', 'artifact', 'WARP', '', 'O-MAR', 'VAT', 'VAT'],
['金屬假影（含層間校正）', '人工關節旁骨溶解、感染、假腫瘤', '時間長；搭配 STIR', 'artifact', 'Advanced WARP（SEMAC）', 'MAVRIC SL', 'O-MAR XD', '', ''],
['平行造影（影像域）', '縮短閉氣、減少 EPI 變形', 'FOV 太小時中央殘影', 'parallel', 'mSENSE', 'ASSET', 'SENSE', 'SPEEDER', 'RAPID'],
['平行造影（k 空間）', '同上；較能容忍小 FOV', '自動校正線', 'parallel', 'GRAPPA', 'ARC', '', '', 'k-RAPID'],
['多切片同時激發', '多方向 DWI、功能性影像', '切片間洩漏', 'parallel', 'SMS', 'HyperBand', 'MultiBand SENSE', 'MultiBand SPEEDER', ''],
['壓縮感知', '3D MRCP、TOF、動態肝臟、心臟電影', '過度加速會變平滑', 'kspace', 'Compressed Sensing', 'HyperSense', 'Compressed SENSE', 'Compressed SPEEDER', 'IP-RAPID'],
['零回波／極安靜 3D', '小兒腦部、骨皮質、肺', '噪音極低；短 T2 組織也有訊號', 'safety', 'PETRA', 'SILENZ', '', '', '']]],
['參數名稱', [
['回波列長度', '決定 TSE 速度與模糊', '愈長愈快、愈糊', 'sequence', 'Turbo Factor', 'ETL', 'TSE／Turbo Factor', 'ETL', 'Echo Factor'],
['平均次數', '提高訊雜比', '訊雜比 ∝ √次數', 'tradeoff', 'Averages', 'NEX', 'NSA', 'NAQ', 'NSA'],
['接收頻寬', '化學位移、金屬假影、訊雜比', '單位不同：不可直接比數字', 'tradeoff', 'Hz/pixel', '±kHz', '水脂位移（像素）', '', ''],
['切片間距', '層間干擾與漏掃', 'Siemens 用厚度的百分比', 'gradient', 'Distance Factor（%）', 'Spacing／Gap', 'Gap', 'Gap', 'Slice Interval'],
['預飽和帶', '壓低血流或腹壁移動', '放在流入側', 'flow', 'Sat Region', 'SAT', 'REST', 'Presat', 'Presat'],
['流動補償', '減少血流與腦脊髓液鬼影', '最短 TE 會變長', 'gradient', 'GMR／Flow Comp', 'Flow Comp', 'Flow Comp', 'FC', 'GR']]]
];
