/**
 * 中国展览指数报告｜展业侧面（20 大类 / 82 小类）
 *
 * 不进 A—Z 知识树编号。招展/统计用 id（如 6-FA / FA-26）；
 * 活动主题用 themeTags → 图书馆式学科码（「农业」而非「农业展」）。
 */
const EXPO_MAJORS = [
  { id: '1-BM', no: 1, abbr: 'BM', name: '建筑建材', themeTags: ['U1', 'U17', 'F3'] },
  { id: '2-CA', no: 2, abbr: 'CA', name: '文化艺术', themeTags: ['F0', 'G0', 'C41'] },
  { id: '3-CI', no: 3, abbr: 'CI', name: '化工', themeTags: ['E29', 'E25'] },
  { id: '4-CS', no: 4, abbr: 'CS', name: '商业服务', themeTags: ['D0', 'D3', 'D6'] },
  { id: '5-EP', no: 5, abbr: 'EP', name: '环保', themeTags: ['E47', 'E45'] },
  { id: '6-FA', no: 6, abbr: 'FA', name: '农林牧渔', themeTags: ['V2', 'V21'] },
  { id: '7-FT', no: 7, abbr: 'FT', name: '食品酒店', themeTags: ['V23', 'I1'] },
  { id: '8-HE', no: 8, abbr: 'HE', name: '家居设备', themeTags: ['I23', 'I2', 'T0'] },
  { id: '9-IS', no: 9, abbr: 'IS', name: '信息科技', themeTags: ['T0', 'T2'] },
  { id: '10-LE', no: 10, abbr: 'LE', name: '休闲娱乐', themeTags: ['I0', 'K0', 'V1'] },
  { id: '11-LS', no: 11, abbr: 'LS', name: '生活服务', themeTags: ['I4', 'I0'] },
  { id: '12-LT', no: 12, abbr: 'LT', name: '物流运输', themeTags: ['U6', 'U61'] },
  { id: '13-MR', no: 13, abbr: 'MR', name: '能源矿产', themeTags: ['U4', 'U41'] },
  { id: '14-MT', no: 14, abbr: 'MT', name: '医药医疗', themeTags: ['V3', 'V31'] },
  { id: '15-PM', no: 15, abbr: 'PM', name: '生产制造', themeTags: ['U2', 'U29'] },
  { id: '16-SG', no: 16, abbr: 'SG', name: '安全治理', themeTags: ['C27', 'C2'] },
  { id: '17-TT', no: 17, abbr: 'TT', name: '出行工具', themeTags: ['U5', 'U51'] },
  { id: '18-TW', no: 18, abbr: 'TW', name: '纺织穿戴', themeTags: ['F8', 'F81'] },
  { id: '19-CT', no: 19, abbr: 'CT', name: '综合贸易', themeTags: ['D69', 'D0'] },
  { id: '20-OC', no: 20, abbr: 'OC', name: '其他', themeTags: ['Z15'] },
];

