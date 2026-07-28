/* ===========================================================
   Pet Studio — 配色主题库与效果图生成
   每个主题: { id, name, desc, colors[], preview_colors[] }
   =========================================================== */

const THEME_LIBRARY = [
  {
    id: 'woody',
    name: '胡迪牛仔',
    desc: '致敬《玩具总动员》胡迪 — 红黄格子+牛仔靛蓝',
    colors: ['#B5706A', '#C9A961', '#7B8FA6', '#EFE5D3'],
    preview_colors: {
      body:    '#B5706A',  // 红格子衫主体
      accent:  '#C9A961',  // 黄色星星/装饰
      trim:    '#7B8FA6',  // 牛仔靛蓝
      lining:  '#EFE5D3',  // 米色里布
    },
    recommended_fabrics: ['denim-red-check', 'denim-yellow-check', 'denim-blue'],
    render_render_pattern: '格子',
    bg: 'linear-gradient(135deg, #B5706A 0%, #C9A961 50%, #7B8FA6 100%)',
  },
  {
    id: 'cream',
    name: '法式米白',
    desc: '法式优雅 — 米白+暖金边框+玫瑰粉点缀',
    colors: ['#FBF7F0', '#E5D6BC', '#C99B8A', '#B89968'],
    preview_colors: {
      body:    '#FBF7F0',
      accent:  '#C99B8A',
      trim:    '#B89968',
      lining:  '#F6EFE4',
    },
    recommended_fabrics: ['cotton-linen', 'fleece-cream', 'canvas-natural'],
    render_pattern: '纯色',
    bg: 'linear-gradient(135deg, #FBF7F0 0%, #E5D6BC 60%, #C99B8A 100%)',
  },
  {
    id: 'rose',
    name: '玫瑰花园',
    desc: '玫瑰粉+鼠尾草绿，复古浪漫',
    colors: ['#C99B8A', '#8A9B7A', '#E5D6BC', '#FBF7F0'],
    preview_colors: {
      body:    '#C99B8A',
      accent:  '#8A9B7A',
      trim:    '#A89071',
      lining:  '#FBF7F0',
    },
    recommended_fabrics: ['fleece-rose', 'cotton-print-1'],
    render_pattern: '碎花',
    bg: 'linear-gradient(135deg, #C99B8A 0%, #8A9B7A 100%)',
  },
  {
    id: 'sage',
    name: '鼠尾草田园',
    desc: '鼠尾草绿+米色，自然质朴',
    colors: ['#8A9B7A', '#E5D6BC', '#C9B89A', '#FBF7F0'],
    preview_colors: {
      body:    '#8A9B7A',
      accent:  '#C9B89A',
      trim:    '#A89071',
      lining:  '#FBF7F0',
    },
    recommended_fabrics: ['fleece-sage', 'cotton-linen'],
    render_pattern: '纯色',
    bg: 'linear-gradient(135deg, #8A9B7A 0%, #E5D6BC 100%)',
  },
  {
    id: 'dusty-blue',
    name: '灰蓝海岸',
    desc: '灰蓝+米色+暖金，地中海法式',
    colors: ['#7B8FA6', '#FBF7F0', '#B89968', '#E5D6BC'],
    preview_colors: {
      body:    '#7B8FA6',
      accent:  '#B89968',
      trim:    '#E5D6BC',
      lining:  '#FBF7F0',
    },
    recommended_fabrics: ['denim-blue', 'canvas-blue', 'cotton-linen'],
    render_pattern: '纯色',
    bg: 'linear-gradient(135deg, #7B8FA6 0%, #FBF7F0 50%, #B89968 100%)',
  },
];

/* ===========================================================
   效果图生成
   根据纸样类型 + 主题，生成宠物穿/佩戴的彩色效果图（SVG示意）
   =========================================================== */

