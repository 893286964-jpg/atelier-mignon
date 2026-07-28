/* ===========================================================
   Pet Studio — 参数化纸样生成引擎
   坐标单位: 1 SVG单位 = 1mm (1:1 输出)
   设计原则: 输入宠物真实尺寸 → 输出可打印纸样
   =========================================================== */

// ============ 尺寸默认值参考表（cm） ============
// 数据来源：常见宠物尺寸参考
const PET_SIZE_REF = {
  extra_small: { name: '迷你（猫/吉娃娃）', neck: 18, chest: 30, back: 22 },
  small:       { name: '小型（泰迪/博美）',  neck: 24, chest: 38, back: 28 },
  medium:      { name: '中型（柯基/比熊）',  neck: 30, chest: 46, back: 34 },
  large:       { name: '大型（柴犬/边牧）',  neck: 38, chest: 56, back: 42 },
  extra_large: { name: '巨型（金毛/拉布拉多）', neck: 50, chest: 72, back: 52 },
};

// ============ 缝份标准 ============
const SEAM_ALLOWANCE = 1; // 1cm 缝份（宠物服装通用标准）

// ============ A3/A4 纸张规格 (mm) ============
const PAGE_SIZE = {
  A4: { w: 210, h: 297, name: 'A4' },
  A3: { w: 297, h: 420, name: 'A3' },
};

/* ===========================================================
   纸样绘制工具函数
   =========================================================== */

// 生成 SVG 字符串包装
function svgWrap(widthMm, heightMm, bodyContent) {
  // 加 20mm 边距给标注
  const pad = 20;
  const w = widthMm + pad * 2;
  const h = heightMm + pad * 2;
  const viewBox = `0 0 ${w} ${h}`;
  return `<svg viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" style="max-width:${w * 0.7}px;" width="${w * 0.7}">
    <!-- 米色底纹 -->
    <rect x="0" y="0" width="${w}" height="${h}" fill="#FBF7F0"/>
    <g transform="translate(${pad}, ${pad})">
      ${bodyContent}
    </g>
  </svg>`;
}

// 矩形纸样部件
function drawRect(x, y, w, h, opts = {}) {
  const cls = opts.lineType || 'cut-line';
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${cls}"/>`;
}

// 多边形
function drawPoly(points, opts = {}) {
  const cls = opts.lineType || 'cut-line';
  const pts = points.map(p => `${p[0]},${p[1]}`).join(' ');
  return `<polygon points="${pts}" class="${cls}"/>`;
}

// 路径
function drawPath(d, opts = {}) {
  const cls = opts.lineType || 'cut-line';
  return `<path d="${d}" class="${cls}"/>`;
}

// 弧线（贝塞尔）
function drawCurve(points, opts = {}) {
  // points: [{x,y}, ...]
  const cls = opts.lineType || 'cut-line';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i];
    const next = points[i + 1];
    d += ` Q ${p.x} ${p.y} ${(p.x + next.x) / 2} ${(p.y + next.y) / 2}`;
  }
  d += ` T ${points[points.length - 1].x} ${points[points.length - 1].y}`;
  return `<path d="${d}" class="${cls}" fill="none"/>`;
}

// 标注线（带箭头）
function drawDimLine(x1, y1, x2, y2, label, opts = {}) {
  const offset = opts.offset || 8;
  const isHorizontal = Math.abs(y2 - y1) < Math.abs(x2 - x1);
  let line = '';
  let text = '';
  if (isHorizontal) {
    const ly = Math.max(y1, y2) + offset;
    line = `<line x1="${x1}" y1="${ly}" x2="${x2}" y2="${ly}" class="dim-text" stroke="#A89071" stroke-width="0.4"/>
            <line x1="${x1}" y1="${ly - 2}" x2="${x1}" y2="${ly + 2}" class="dim-text" stroke="#A89071" stroke-width="0.4"/>
            <line x1="${x2}" y1="${ly - 2}" x2="${x2}" y2="${ly + 2}" class="dim-text" stroke="#A89071" stroke-width="0.4"/>`;
    text = `<text x="${(x1 + x2) / 2}" y="${ly - 1}" class="dim-text" text-anchor="middle">${label}</text>`;
  } else {
    const lx = Math.max(x1, x2) + offset;
    line = `<line x1="${lx}" y1="${y1}" x2="${lx}" y2="${y2}" class="dim-text" stroke="#A89071" stroke-width="0.4"/>
            <line x1="${lx - 2}" y1="${y1}" x2="${lx + 2}" y2="${y1}" class="dim-text" stroke="#A89071" stroke-width="0.4"/>
            <line x1="${lx - 2}" y1="${y2}" x2="${lx + 2}" y2="${y2}" class="dim-text" stroke="#A89071" stroke-width="0.4"/>`;
    text = `<text x="${lx + 1}" y="${(y1 + y2) / 2}" class="dim-text" text-anchor="start" transform="rotate(90 ${lx + 1} ${(y1 + y2) / 2})">${label}</text>`;
  }
  return line + text;
}