const EXPO_MINORS = [
  // 1-BM 建筑建材 → 建筑/材料学科
  { id: 'BM-01', no: 1, major: '1-BM', name: '建筑五金及管道材料', themeTags: ['U19', 'U17'] },
  { id: 'BM-02', no: 2, major: '1-BM', name: '装修、门窗、铺地及墙纸软包装材料', themeTags: ['U17', 'F32'] },
  { id: 'BM-03', no: 3, major: '1-BM', name: '建筑陶瓷及卫生洁具', themeTags: ['U17', 'I23'] },
  { id: 'BM-04', no: 4, major: '1-BM', name: '暖通制冷', themeTags: ['U18'] },
  { id: 'BM-05', no: 5, major: '1-BM', name: '水泥制品及混凝土', themeTags: ['U17', 'U11'] },
  { id: 'BM-06', no: 6, major: '1-BM', name: '建筑工程及机械', themeTags: ['U11', 'U29'] },
  { id: 'BM-07', no: 7, major: '1-BM', name: '其他建筑材料（含防火、防水、新型建材等）', themeTags: ['U17', 'U25'] },
  // 2-CA 文化艺术
  { id: 'CA-08', no: 8, major: '2-CA', name: '教育', themeTags: ['C41', 'C4'] },
  { id: 'CA-09', no: 9, major: '2-CA', name: '宗教', themeTags: ['B0', 'B1'] },
  { id: 'CA-10', no: 10, major: '2-CA', name: '文化、艺术及成果', themeTags: ['F0', 'G0'] },
  { id: 'CA-11', no: 11, major: '2-CA', name: '办公用品及文具', themeTags: ['I21', 'C44'] },
  { id: 'CA-12', no: 12, major: '2-CA', name: '图书、摄影及影视', themeTags: ['G0', 'F2', 'F6'] },
  // 3-CI 化工
  { id: 'CI-13', no: 13, major: '3-CI', name: '塑料橡胶', themeTags: ['E29', 'U25'] },
  { id: 'CI-14', no: 14, major: '3-CI', name: '涂料、表面处理', themeTags: ['E29', 'E25'] },
  { id: 'CI-15', no: 15, major: '3-CI', name: '化工科技及设备', themeTags: ['E29', 'U29'] },
  // 4-CS 商业服务
  { id: 'CS-16', no: 16, major: '4-CS', name: '连锁加盟', themeTags: ['D38', 'D3'] },
  { id: 'CS-17', no: 17, major: '4-CS', name: '投资及金融服务', themeTags: ['D6', 'D65'] },
  { id: 'CS-18', no: 18, major: '4-CS', name: '电子商务及新零售', themeTags: ['D35', 'D36'] },
  { id: 'CS-19', no: 19, major: '4-CS', name: '广告印刷包装', themeTags: ['D39', 'D33'] },
  { id: 'CS-20', no: 20, major: '4-CS', name: '房地产租赁', themeTags: ['D89', 'D8'] },
  // 5-EP 环保
  { id: 'EP-21', no: 21, major: '5-EP', name: '综合环保', themeTags: ['E47', 'E45'] },
  { id: 'EP-22', no: 22, major: '5-EP', name: '水处理', themeTags: ['E48'] },
  { id: 'EP-23', no: 23, major: '5-EP', name: '垃圾处理', themeTags: ['E47', 'E48'] },
  { id: 'EP-24', no: 24, major: '5-EP', name: '节能环卫', themeTags: ['E47', 'U43'] },
  { id: 'EP-25', no: 25, major: '5-EP', name: '空气净化', themeTags: ['E47'] },
  // 6-FA 农林牧渔（学科名，无「展」）
  { id: 'FA-26', no: 26, major: '6-FA', name: '畜牧业', themeTags: ['V25', 'V21'] },
  { id: 'FA-27', no: 27, major: '6-FA', name: '渔业', themeTags: ['V26'] },
  { id: 'FA-28', no: 28, major: '6-FA', name: '林业及花卉', themeTags: ['V27', 'E52'] },
  { id: 'FA-29', no: 29, major: '6-FA', name: '农业及农业机械设备', themeTags: ['V21', 'U29'] },
  { id: 'FA-30', no: 30, major: '6-FA', name: '其他农林牧渔', themeTags: ['V2', 'V21'] },
  // 7-FT 食品酒店
  { id: 'FT-31', no: 31, major: '7-FT', name: '糖茶酒及饮品', themeTags: ['I12', 'I15'] },
  { id: 'FT-32', no: 32, major: '7-FT', name: '食品及食品加工', themeTags: ['V23', 'I1'] },
  { id: 'FT-33', no: 33, major: '7-FT', name: '餐厅和酒店贸易', themeTags: ['I1', 'I15', 'D0'] },
  // 8-HE 家居设备
  { id: 'HE-34', no: 34, major: '8-HE', name: '家具', themeTags: ['I23', 'F32'] },
  { id: 'HE-35', no: 35, major: '8-HE', name: '日用品、礼品及消费品', themeTags: ['I2', 'D3'] },
  { id: 'HE-36', no: 36, major: '8-HE', name: '家电及消费电子', themeTags: ['T0', 'I23', 'U27'] },
  // 9-IS 信息科技
  { id: 'IS-37', no: 37, major: '9-IS', name: '线缆、集成电路、软件', themeTags: ['T1', 'T11', 'U0'] },
  { id: 'IS-38', no: 38, major: '9-IS', name: '光电、激光', themeTags: ['E21', 'T0'] },
  { id: 'IS-39', no: 39, major: '9-IS', name: '电信、卫星传输、互联网', themeTags: ['T17', 'T1'] },
  { id: 'IS-40', no: 40, major: '9-IS', name: '人工智能、科学技术、数字技术', themeTags: ['T2', 'T23', 'A44'] },
  // 10-LE 休闲娱乐
  { id: 'LE-41', no: 41, major: '10-LE', name: '宠物', themeTags: ['I43'] },
  { id: 'LE-42', no: 42, major: '10-LE', name: '动漫游戏', themeTags: ['K0', 'K3', 'V1'] },
  { id: 'LE-43', no: 43, major: '10-LE', name: '音响乐器', themeTags: ['F7', 'F72'] },
  { id: 'LE-44', no: 44, major: '10-LE', name: '体育', themeTags: ['V35'] },
  { id: 'LE-45', no: 45, major: '10-LE', name: '玩具', themeTags: ['K35'] },
  { id: 'LE-46', no: 46, major: '10-LE', name: '旅游', themeTags: ['I3', 'I31'] },
  { id: 'LE-47', no: 47, major: '10-LE', name: '婚庆', themeTags: ['I44'] },
  { id: 'LE-48', no: 48, major: '10-LE', name: '殡葬', themeTags: ['I45'] },
  // 11-LS 生活服务
  { id: 'LS-49', no: 49, major: '11-LS', name: '美容美发', themeTags: ['I41'] },
  { id: 'LS-50', no: 50, major: '11-LS', name: '孕婴童', themeTags: ['I42', 'C46'] },
  // 12-LT 物流运输
  { id: 'LT-51', no: 51, major: '12-LT', name: '物流及供应链', themeTags: ['U61'] },
  { id: 'LT-52', no: 52, major: '12-LT', name: '轨道交通', themeTags: ['U62', 'D84'] },
  { id: 'LT-53', no: 53, major: '12-LT', name: '航天航空', themeTags: ['U45', 'U46'] },
  { id: 'LT-54', no: 54, major: '12-LT', name: '海事船舶', themeTags: ['U63'] },
  // 13-MR 能源矿产
  { id: 'MR-55', no: 55, major: '13-MR', name: '煤炭、矿石', themeTags: ['U48', 'E32'] },
  { id: 'MR-56', no: 56, major: '13-MR', name: '石油石化天然气', themeTags: ['U49', 'E29'] },
  { id: 'MR-57', no: 57, major: '13-MR', name: '可再生能源及其他能源', themeTags: ['U43', 'U41'] },
  { id: 'MR-58', no: 58, major: '13-MR', name: '能源矿产开采设备', themeTags: ['U29', 'U48'] },
  // 14-MT 医药医疗
  { id: 'MT-59', no: 59, major: '14-MT', name: '医药', themeTags: ['V31', 'V33'] },
  { id: 'MT-60', no: 60, major: '14-MT', name: '医疗器械设备', themeTags: ['V36', 'U29'] },
  { id: 'MT-61', no: 61, major: '14-MT', name: '口腔', themeTags: ['V37'] },
  { id: 'MT-62', no: 62, major: '14-MT', name: '康复保健', themeTags: ['V38', 'V34'] },
  { id: 'MT-63', no: 63, major: '14-MT', name: '养老', themeTags: ['V39'] },
  { id: 'MT-64', no: 64, major: '14-MT', name: '防疫应急', themeTags: ['V32', 'C28'] },
  // 15-PM 生产制造
  { id: 'PM-65', no: 65, major: '15-PM', name: '机械装备', themeTags: ['U29'] },
  { id: 'PM-66', no: 66, major: '15-PM', name: '仪器仪表', themeTags: ['U29', 'E21'] },
  { id: 'PM-67', no: 67, major: '15-PM', name: '金属加工', themeTags: ['U24', 'U25'] },
  { id: 'PM-68', no: 68, major: '15-PM', name: '其他生产加工', themeTags: ['U2', 'U22'] },
  // 16-SG 安全治理
  { id: 'SG-69', no: 69, major: '16-SG', name: '安防及救援设备', themeTags: ['C27', 'C28'] },
  { id: 'SG-70', no: 70, major: '16-SG', name: '警用装备', themeTags: ['C27', 'C23'] },
  { id: 'SG-71', no: 71, major: '16-SG', name: '军事国防', themeTags: ['C23', 'C2'] },
  { id: 'SG-72', no: 72, major: '16-SG', name: '城市治理', themeTags: ['D87', 'D8'] },
  // 17-TT 出行工具
  { id: 'TT-73', no: 73, major: '17-TT', name: '汽车及其配件', themeTags: ['U51'] },
  { id: 'TT-74', no: 74, major: '17-TT', name: '摩托车及其配件', themeTags: ['U52'] },
  { id: 'TT-75', no: 75, major: '17-TT', name: '自行车及其配件', themeTags: ['U53'] },
  // 18-TW 纺织穿戴
  { id: 'TW-76', no: 76, major: '18-TW', name: '纺织、面料、服装服饰', themeTags: ['F81', 'F82'] },
  { id: 'TW-77', no: 77, major: '18-TW', name: '皮革、皮具、箱包、鞋业', themeTags: ['F83'] },
  { id: 'TW-78', no: 78, major: '18-TW', name: '珠宝、首饰、钟表、奢侈品', themeTags: ['F84'] },
  // 19-CT 综合贸易
  { id: 'CT-79', no: 79, major: '19-CT', name: '投资贸易', themeTags: ['D69', 'D65'] },
  { id: 'CT-80', no: 80, major: '19-CT', name: '商品贸易', themeTags: ['D69', 'D36'] },
  { id: 'CT-81', no: 81, major: '19-CT', name: '服务贸易', themeTags: ['D69', 'D1'] },
  // 20-OC 其他
  { id: 'OC-82', no: 82, major: '20-OC', name: '其他', themeTags: ['Z15'] },
];

