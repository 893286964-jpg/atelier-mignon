/* ===========================================================
   Pet Studio — 面料、辅料、教程 预置数据库
   所有数据以JSON对象形式存储，便于用户自行扩展
   缩略图用CSS渐变模拟（实际部署时可替换为真实图片URL）
   =========================================================== */

// ============ 面料库 ============
// structure: { id, name, type, composition, width_cm, weight_gsm, price_yuan_per_m, color, thumb_gradient, url, source }
const FABRIC_DB = [
  // ===== 棉麻类 =====
  {
    id: 'cotton-print-1',
    name: '全棉印花布料 A类 卡通印花',
    type: '棉布',
    composition: '100% 棉',
    width_cm: 145,
    weight_gsm: 120,
    price_yuan_per_m: 28,
    color: '多色印花',
    thumb_gradient: 'linear-gradient(135deg, #F6EFE4 30%, #C99B8A 70%, #E5D6BC)',
    suitable_for: ['top', 'bib', 'hat'],
    url: 'https://detail.1688.com/offer/711929095839.html',
    source: '1688',
  },
  {
    id: 'cotton-cherry',
    name: '纯棉面料 樱桃草莓印花',
    type: '棉布',
    composition: '100% 棉',
    width_cm: 145,
    weight_gsm: 130,
    price_yuan_per_m: 32,
    color: '粉红印花',
    thumb_gradient: 'linear-gradient(135deg, #FBF7F0 40%, #C99B8A 70%, #E5A0A0)',
    suitable_for: ['top', 'bib', 'hat'],
    url: 'https://detail.1688.com/offer/720764540278.html',
    source: '1688',
  },
  {
    id: 'cotton-linen',
    name: '棉麻平纹面料 米色',
    type: '棉麻',
    composition: '55% 棉 45% 麻',
    width_cm: 150,
    weight_gsm: 160,
    price_yuan_per_m: 38,
    color: '米色',
    thumb_gradient: 'linear-gradient(135deg, #FBF7F0 50%, #E5D6BC 100%)',
    suitable_for: ['top', 'hat', 'carrier', 'bed'],
    url: 'https://www.taobao.com/list/product/%E5%AE%A0%E7%89%A9%E6%9C%8D%E9%A5%B0%E6%A3%89.htm',
    source: '淘宝',
  },

  // ===== 牛仔类 =====
  {
    id: 'denim-red-check',
    name: '红格子牛仔布料',
    type: '牛仔布',
    composition: '100% 棉',
    width_cm: 150,
    weight_gsm: 280,
    price_yuan_per_m: 45,
    color: '红白格子',
    thumb_gradient: 'repeating-linear-gradient(45deg, #B5706A 0 8px, #E5D6BC 8px 16px)',
    suitable_for: ['top', 'hat'],
    url: 'https://www.1688.com/zhuti/-C5A3D7D0B8F1C3E6C1CF.html',
    source: '1688',
    theme_match: ['woody'],
  },
  {
    id: 'denim-yellow-check',
    name: '黄格子牛仔布料',
    type: '牛仔布',
    composition: '100% 棉',
    width_cm: 150,
    weight_gsm: 280,
    price_yuan_per_m: 45,
    color: '黄白格子',
    thumb_gradient: 'repeating-linear-gradient(45deg, #C9A961 0 8px, #F6EFE4 8px 16px)',
    suitable_for: ['top', 'hat'],
    url: 'https://www.1688.com/zhuti/-B8F1D7D3C5A3D7D0B2BCC1CF.html',
    source: '1688',
    theme_match: ['woody'],
  },
  {
    id: 'denim-blue',
    name: '靛蓝牛仔布料',
    type: '牛仔布',
    composition: '98% 棉 2% 氨纶',
    width_cm: 150,
    weight_gsm: 250,
    price_yuan_per_m: 42,
    color: '靛蓝',
    thumb_gradient: 'linear-gradient(135deg, #7B8FA6 0%, #5C7088 100%)',
    suitable_for: ['top', 'hat', 'carrier'],
    url: 'https://www.1688.com/chanpin/-31393067736DC3E6C1CF.html',
    source: '1688',
    theme_match: ['woody'],
  },

  // ===== 针织类 =====
  {
    id: 'fleece-cream',
    name: '摇粒绒 米白色',
    type: '摇粒绒',
    composition: '100% 聚酯纤维',
    width_cm: 150,
    weight_gsm: 200,
    price_yuan_per_m: 25,
    color: '米白',
    thumb_gradient: 'linear-gradient(135deg, #FBF7F0 0%, #EFE5D3 100%)',
    suitable_for: ['top', 'bed', 'hat'],
    url: 'https://www.taobao.com/list/product/%E5%AE%A0%E7%89%A9%E6%9C%8D%E9%A5%B0%E6%A3%89.htm',
    source: '淘宝',
    theme_match: ['cream'],
  },
  {
    id: 'fleece-sage',
    name: '摇粒绒 鼠尾草绿',
    type: '摇粒绒',
    composition: '100% 聚酯纤维',
    width_cm: 150,
    weight_gsm: 200,
    price_yuan_per_m: 25,
    color: '鼠尾草绿',
    thumb_gradient: 'linear-gradient(135deg, #8A9B7A 0%, #6B7E5A 100%)',
    suitable_for: ['top', 'bed', 'hat'],
    url: 'https://www.taobao.com/list/product/%E5%AE%A0%E7%89%A9%E6%9C%8D%E9%A5%B0%E6%A3%89.htm',
    source: '淘宝',
    theme_match: ['sage'],
  },
  {
    id: 'fleece-rose',
    name: '摇粒绒 玫瑰粉',
    type: '摇粒绒',
    composition: '100% 聚酯纤维',
    width_cm: 150,
    weight_gsm: 200,
    price_yuan_per_m: 25,
    color: '玫瑰粉',
    thumb_gradient: 'linear-gradient(135deg, #C99B8A 0%, #A87B6E 100%)',
    suitable_for: ['top', 'bed', 'hat'],
    url: 'https://www.taobao.com/list/product/%E5%AE%A0%E7%89%A9%E6%9C%8D%E9%A5%B0%E6%A3%89.htm',
    source: '淘宝',
    theme_match: ['rose'],
  },

  // ===== 帆布/厚重类 =====
  {
    id: 'canvas-natural',
    name: '原色帆布面料',
    type: '帆布',
    composition: '100% 棉',
    width_cm: 150,
    weight_gsm: 350,
    price_yuan_per_m: 38,
    color: '原色米',
    thumb_gradient: 'linear-gradient(135deg, #EFE5D3 0%, #C9B89A 100%)',
    suitable_for: ['carrier', 'bed'],
    url: 'https://www.1688.com/chanpin/-31393067736DC3E6C1CF.html',
    source: '1688',
    theme_match: ['cream'],
  },
  {
    id: 'canvas-blue',
    name: '靛蓝帆布面料',
    type: '帆布',
    composition: '100% 棉',
    width_cm: 150,
    weight_gsm: 350,
    price_yuan_per_m: 42,
    color: '靛蓝',
    thumb_gradient: 'linear-gradient(135deg, #7B8FA6 0%, #5C7088 100%)',
    suitable_for: ['carrier', 'bed'],
    url: 'https://www.1688.com/chanpin/-31393067736DC3E6C1CF.html',
    source: '1688',
    theme_match: ['woody'],
  },

  // ===== 绳索类 =====
  {
    id: 'rope-cotton',
    name: '纯棉编织绳 8mm直径',
    type: '棉绳',
    composition: '100% 棉',
    width_cm: null, // 绳索按米计
    weight_gsm: null,
    price_yuan_per_m: 6,
    color: '原色',
    thumb_gradient: 'linear-gradient(135deg, #EFE5D3 0%, #C9B89A 100%)',
    suitable_for: ['pulltoy'],
    url: 'https://www.1688.com/chanpin/-31393067736DC3E6C1CF.html',
    source: '1688',
  },
  {
    id: 'rope-blue',
    name: '纯棉编织绳 8mm 蓝色',
    type: '棉绳',
    composition: '100% 棉',
    width_cm: null,
    weight_gsm: null,
    price_yuan_per_m: 7,
    color: '蓝色',
    thumb_gradient: 'linear-gradient(135deg, #7B8FA6 0%, #5C7088 100%)',
    suitable_for: ['pulltoy'],
    url: 'https://www.1688.com/chanpin/-31393067736DC3E6C1CF.html',
    source: '1688',
    theme_match: ['woody'],
  },

  // ===== 网眼布类（胸背用） =====
  {
    id: 'mesh-air',
    name: '透气网眼布 胸背专用',
    type: '网眼布',
    composition: '100% 聚酯纤维',
    width_cm: 150,
    weight_gsm: 80,
    price_yuan_per_m: 18,
    color: '多色可选',
    thumb_gradient: 'repeating-radial-gradient(circle at 50% 50%, #FBF7F0 0 4px, transparent 4px 8px)',
    suitable_for: ['harness'],
    url: 'https://www.taobao.com/list/product/%E5%AE%A0%E7%89%A9%E6%9C%8D%E9%A5%B0%E6%A3%89.htm',
    source: '淘宝',
  },

  // ===== 里布 =====
  {
    id: 'lining-soft',
    name: '柔软里布 棉毛布',
    type: '里布',
    composition: '100% 棉',
    width_cm: 160,
    weight_gsm: 140,
    price_yuan_per_m: 16,
    color: '米色',
    thumb_gradient: 'linear-gradient(135deg, #FBF7F0 0%, #F6EFE4 100%)',
    suitable_for: ['top', 'carrier', 'bed'],
    url: 'https://detail.1688.com/offer/711929095839.html',
    source: '1688',
  },

  // ===== 黏合衬 =====
  {
    id: 'interfacing',
    name: '黏合衬 有纺薄款',
    type: '黏合衬',
    composition: '粘胶纤维',
    width_cm: 90,
    weight_gsm: 30,
    price_yuan_per_m: 8,
    color: '白色',
    thumb_gradient: 'linear-gradient(135deg, #FFFFFF 0%, #F6EFE4 100%)',
    suitable_for: ['top', 'hat', 'carrier'],
    url: 'https://www.1688.com/chanpin/-31393067736DC3E6C1CF.html',
    source: '1688',
  },
];