// 文字标注
function drawLabel(x, y, text, opts = {}) {
  const cls = opts.type === 'title' ? 'title-text' : 'label-text';
  const anchor = opts.anchor || 'middle';
  return `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${text}</text>`;
}

// 经纬纱线方向
function drawGrainLine(x, y, length, opts = {}) {
  const vertical = opts.vertical !== false;
  if (vertical) {
    return `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + length}" class="grain-line"/>
            <polygon points="${x - 3},${y + 2} ${x + 3},${y + 2} ${x},${y - 3}" fill="#8A9B7A"/>
            <polygon points="${x - 3},${y + length - 2} ${x + 3},${y + length - 2} ${x},${y + length + 3}" fill="#8A9B7A"/>`;
  } else {
    return `<line x1="${x}" y1="${y}" x2="${x + length}" y2="${y}" class="grain-line"/>
            <polygon points="${x + 2},${y - 3} ${x + 2},${y + 3} ${x - 3},${y}" fill="#8A9B7A"/>
            <polygon points="${x + length - 2},${y - 3} ${x + length - 2},${y + 3} ${x + length + 3},${y}" fill="#8A9B7A"/>`;
  }
}

// 缝份虚线
function drawSeamAllowance(points, offset) {
  // 简化：在每个直角段画偏移虚线
  // 实际生产中缝份是固定的SEAM_ALLOWANCE
  return ''; // 复杂曲线缝份留待后续优化
}

/* ===========================================================
   纸样定义库
   每个纸样函数: (measurements) => { svg, info }
   measurements: { neck, chest, back, ... }
   =========================================================== */