const MAJOR_BY_ID = {};
EXPO_MAJORS.forEach((m) => {
  MAJOR_BY_ID[m.id] = m;
});
const MINOR_BY_ID = {};
EXPO_MINORS.forEach((m) => {
  MINOR_BY_ID[m.id] = m;
});

function listExpoMajors() {
  return EXPO_MAJORS.slice();
}

function listExpoMinors(majorId) {
  if (!majorId) return EXPO_MINORS.slice();
  return EXPO_MINORS.filter((m) => m.major === majorId);
}

function getExpoMajor(id) {
  return MAJOR_BY_ID[id] || null;
}

function getExpoMinor(id) {
  return MINOR_BY_ID[id] || null;
}

/** 展业侧面 → 学科 themeTags（图书馆式，无「展」字主题） */
function themeTagsFromExpo(expoMajor, expoMinor) {
  if (expoMinor && MINOR_BY_ID[expoMinor]) {
    return (MINOR_BY_ID[expoMinor].themeTags || []).slice();
  }
  if (expoMajor && MAJOR_BY_ID[expoMajor]) {
    return (MAJOR_BY_ID[expoMajor].themeTags || []).slice();
  }
  return [];
}

/**
 * 把展业选择合并进活动标签包（主码取映射首码，其余作辅码）
 */
function applyExpoToThemeTags(existingTags, expoMajor, expoMinor) {
  const mapped = themeTagsFromExpo(expoMajor, expoMinor);
  const seen = {};
  const out = [];
  mapped.concat(existingTags || []).forEach((c) => {
    const code = String(c || '').trim().toUpperCase();
    if (!code || seen[code]) return;
    seen[code] = true;
    out.push(code);
  });
  return out;
}

module.exports = {
  EXPO_MAJORS,
  EXPO_MINORS,
  listExpoMajors,
  listExpoMinors,
  getExpoMajor,
  getExpoMinor,
  themeTagsFromExpo,
  applyExpoToThemeTags,
  MAJOR_BY_ID,
  MINOR_BY_ID,
};