// ============ 辅料库 ============
const ACCESSORY_DB = [
  { id: 'velcro-1', name: '魔术贴（粘扣带）', spec: '宽2.5cm，长1米', price: 5, url: 'https://www.1688.com/chanpin/-31393067736DC3E6C1CF.html' },
  { id: 'velcro-2', name: '魔术贴 对贴型', spec: '宽2cm，长1米', price: 4, url: 'https://www.1688.com/chanpin/-31393067736DC3E6C1CF.html' },
  { id: 'zipper-40', name: '拉链 尼龙隐形', spec: '40cm 长', price: 3, url: 'https://www.1688.com/chanpin/-31393067736DC3E6C1CF.html' },
  { id: 'zipper-60', name: '拉链 尼龙树脂', spec: '60cm 长 #5', price: 6, url: 'https://www.1688.com/chanpin/-31393067736DC3E6C1CF.html' },
  { id: 'button-wood', name: '木质纽扣', spec: '直径1.5cm ×4颗', price: 4, url: 'https://www.1688.com/chanpin/-31393067736DC3E6C1CF.html' },
  { id: 'binding-tape', name: '包边条 棉质', spec: '宽2cm，1米', price: 3, url: 'https://www.1688.com/chanpin/-31393067736DC3E6C1CF.html' },
  { id: 'webbing-2', name: '尼龙织带', spec: '宽2.5cm，1米', price: 4, url: 'https://www.1688.com/chanpin/-31393067736DC3E6C1CF.html' },
  { id: 'd-ring', name: 'D环 金属', spec: '直径2.5cm', price: 2, url: 'https://www.1688.com/chanpin/-31393067736DC3E6C1CF.html' },
  { id: 'adjuster', name: '调节扣（日字扣）', spec: '宽2.5cm', price: 1.5, url: 'https://www.1688.com/chanpin/-31393067736DC3E6C1CF.html' },
  { id: 'buckle', name: '插扣（塑料）', spec: '宽2.5cm', price: 2, url: 'https://www.1688.com/chanpin/-31393067736DC3E6C1CF.html' },
  { id: 'elastic', name: '松紧带 棉质', spec: '宽0.8cm，1米', price: 2.5, url: 'https://www.1688.com/chanpin/-31393067736DC3E6C1CF.html' },
  { id: 'filling-cotton', name: '填充棉 PP棉', spec: '500g', price: 12, url: 'https://www.1688.com/chanpin/-31393067736DC3E6C1CF.html' },
];