const PATTERN_LIBRARY = {

  /* ============ 1. 宠物口水巾 Bib ============ */
  bib: {
    id: 'bib',
    name: '宠物口水巾',
    category: 'accessory',
    icon: '🎀',
    description: '防脏护颈，适合进食/外出佩戴',
    defaultTheme: 'sage',
    requiredMeasurements: ['neck'],
    optionalMeasurements: ['chest'],
    estimate: (m) => ({ fabric: 0.25, lining: 0.25, interfacing: 0.2 }),
    accessories: ['魔术贴 1对', '包边条 1米'],
    generate: function(m) {
      const neck = m.neck || 24;
      const chest = m.chest || neck * 1.6;
      // 颈口半径
      const neckRadius = neck / (2 * Math.PI) * 10; // mm, 转换
      const r = neckRadius;
      // 口水巾主体梯形
      const topW = neck * 0.6 * 10; // 上宽 mm
      const botW = chest * 0.5 * 10; // 下宽 mm
      const height = (neck * 0.9) * 10; // 高 mm
      // 调整为合理范围
      const W = Math.max(topW, 80);
      const B = Math.max(botW, 140);
      const H = Math.max(height, 100);
      // 颈口下凹弧
      const dip = r * 1.5;

      const cx = B / 2;
      const svgBody = `
        <!-- 主体梯形 -->
        ${drawPoly([
          [cx - W/2, 0],
          [cx + W/2, 0],
          [B, H],
          [0, H]
        ])}
        <!-- 颈口凹陷弧 -->
        ${drawPath(`M ${cx - W/2 + 5} 0 Q ${cx} ${dip} ${cx + W/2 - 5} 0`, { lineType: 'cut-line' })}
        <!-- 标注 -->
        ${drawDimLine(cx - W/2, -8, cx + W/2, -8, `颈口宽 ${(W/10).toFixed(1)}cm`)}
        ${drawDimLine(0, H, B, H, `下摆宽 ${(B/10).toFixed(1)}cm`, { offset: 8 })}
        ${drawLabel(cx, H/2, '口水巾主体')}
        ${drawGrainLine(cx, 10, H - 20, { vertical: true })}
        ${drawLabel(cx, H + 12, '注：对折裁剪，颈口处加2cm缝份', { type: 'label' })}
      `;
      const totalW = B;
      const totalH = H + 30;
      return { svg: svgWrap(totalW, totalH, svgBody), info: { w: totalW, h: totalH } };
    }
  },

  /* ============ 2. 宠物遮阳帽 Sun Hat ============ */
  hat: {
    id: 'hat',
    name: '宠物遮阳帽',
    category: 'accessory',
    icon: '👒',
    description: '防晒遮阳，可调松紧',
    defaultTheme: 'cream',
    requiredMeasurements: ['neck'],
    optionalMeasurements: [],
    estimate: (m) => ({ fabric: 0.3, interfacing: 0.2 }),
    accessories: ['松紧带 0.3米', '帽檐包边条 1米'],
    generate: function(m) {
      const neck = m.neck || 24;
      // 帽顶直径约为头围/π
      const headR = (neck / (2 * Math.PI)) * 10; // mm
      const R = Math.max(headR * 1.1, 40);
      // 帽檐外径
      const brimR = R * 2.2;
      const cx = brimR + 20;
      const cy = brimR + 20;

      // 帽顶圆 + 帽檐圆环
      const svgBody = `
        <!-- 帽檐外圆 -->
        <circle cx="${cx}" cy="${cy}" r="${brimR}" class="cut-line"/>
        <!-- 帽顶位置（内圆） -->
        <circle cx="${cx}" cy="${cy}" r="${R}" class="cut-line"/>
        <!-- 帽顶曲面对折辅助线 -->
        <circle cx="${cx}" cy="${cy}" r="${R * 0.95}" class="fold-line"/>
        <!-- 经纬纱线（从中心放射） -->
        ${drawGrainLine(cx, 5, brimR * 2 - 10, { vertical: true })}
        ${drawLabel(cx, -8, '帽檐 (圆环)', { type: 'title' })}
        ${drawDimLine(cx, 0, cx + brimR, 0, `外径 ${(brimR * 2 / 10).toFixed(1)}cm`)}
        ${drawDimLine(cx, 0, cx + R, 0, `帽顶径 ${(R * 2 / 10).toFixed(1)}cm`)}
      `;
      // 帽顶部分（半球展开用四片三角)
      const triH = R * 1.2; // 三角形高
      const triW = R * 0.95; // 底边宽
      const svgTop = `
        <!-- 帽顶1/4片 (裁4片) -->
        ${drawPoly([
          [0, 0],
          [triW, 0],
          [triW/2, triH]
        ])}
        <!-- 对折中线 -->
        ${drawPath(`M ${triW/2} 0 L ${triW/2} ${triH}`, { lineType: 'fold-line' })}
        ${drawLabel(triW/2, -8, '帽顶1/4片 ×4', { type: 'title' })}
        ${drawDimLine(0, 0, triW, 0, `底 ${(triW/10).toFixed(1)}cm`)}
        ${drawGrainLine(triW/2, 5, triH - 10, { vertical: true })}
      `;
      const fullSvg = svgBody + '<br>' + svgWrap(triW, triH + 20, svgTop);
      return { svg: fullSvg, info: { w: brimR * 2 + 40, h: brimR * 2 + 40 } };
    }
  },

  /* ============ 3. 宠物胸背 Harness ============ */
  harness: {
    id: 'harness',
    name: '宠物胸背',
    category: 'harness',
    icon: '🐕',
    description: 'H型胸背带，可调节',
    defaultTheme: 'rose',
    requiredMeasurements: ['neck', 'chest'],
    optionalMeasurements: ['back'],
    estimate: (m) => ({ fabric: 0.4, webbing: 1.5 }),
    accessories: ['D环 1个', '调节扣 2个', '插扣 1对', '织带 1.5米'],
    generate: function(m) {
      const neck = m.neck || 24;
      const chest = m.chest || 38;
      const back = m.back || 28;
      // 颈围带
      const neckBand = neck * 10; // mm
      // 胸围带
      const chestBand = chest * 10;
      // 背长连接
      const backLen = back * 10;

      // 绘制带宽标准 25mm
      const bandW = 25;
      const pad = 20;

      // 颈带
      const svgNeck = `
        ${drawRect(0, 0, neckBand, bandW)}
        ${drawLabel(neckBand/2, -8, `颈带 ${(neck).toFixed(1)}cm`, { type: 'title' })}
        ${drawGrainLine(neckBand/2, 5, neckBand - 10, { vertical: false })}
      `;
      // 胸带
      const svgChest = `
        ${drawRect(0, 0, chestBand, bandW)}
        ${drawLabel(chestBand/2, -8, `胸带 ${(chest).toFixed(1)}cm`, { type: 'title' })}
        ${drawGrainLine(chestBand/2, 5, chestBand - 10, { vertical: false })}
      `;
      // 背长连接片
      const svgBack = `
        ${drawRect(0, 0, bandW, backLen)}
        ${drawLabel(bandW/2, -8, `背连接片 ${(back).toFixed(1)}cm`, { type: 'title' })}
        ${drawGrainLine(bandW/2, 5, backLen - 10, { vertical: true })}
      `;
      // 组合
      const fullSvg = `
        ${svgWrap(neckBand, bandW + 30, svgNeck)}
        <div style="height:16px"></div>
        ${svgWrap(chestBand, bandW + 30, svgChest)}
        <div style="height:16px"></div>
        ${svgWrap(bandW, backLen + 30, svgBack)}
      `;
      return { svg: fullSvg, info: { w: Math.max(neckBand, chestBand), h: (bandW + 30) * 3 + backLen } };
    }
  },

  /* ============ 4. 宠物上衣 Top ============ */
  top: {
    id: 'top',
    name: '宠物上衣',
    category: 'clothing',
    icon: '👕',
    description: '基础款前开襟上衣',
    defaultTheme: 'woody',
    requiredMeasurements: ['neck', 'chest', 'back'],
    optionalMeasurements: [],
    estimate: (m) => ({ fabric: 0.6, lining: 0.4, interfacing: 0.2 }),
    accessories: ['魔术贴 2对', '包边条 2米', '纽扣 4颗 (可选)'],
    generate: function(m) {
      const neck = m.neck || 24;
      const chest = m.chest || 38;
      const back = m.back || 28;

      // 后片: 胸围/4 + 缝份，背长 + 缝份
      const halfChest = (chest / 4) * 10 + SEAM_ALLOWANCE * 10; // mm
      const backLen = back * 10 + SEAM_ALLOWANCE * 10 * 2; // mm

      // 前片（分左右两片，前开襟）
      const frontHalfW = halfChest * 0.9; // 略窄
      const frontH = backLen * 0.95;

      // 袖片（简化为方形袖）
      const sleeveW = (neck * 0.7) * 10; // 袖口周长/2
      const sleeveH = (chest * 0.25) * 10; // 袖深

      // 后片
      const svgBackPiece = `
        <!-- 后片 -->
        ${drawPoly([
          [0, 0],                                    // 左上
          [halfChest * 2, 0],                         // 右上
          [halfChest * 2 + 10, backLen * 0.2],       // 右袖窿
          [halfChest * 2, backLen * 0.4],             // 右腰
          [halfChest * 2, backLen],                   // 右下
          [0, backLen],                               // 左下
          [0, backLen * 0.4],                         // 左腰
          [-10, backLen * 0.2],                       // 左袖窿
        ])}
        <!-- 颈口弧 -->
        ${drawPath(`M 10 0 Q ${halfChest} -10 ${halfChest * 2 - 10} 0`, { lineType: 'cut-line' })}
        ${drawLabel(halfChest, -10, '后片 ×1 对折', { type: 'title' })}
        ${drawDimLine(0, backLen + 8, halfChest * 2, backLen + 8, `胸/4×2 ${(halfChest * 2 / 10).toFixed(1)}cm`)}
        ${drawGrainLine(halfChest, 10, backLen - 20, { vertical: true })}
      `;

      // 前片左
      const svgFrontLeft = `
        <!-- 前片左 -->
        ${drawPoly([
          [0, 0],
          [frontHalfW, 0],
          [frontHalfW, frontH * 0.4],
          [frontHalfW, frontH],
          [0, frontH],
        ])}
        <!-- 颈口 -->
        ${drawPath(`M 5 0 Q ${frontHalfW/2} -8 ${frontHalfW - 5} 0`, { lineType: 'cut-line' })}
        ${drawLabel(frontHalfW/2, -10, '前片左 ×1', { type: 'title' })}
        ${drawGrainLine(frontHalfW/2, 5, frontH - 10, { vertical: true })}
      `;

      // 袖片
      const svgSleeve = `
        ${drawRect(0, 0, sleeveW, sleeveH)}
        ${drawPath(`M 0 0 Q ${sleeveW/2} -8 ${sleeveW} 0`, { lineType: 'cut-line' })}
        ${drawLabel(sleeveW/2, -10, '袖片 ×2', { type: 'title' })}
        ${drawGrainLine(sleeveW/2, 5, sleeveH - 10, { vertical: true })}
      `;

      const fullSvg = `
        ${svgWrap(halfChest * 2 + 20, backLen + 30, svgBackPiece)}
        <div style="height:14px"></div>
        ${svgWrap(frontHalfW + 20, frontH + 30, svgFrontLeft)}
        <div style="height:14px"></div>
        ${svgWrap(sleeveW + 20, sleeveH + 30, svgSleeve)}
      `;
      return { svg: fullSvg, info: { w: halfChest * 2 + 40, h: backLen + frontH + sleeveH + 90 } };
    }
  },

  /* ============ 5. 拉绳玩具 Pull Toy ============ */
  pulltoy: {
    id: 'pulltoy',
    name: '拉绳玩具',
    category: 'toy',
    icon: '🧶',
    description: '编织拉绳，洁齿互动',
    defaultTheme: 'sage',
    requiredMeasurements: [],
    optionalMeasurements: [],
    fixedSize: { length: 30, diameter: 3 },
    estimate: () => ({ rope: 2.5 }),
    accessories: [],
    generate: function(m) {
      // 不需要宠物尺寸，标准长度
      const L = 300; // mm 长
      const D = 30;  // mm 直径
      const strands = 4; // 4股编

      const svgBody = `
        <!-- 拉绳示意（4股编织） -->
        ${drawRect(0, 0, L, D, { lineType: 'cut-line' })}
        <!-- 编织纹路示意 -->
        ${[...Array(8)].map((_, i) => {
          const x = i * (L / 8);
          return `<line x1="${x}" y1="0" x2="${x + L/16}" y2="${D}" class="fold-line" stroke="#A89071" stroke-width="0.5"/>
                  <line x1="${x + L/16}" y1="0" x2="${x + L/8}" y2="${D}" class="fold-line" stroke="#A89071" stroke-width="0.5"/>`;
        }).join('')}
        <!-- 两端打结示意 -->
        <circle cx="0" cy="${D/2}" r="${D/2 + 5}" class="cut-line" fill="#F6EFE4"/>
        <circle cx="${L}" cy="${D/2}" r="${D/2 + 5}" class="cut-line" fill="#F6EFE4"/>
        ${drawLabel(L/2, -8, `拉绳玩具 标准30cm ×4股`, { type: 'title' })}
        ${drawGrainLine(L/2, 5, D - 10, { vertical: true })}
        ${drawLabel(L/2, D + 12, '注：使用棉绳/聚酯绳，按图打结两端', { type: 'label' })}
      `;
      return { svg: svgWrap(L + 40, D + 40, svgBody), info: { w: L + 40, h: D + 40 } };
    }
  },

  /* ============ 6. 宠物窝 Bed ============ */
  bed: {
    id: 'bed',
    name: '宠物窝垫',
    category: 'bed',
    icon: '🛏️',
    description: '圆形软垫，可拆洗',
    defaultTheme: 'cream',
    requiredMeasurements: ['back'],
    optionalMeasurements: [],
    estimate: (m) => ({ fabric: 1.2, lining: 1.2, filling: 0.5 }),
    accessories: ['拉链 1条 40cm', '填充棉 500g'],
    generate: function(m) {
      const back = m.back || 28;
      // 窝直径 = 背长 × 2.5
      const dia = back * 2.5 * 10; // mm
      const R = dia / 2;
      const cx = R + 20, cy = R + 20;

      const svgBody = `
        <!-- 外圆（布料裁剪） -->
        <circle cx="${cx}" cy="${cy}" r="${R}" class="cut-line"/>
        <!-- 内圆（缝合线） -->
        <circle cx="${cx}" cy="${cy}" r="${R * 0.85}" class="seam-line"/>
        <!-- 中心点 -->
        <circle cx="${cx}" cy="${cy}" r="2" fill="#A89071"/>
        ${drawLabel(cx, -8, `窝垫 直径${(dia/10).toFixed(1)}cm`, { type: 'title' })}
        ${drawDimLine(cx, cy, cx + R, cy, `半径 ${(R/10).toFixed(1)}cm`)}
        ${drawGrainLine(cx, cy - R + 10, R * 2 - 20, { vertical: true })}
        ${drawLabel(cx, cy + R + 12, '注：裁2片（上下表布）+ 1片填充棉', { type: 'label' })}
      `;
      return { svg: svgWrap(dia + 40, dia + 40, svgBody), info: { w: dia + 40, h: dia + 40 } };
    }
  },

  /* ============ 7. 宠物包 Carrier ============ */
  carrier: {
    id: 'carrier',
    name: '宠物外出包',
    category: 'carrier',
    icon: '👜',
    description: '简易托特式外出包',
    defaultTheme: 'cream',
    requiredMeasurements: ['back'],
    optionalMeasurements: ['chest'],
    estimate: (m) => ({ fabric: 1.0, lining: 0.8, interfacing: 0.5 }),
    accessories: ['拉链 1条 60cm', '织带 2米', 'D环 2个', '调节扣 2个'],
    generate: function(m) {
      const back = m.back || 28;
      const chest = m.chest || back * 1.5;
      // 包尺寸 = 背长 × 1.4（高）, 宽 = 胸围 × 0.4, 深 = 背长 × 0.6
      const H = back * 1.4 * 10; // mm
      const W = chest * 0.4 * 10;
      const D = back * 0.6 * 10;

      // 包身展开（前后片+侧片+底片）
      // 简化为前后2片 + 侧围1片
      const svgFront = `
        ${drawRect(0, 0, W, H)}
        ${drawLabel(W/2, -8, `前/后片 ×2 ${(W/10).toFixed(1)}×${(H/10).toFixed(1)}cm`, { type: 'title' })}
        ${drawGrainLine(W/2, 5, H - 10, { vertical: true })}
        <!-- 拉链位置 -->
        ${drawPath(`M 5 5 L ${W - 5} 5`, { lineType: 'seam-line' })}
      `;
      // 侧围（长条，宽=W×2+D×2，高=H）
      const sideLen = W * 2 + D * 2;
      const svgSide = `
        ${drawRect(0, 0, sideLen, H)}
        ${drawLabel(sideLen/2, -8, `侧围 ×1 ${(sideLen/10).toFixed(1)}cm`, { type: 'title' })}
        <!-- 折痕 -->
        ${drawPath(`M ${W} 0 L ${W} ${H}`, { lineType: 'fold-line' })}
        ${drawPath(`M ${W + D} 0 L ${W + D} ${H}`, { lineType: 'fold-line' })}
        ${drawPath(`M ${2*W + D} 0 L ${2*W + D} ${H}`, { lineType: 'fold-line' })}
        ${drawGrainLine(sideLen/2, 5, H - 10, { vertical: true })}
      `;
      // 提手
      const handleLen = 300; // 30cm
      const handleW = 40;    // 4cm
      const svgHandle = `
        ${drawRect(0, 0, handleLen, handleW)}
        ${drawLabel(handleLen/2, -8, '提手 ×2', { type: 'title' })}
        ${drawGrainLine(handleLen/2, 5, handleW - 10, { vertical: true })}
      `;

      const fullSvg = `
        ${svgWrap(W + 20, H + 30, svgFront)}
        <div style="height:14px"></div>
        ${svgWrap(sideLen + 20, H + 30, svgSide)}
        <div style="height:14px"></div>
        ${svgWrap(handleLen + 20, handleW + 30, svgHandle)}
      `;
      return { svg: fullSvg, info: { w: sideLen + 40, h: H * 3 + 90 } };
    }
  },

};

/* ===========================================================
   纸样选择与生成主控
   =========================================================== */
function getPatternById(id) {
  return PATTERN_LIBRARY[id];
}

function listPatterns(category = null) {
  return Object.values(PATTERN_LIBRARY).filter(p => {
    if (!category || category === 'all') return true;
    return p.category === category;
  });
}

function generatePattern(patternId, measurements) {
  const pattern = PATTERN_LIBRARY[patternId];
  if (!pattern) return { error: '纸样未找到' };
  return pattern.generate(measurements);
}