// 通用：宠物轮廓侧视图（简化）
function renderPetSideView(theme, patternId) {
  const c = theme.preview_colors;
  const w = 320, h = 240;
  // 通用宠物侧影：头 + 身 + 4腿 + 尾
  let svg = `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" style="max-width:100%;height:auto;border-radius:12px;background:#FBF7F0;">`;

  // 背景装饰
  svg += `<rect x="0" y="0" width="${w}" height="${h}" fill="#FBF7F0"/>`;
  // 法式花纹背景
  for (let i = 0; i < 12; i++) {
    svg += `<circle cx="${Math.random() * w}" cy="${Math.random() * h}" r="${3 + Math.random() * 5}" fill="${c.lining}" opacity="0.4"/>`;
  }

  // 地面阴影
  svg += `<ellipse cx="${w/2}" cy="${h - 20}" rx="${w * 0.35}" ry="8" fill="#A89071" opacity="0.18"/>`;

  // === 宠物身体（侧视图） ===
  // 4条腿
  svg += `<rect x="${w/2 - 50}" y="${h - 70}" width="14" height="50" fill="${c.lining}" stroke="${c.trim}" stroke-width="1.5" rx="3"/>`;
  svg += `<rect x="${w/2 - 25}" y="${h - 70}" width="14" height="50" fill="${c.lining}" stroke="${c.trim}" stroke-width="1.5" rx="3"/>`;
  svg += `<rect x="${w/2 + 15}" y="${h - 70}" width="14" height="50" fill="${c.lining}" stroke="${c.trim}" stroke-width="1.5" rx="3"/>`;
  svg += `<rect x="${w/2 + 40}" y="${h - 70}" width="14" height="50" fill="${c.lining}" stroke="${c.trim}" stroke-width="1.5" rx="3"/>`;

  // 身体（椭圆）
  svg += `<ellipse cx="${w/2}" cy="${h - 90}" rx="70" ry="35" fill="${c.lining}" stroke="${c.trim}" stroke-width="1.8"/>`;

  // === 应用纸样配色 ===
  if (patternId === 'top') {
    // 上衣：覆盖身体上半部分
    svg += `<path d="M ${w/2 - 65} ${h - 110} Q ${w/2 - 70} ${h - 100} ${w/2 - 65} ${h - 85} L ${w/2 + 65} ${h - 85} Q ${w/2 + 70} ${h - 100} ${w/2 + 65} ${h - 110} Z" fill="${c.body}" stroke="${c.trim}" stroke-width="1.5"/>`;
    // 装饰（条纹/格子）
    if (theme.render_pattern === '格子') {
      // 胡迪风：画格子纹路
      for (let i = -3; i <= 3; i++) {
        const x = w/2 + i * 18;
        svg += `<line x1="${x}" y1="${h - 110}" x2="${x - 5}" y2="${h - 85}" stroke="${c.accent}" stroke-width="1" opacity="0.6"/>`;
      }
      svg += `<line x1="${w/2 - 65}" y1="${h - 100}" x2="${w/2 + 65}" y2="${h - 100}" stroke="${c.accent}" stroke-width="1" opacity="0.6"/>`;
    } else if (theme.render_pattern === '碎花') {
      // 玫瑰花园：小花点缀
      for (let i = 0; i < 5; i++) {
        const fx = w/2 - 50 + i * 22;
        const fy = h - 100 + (i % 2) * 8;
        svg += `<circle cx="${fx}" cy="${fy}" r="3" fill="${c.accent}" opacity="0.7"/>`;
        svg += `<circle cx="${fx}" cy="${fy - 4}" r="2" fill="${c.accent}" opacity="0.5"/>`;
      }
    }
    // 胡迪特色：星星徽章
    if (theme.id === 'woody') {
      const sx = w/2 + 25, sy = h - 100;
      svg += `<polygon points="${sx},${sy - 8} ${sx + 2.5},${sy - 2} ${sx + 8},${sy - 2} ${sx + 4},${sy + 1} ${sx + 6},${sy + 7} ${sx},${sy + 3} ${sx - 6},${sy + 7} ${sx - 4},${sy + 1} ${sx - 8},${sy - 2} ${sx - 2.5},${sy - 2}" fill="#EFE5D3" stroke="#B89968" stroke-width="0.8"/>`;
    }
    // 领口装饰
    svg += `<path d="M ${w/2 - 30} ${h - 110} Q ${w/2} ${h - 120} ${w/2 + 30} ${h - 110}" fill="none" stroke="${c.trim}" stroke-width="2"/>`;
  } else if (patternId === 'bib') {
    // 口水巾：颈下方小梯形
    svg += `<polygon points="${w/2 - 18},${h - 115} ${w/2 + 18},${h - 115} ${w/2 + 25},${h - 95} ${w/2 - 25},${h - 95}" fill="${c.body}" stroke="${c.trim}" stroke-width="1.5"/>`;
    // 系带
    svg += `<path d="M ${w/2 - 18} ${h - 115} Q ${w/2 - 30} ${h - 125} ${w/2 - 40} ${h - 120}" fill="none" stroke="${c.trim}" stroke-width="1.5"/>`;
    svg += `<path d="M ${w/2 + 18} ${h - 115} Q ${w/2 + 30} ${h - 125} ${w/2 + 40} ${h - 120}" fill="none" stroke="${c.trim}" stroke-width="1.5"/>`;
    // 装饰花纹
    if (theme.render_pattern === '碎花') {
      svg += `<circle cx="${w/2}" cy="${h - 105}" r="2" fill="${c.accent}"/>`;
      svg += `<circle cx="${w/2 - 8}" cy="${h - 100}" r="1.5" fill="${c.accent}"/>`;
      svg += `<circle cx="${w/2 + 8}" cy="${h - 100}" r="1.5" fill="${c.accent}"/>`;
    }
  } else if (patternId === 'hat') {
    // 帽子：头顶半圆+帽檐
    const hx = w/2 - 35, hy = h - 130;
    svg += `<path d="M ${hx} ${hy} Q ${w/2 - 15} ${hy - 35} ${w/2 + 5} ${hy} Z" fill="${c.body}" stroke="${c.trim}" stroke-width="1.5"/>`;
    svg += `<ellipse cx="${w/2 - 15}" cy="${hy + 2}" rx="32" ry="5" fill="${c.accent}" stroke="${c.trim}" stroke-width="1"/>`;
    // 胡迪特色：警长徽章
    if (theme.id === 'woody') {
      svg += `<polygon points="${w/2 - 22},${hy - 8} ${w/2 - 18},${hy - 2} ${w/2 - 12},${hy - 2} ${w/2 - 16},${hy + 1} ${w/2 - 14},${hy + 6} ${w/2 - 19},${hy + 3} ${w/2 - 24},${hy + 6} ${w/2 - 22},${hy + 1} ${w/2 - 28},${hy - 2} ${w/2 - 22},${hy - 2}" fill="#EFE5D3"/>`;
    }
  } else if (patternId === 'harness') {
    // 胸背：H型带子
    svg += `<path d="M ${w/2 - 55} ${h - 120} Q ${w/2 - 60} ${h - 90} ${w/2 - 55} ${h - 75}" fill="none" stroke="${c.body}" stroke-width="8" stroke-linecap="round"/>`;
    svg += `<path d="M ${w/2 + 55} ${h - 120} Q ${w/2 + 60} ${h - 90} ${w/2 + 55} ${h - 75}" fill="none" stroke="${c.body}" stroke-width="8" stroke-linecap="round"/>`;
    svg += `<line x1="${w/2 - 55}" y1="${h - 100}" x2="${w/2 + 55}" y2="${h - 100}" stroke="${c.body}" stroke-width="8" stroke-linecap="round"/>`;
    // D环
    svg += `<circle cx="${w/2}" cy="${h - 100}" r="6" fill="none" stroke="${c.accent}" stroke-width="2"/>`;
  } else if (patternId === 'bed') {
    // 窝垫：圆盘
    svg += `<ellipse cx="${w/2}" cy="${h - 60}" rx="${w * 0.35}" ry="22" fill="${c.body}" stroke="${c.trim}" stroke-width="2"/>`;
    svg += `<ellipse cx="${w/2}" cy="${h - 65}" rx="${w * 0.3}" ry="16" fill="${c.lining}"/>`;
    // 宠物坐在窝里
    svg += `<ellipse cx="${w/2}" cy="${h - 80}" rx="35" ry="22" fill="${c.accent}" opacity="0.8" stroke="${c.trim}" stroke-width="1"/>`;
  } else if (patternId === 'carrier') {
    // 外出包：长方形带提手
    const bx = w/2 - 50, by = h - 120;
    svg += `<rect x="${bx}" y="${by}" width="100" height="55" rx="6" fill="${c.body}" stroke="${c.trim}" stroke-width="2"/>`;
    svg += `<path d="M ${bx + 15} ${by} Q ${bx + 50} ${by - 25} ${bx + 85} ${by}" fill="none" stroke="${c.trim}" stroke-width="2"/>`;
    // 拉链
    svg += `<line x1="${bx + 5}" y1="${by + 10}" x2="${bx + 95}" y2="${by + 10}" stroke="${c.accent}" stroke-width="1" stroke-dasharray="3 2"/>`;
  } else if (patternId === 'pulltoy') {
    // 拉绳玩具：长条形
    const tx = w/2 - 80, ty = h - 110;
    svg += `<rect x="${tx}" y="${ty}" width="160" height="14" rx="7" fill="${c.body}" stroke="${c.trim}" stroke-width="1.5"/>`;
    // 两端打结
    svg += `<circle cx="${tx}" cy="${ty + 7}" r="10" fill="${c.accent}" stroke="${c.trim}" stroke-width="1.5"/>`;
    svg += `<circle cx="${tx + 160}" cy="${ty + 7}" r="10" fill="${c.accent}" stroke="${c.trim}" stroke-width="1.5"/>`;
    // 编织纹路
    for (let i = 0; i < 8; i++) {
      const x = tx + 15 + i * 18;
      svg += `<line x1="${x}" y1="${ty}" x2="${x + 9}" y2="${ty + 14}" stroke="${c.trim}" stroke-width="0.8" opacity="0.6"/>`;
    }
  }

  // 头
  svg += `<circle cx="${w/2 - 75}" cy="${h - 110}" r="28" fill="${c.lining}" stroke="${c.trim}" stroke-width="1.8"/>`;
  // 耳朵
  svg += `<ellipse cx="${w/2 - 92}" cy="${h - 130}" rx="8" ry="20" fill="${c.accent}" stroke="${c.trim}" stroke-width="1.5" transform="rotate(-15 ${w/2 - 92} ${h - 130})"/>`;
  // 眼睛
  svg += `<circle cx="${w/2 - 78}" cy="${h - 116}" r="3" fill="#3A3128"/>`;
  // 鼻子
  svg += `<ellipse cx="${w/2 - 96}" cy="${h - 108}" rx="4" ry="3" fill="#3A3128"/>`;
  // 嘴
  svg += `<path d="M ${w/2 - 95} ${h - 105} Q ${w/2 - 88} ${h - 100} ${w/2 - 82} ${h - 105}" fill="none" stroke="#3A3128" stroke-width="1"/>`;

  // 尾巴
  svg += `<path d="M ${w/2 + 65} ${h - 95} Q ${w/2 + 90} ${h - 110} ${w/2 + 95} ${h - 90}" fill="none" stroke="${c.trim}" stroke-width="6" stroke-linecap="round"/>`;

  // 主题标签
  svg += `<text x="${w - 10}" y="20" text-anchor="end" font-family="Cormorant Garamond, serif" font-size="14" fill="#5C5043" font-style="italic">${theme.name}</text>`;

  svg += `</svg>`;
  return svg;
}

// 主题预览色块
function renderThemeSwatches(theme) {
  return theme.colors.map((c, i) => {
    const labels = ['主体', '点缀', '边饰', '里布'];
    return `<div class="swatch" style="background:${c};">
      <span class="swatch-label">${labels[i] || '色' + (i+1)}</span>
    </div>`;
  }).join('');
}
