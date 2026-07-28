/* ===========================================================
   Pet Studio — 用料计算器
   输入: 纸样规格、件数、面料幅宽
   输出: 需要采购的米数 + 辅料清单
   =========================================================== */

/**
 * 计算采购米数
 * @param {Object} patternEstimate - 纸样预估值，如 { fabric: 0.6, lining: 0.4, interfacing: 0.2 }
 * @param {number} quantity - 件数
 * @param {number} fabricWidth - 面料实际幅宽cm（来自数据库）
 * @param {number} standardWidth - 标准参考幅宽（默认150cm）
 * @returns {Object} { totalMeters, breakdown }
 */
function calculateFabric(patternEstimate, quantity, fabricWidth, standardWidth = 150) {
  const breakdown = {};
  let totalMeters = 0;

  for (const [key, value] of Object.entries(patternEstimate)) {
    // 单件用量按幅宽比例调整：窄幅多耗料
    const widthRatio = standardWidth / (fabricWidth || standardWidth);
    const perItemMeters = value * widthRatio;
    const subTotal = perItemMeters * quantity;
    // 加 8% 损耗（裁剪损耗+预缩水）
    const withWaste = subTotal * 1.08;
    // 向上取整到 0.1 米
    const rounded = Math.ceil(withWaste * 10) / 10;
    breakdown[key] = {
      perItem: perItemMeters.toFixed(2),
      subTotal: subTotal.toFixed(2),
      withWaste: withWaste.toFixed(2),
      rounded: rounded.toFixed(1),
      widthRatio: widthRatio.toFixed(2),
    };
    totalMeters += rounded;
  }

  return {
    totalMeters: totalMeters.toFixed(1),
    breakdown,
  };
}

/**
 * 计算辅料清单
 * @param {Array} accessoriesList - 纸样所需辅料列表（字符串描述）
 * @param {number} quantity - 件数
 * @returns {Array} 辅料清单
 */
function calculateAccessories(accessoriesList, quantity) {
  return accessoriesList.map(desc => {
    // 尝试从辅料库匹配
    const matched = getAccessoryByName(desc.split(' ')[0]) || {};
    // 解析数量
    const qtyMatch = desc.match(/(\d+)/);
    const perItemQty = qtyMatch ? parseInt(qtyMatch[1]) : 1;
    const totalQty = perItemQty * quantity;
    return {
      name: desc,
      matched_name: matched.name || desc,
      per_item_qty: perItemQty,
      total_qty: totalQty,
      unit_price: matched.price || 0,
      total_price: ((matched.price || 0) * totalQty / perItemQty).toFixed(2),
      url: matched.url || '#',
    };
  });
}

/**
 * 完整用料计算
 */
function calculateFullMaterials(patternId, measurements, quantity, fabricId) {
  const pattern = PATTERN_LIBRARY[patternId];
  if (!pattern) return { error: '纸样未找到' };

  const estimate = pattern.estimate(measurements);
  const fabric = FABRIC_DB.find(f => f.id === fabricId) || FABRIC_DB[0];

  const fabricCalc = calculateFabric(estimate, quantity, fabric.width_cm);
  const accessoryCalc = calculateAccessories(pattern.accessories || [], quantity);

  // 总价估算
  const fabricCost = parseFloat(fabricCalc.totalMeters) * fabric.price_yuan_per_m;
  const accessoryCost = accessoryCalc.reduce((sum, a) => sum + parseFloat(a.total_price || 0), 0);
  const totalCost = fabricCost + accessoryCost;

  return {
    pattern_name: pattern.name,
    quantity,
    fabric: {
      name: fabric.name,
      width_cm: fabric.width_cm,
      price_per_m: fabric.price_yuan_per_m,
      total_meters: fabricCalc.totalMeters,
      breakdown: fabricCalc.breakdown,
      subtotal: fabricCost.toFixed(2),
      url: fabric.url,
    },
    accessories: accessoryCalc,
    accessory_subtotal: accessoryCost.toFixed(2),
    grand_total: totalCost.toFixed(2),
  };
}

/**
 * 生成可打印用料清单 HTML
 */
function renderMaterialList(calc) {
  if (calc.error) return `<div class="empty-state"><div class="emoji">⚠️</div>${calc.error}</div>`;

  let html = `<div class="calc-result">`;

  // 主面料
  html += `<div class="calc-row">
    <span class="label">主面料：${calc.fabric.name}</span>
    <span class="value">${calc.fabric.total_meters} 米</span>
  </div>`;
  html += `<div class="calc-row">
    <span class="label" style="font-size:0.8rem;color:var(--text-light);">幅宽 ${calc.fabric.width_cm}cm，单价 ¥${calc.fabric.price_per_m}/米</span>
    <span class="value" style="font-size:0.85rem;">¥${calc.fabric.subtotal}</span>
  </div>`;

  // 用量分解
  for (const [part, detail] of Object.entries(calc.fabric.breakdown)) {
    const partName = { fabric: '表布', lining: '里布', interfacing: '黏合衬', filling: '填充棉', rope: '棉绳', webbing: '织带' }[part] || part;
    html += `<div class="calc-row" style="font-size:0.78rem;color:var(--text-light);">
      <span class="label">　${partName}（单件${detail.perItem}米 × ${calc.quantity}件 × 损耗8%）</span>
      <span class="value">${detail.rounded} 米</span>
    </div>`;
  }

  // 辅料
  if (calc.accessories.length > 0) {
    html += `<div style="margin-top:14px;padding-top:10px;border-top:1px dashed var(--cream-300);">
      <div style="font-family:var(--font-serif);font-size:0.9rem;color:var(--text-dark);margin-bottom:6px;">辅料清单</div>`;
    calc.accessories.forEach(a => {
      html += `<div class="calc-row" style="font-size:0.82rem;">
        <span class="label">${a.matched_name} ×${a.total_qty}</span>
        <span class="value">¥${a.total_price}</span>
      </div>`;
    });
    html += `<div class="calc-row">
      <span class="label" style="font-size:0.82rem;color:var(--text-light);">辅料小计</span>
      <span class="value" style="font-size:0.9rem;">¥${calc.accessory_subtotal}</span>
    </div>`;
    html += `</div>`;
  }

  // 总计
  html += `<div class="calc-row calc-total">
    <span class="label">合计采购预算</span>
    <span class="value">¥${calc.grand_total}</span>
  </div>`;

  html += `</div>`;
  return html;
}