// ============ 教程视频库 ============
const TUTORIAL_DB = [
  {
    id: 't-1',
    title: '宠物衣服打版教程 入门到精通',
    platform: '抖音',
    icon: '🎬',
    url: 'https://www.douyin.com/video/7661408638402211200',
    related_patterns: ['top', 'bib'],
    duration: '~15分钟',
  },
  {
    id: 't-2',
    title: '宠物服装制作教学视频合集',
    platform: '抖音',
    icon: '📺',
    url: 'https://www.douyin.com/search/%E5%AE%A0%E7%89%A9%E6%9C%8D%E8%A3%85%E5%88%B6%E4%BD%9C%E6%95%99%E5%AD%A6%E8%A7%86%E9%A2%91',
    related_patterns: ['top', 'hat', 'bib', 'harness'],
    duration: '多集',
  },
  {
    id: 't-3',
    title: '2025宠物服装DIY入门 板样制图+裁剪',
    platform: '淘宝',
    icon: '🧵',
    url: 'https://clothing.taobao.com/topic/chongwufuzhuang_760/3a600d1a1fe7f5bce9943591c005388d',
    related_patterns: ['top', 'hat'],
    duration: '图文',
  },
  {
    id: 't-4',
    title: '零基础自学编织狗狗毛衣教程',
    platform: '淘宝',
    icon: '🧶',
    url: 'https://clothing.taobao.com/topic/chongwufuzhuang_760/f1018852bf9ff60fb6902db8bd371e61.html',
    related_patterns: ['top'],
    duration: '图文',
  },
  {
    id: 't-5',
    title: '多尼宠物服装纸样 3D立体裁剪',
    platform: 'B站',
    icon: '🎥',
    url: 'https://space.bilibili.com/592441074',
    related_patterns: ['top', 'hat', 'bib'],
    duration: '系列',
  },
  {
    id: 't-6',
    title: '宠物口水巾制作教程 简单缝纫',
    platform: '抖音',
    icon: '🎀',
    url: 'https://www.douyin.com/search/%E5%AE%A0%E7%89%A9%E5%8F%A3%E6%B0%B4%E5%B7%BE%E5%88%B6%E4%BD%9C',
    related_patterns: ['bib'],
    duration: '~5分钟',
  },
  {
    id: 't-7',
    title: '宠物胸背带制作教程 H型',
    platform: '抖音',
    icon: '🐕',
    url: 'https://www.douyin.com/search/%E5%AE%A0%E7%89%A9%E8%83%B8%E8%83%8C%E5%B8%A6%E5%88%B6%E4%BD%9C',
    related_patterns: ['harness'],
    duration: '~10分钟',
  },
  {
    id: 't-8',
    title: '宠物窝垫制作 拉链+填充棉教程',
    platform: '抖音',
    icon: '🛏️',
    url: 'https://www.douyin.com/search/%E5%AE%A0%E7%89%A9%E7%AA%9D%E5%9E%AB%E5%88%B6%E4%BD%9C',
    related_patterns: ['bed'],
    duration: '~12分钟',
  },
  {
    id: 't-9',
    title: '宠物外出包 DIY制作教程',
    platform: '抖音',
    icon: '👜',
    url: 'https://www.douyin.com/search/%E5%AE%A0%E7%89%A9%E5%A4%96%E5%87%BA%E5%8C%85%E5%88%B6%E4%BD%9C',
    related_patterns: ['carrier'],
    duration: '~20分钟',
  },
  {
    id: 't-10',
    title: '编织拉绳玩具 4股编绳教学',
    platform: '抖音',
    icon: '🧶',
    url: 'https://www.douyin.com/search/%E7%8B%97%E7%8B%97%E6%8B%89%E7%BB%B3%E7%8E%A9%E5%85%B7%E5%88%B6%E4%BD%9C',
    related_patterns: ['pulltoy'],
    duration: '~6分钟',
  },
];

// ============ 查询函数 ============
function getFabricsByPattern(patternId) {
  return FABRIC_DB.filter(f => f.suitable_for.includes(patternId));
}

function getFabricsByTheme(themeId) {
  return FABRIC_DB.filter(f => f.theme_match && f.theme_match.includes(themeId));
}

function getTutorialsByPattern(patternId) {
  return TUTORIAL_DB.filter(t => t.related_patterns.includes(patternId));
}

function getAccessoryByName(name) {
  // 模糊匹配
  return ACCESSORY_DB.find(a => a.name.includes(name) || name.includes(a.name.split(' ')[0]));
}
