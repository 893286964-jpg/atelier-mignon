/* ===========================================================
   Atelier Mignon · 移动APP主逻辑
   含: 制版流程 + 宠物档案 + 相机量体 + PDF导出分享
   =========================================================== */

// ============ 应用状态 ============
const state = {
  selectedPattern: null,
  selectedTheme: null,
  selectedFabric: null,
  measurements: { neck: 24, chest: 38, back: 28 },
  quantity: 1,
  paperSize: 'A3',
  patternResult: null,
  materialCalc: null,
  currentTab: 'studio',
  currentPet: null, // 编辑中的宠物档案
};

// ============ 宠物档案管理（localStorage） ============
const PET_STORE_KEY = 'atelier_mignon_pets';

function getPets() {
  try {
    return JSON.parse(localStorage.getItem(PET_STORE_KEY) || '[]');
  } catch { return []; }
}

function savePets(pets) {
  localStorage.setItem(PET_STORE_KEY, JSON.stringify(pets));
}

function addOrUpdatePet(pet) {
  const pets = getPets();
  if (pet.id) {
    const idx = pets.findIndex(p => p.id === pet.id);
    if (idx >= 0) pets[idx] = pet;
    else pets.push(pet);
  } else {
    pet.id = 'pet_' + Date.now();
    pet.created = new Date().toISOString();
    pets.push(pet);
  }
  savePets(pets);
  return pet;
}

function deletePet(id) {
  const pets = getPets().filter(p => p.id !== id);
  savePets(pets);
  renderPetList();
  showToast('已删除');
}

function renderPetList() {
  const list = document.getElementById('petList');
  const pets = getPets();
  if (pets.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <div class="emoji">🐾</div>
        <p>还没有添加宠物档案</p>
        <p style="font-size:0.78rem;">点击下方按钮添加你的第一只宠物</p>
      </div>`;
    return;
  }
  list.innerHTML = pets.map(p => {
    const sizes = [];
    if (p.neck) sizes.push(`颈${p.neck}cm`);
    if (p.chest) sizes.push(`胸${p.chest}cm`);
    if (p.back) sizes.push(`背${p.back}cm`);
    return `
      <div class="pet-profile-card">
        <div class="pet-avatar">${p.photo ? `<img src="${p.photo}" alt="${p.name}">` : getDefaultPetEmoji(p.type)}</div>
        <div class="pet-info">
          <div class="pet-name">${p.name || '未命名'}</div>
          <div class="pet-breed">${p.breed || p.type || '宠物'} · ${p.birthdate || ''}</div>
          <div class="pet-sizes">${sizes.map(s => `<span>${s}</span>`).join('')}</div>
        </div>
        <div class="pet-actions">
          <button class="btn btn-sm" onclick="usePetMeasure('${p.id}')">📏 用此尺寸</button>
          <button class="btn btn-sm" onclick="openPetEditor('${p.id}')">编辑</button>
          <button class="btn btn-sm" style="color:var(--danger);font-size:0.72rem;" onclick="confirmDeletePet('${p.id}')">删除</button>
        </div>
      </div>`;
  }).join('');
}

function getDefaultPetEmoji(type) {
  const map = { dog: '🐶', cat: '🐱', rabbit: '🐰', other: '🐾' };
  return map[type] || '🐾';
}

function openPetEditor(id) {
  const pet = id ? getPets().find(p => p.id === id) : {};
  state.currentPet = pet;
  const modal = `
    <div class="modal-overlay" onclick="closeModal(event)">
      <div class="modal-sheet" onclick="event.stopPropagation()">
        <div class="modal-handle"></div>
        <div class="modal-title">${id ? '编辑宠物' : '添加宠物'}</div>

        <div class="input-group">
          <label>名字</label>
          <input type="text" id="petName" value="${pet.name || ''}" placeholder="给Ta起个名字">
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div class="input-group">
            <label>类型</label>
            <select id="petType">
              <option value="dog" ${pet.type==='dog'?'selected':''}>🐶 狗</option>
              <option value="cat" ${pet.type==='cat'?'selected':''}>🐱 猫</option>
              <option value="rabbit" ${pet.type==='rabbit'?'selected':''}>🐰 兔</option>
              <option value="other" ${pet.type==='other'?'selected':''}>🐾 其他</option>
            </select>
          </div>
          <div class="input-group">
            <label>品种</label>
            <input type="text" id="petBreed" value="${pet.breed || ''}" placeholder="如:泰迪">
          </div>
        </div>

        <div class="input-group">
          <label>出生日期（可选）</label>
          <input type="date" id="petBirth" value="${pet.birthdate || ''}">
        </div>

        <div style="font-size:0.85rem;color:var(--text-dark);margin:14px 0 8px;font-family:var(--font-serif);">尺寸数据 (cm)</div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;">
          <div class="input-group">
            <label>领围</label>
            <div class="input-with-unit">
              <input type="number" id="petNeck" value="${pet.neck || ''}" step="0.5">
              <span class="unit">cm</span>
            </div>
          </div>
          <div class="input-group">
            <label>胸围</label>
            <div class="input-with-unit">
              <input type="number" id="petChest" value="${pet.chest || ''}" step="0.5">
              <span class="unit">cm</span>
            </div>
          </div>
          <div class="input-group">
            <label>背长</label>
            <div class="input-with-unit">
              <input type="number" id="petBack" value="${pet.back || ''}" step="0.5">
              <span class="unit">cm</span>
            </div>
          </div>
        </div>

        <div style="display:flex;gap:10px;margin-top:20px;">
          <button class="btn" style="flex:1;" onclick="closeModal()">取消</button>
          <button class="btn btn-rose" style="flex:1;" onclick="savePetFromEditor('${id || ''}')">保存</button>
        </div>
      </div>
    </div>`;
  document.getElementById('modalContainer').innerHTML = modal;
}

function savePetFromEditor(id) {
  const pet = {
    id: id || undefined,
    name: document.getElementById('petName').value.trim(),
    type: document.getElementById('petType').value,
    breed: document.getElementById('petBreed').value.trim(),
    birthdate: document.getElementById('petBirth').value,
    neck: parseFloat(document.getElementById('petNeck').value) || null,
    chest: parseFloat(document.getElementById('petChest').value) || null,
    back: parseFloat(document.getElementById('petBack').value) || null,
  };
  if (!pet.name) { showToast('请填写名字'); return; }
  addOrUpdatePet(pet);
  closeModal();
  renderPetList();
  showToast('已保存 ✓');
}

function confirmDeletePet(id) {
  const modal = `
    <div class="modal-overlay" onclick="closeModal(event)">
      <div class="modal-sheet" onclick="event.stopPropagation()" style="max-width:320px;text-align:center;">
        <div class="modal-handle"></div>
        <div style="font-size:2rem;margin-bottom:10px;">🗑️</div>
        <div style="font-family:var(--font-serif);font-size:1.1rem;margin-bottom:8px;">确定删除这个宠物档案？</div>
        <div style="font-size:0.78rem;color:var(--text-light);margin-bottom:20px;">此操作不可撤销</div>
        <div style="display:flex;gap:10px;">
          <button class="btn" style="flex:1;" onclick="closeModal()">取消</button>
          <button class="btn" style="flex:1;color:#fff;background:var(--danger);border-color:var(--danger);" onclick="deletePet('${id}')">删除</button>
        </div>
      </div>
    </div>`;
  document.getElementById('modalContainer').innerHTML = modal;
}

function usePetMeasure(id) {
  const pet = getPets().find(p => p.id === id);
  if (!pet) return;
  state.measurements = {
    neck: pet.neck || 24,
    chest: pet.chest || 38,
    back: pet.back || 28,
  };
  // 跳到制版Tab并填充
  switchTab('studio');
  setTimeout(() => {
    // 选了纸样才显示量尺寸
    if (state.selectedPattern) {
      showSection('section-measure');
      document.getElementById('neckSize').value = pet.neck || '';
      document.getElementById('chestSize').value = pet.chest || '';
      document.getElementById('backSize').value = pet.back || '';
      showToast(`已应用 ${pet.name} 的尺寸`);
    } else {
      showToast('请先选择纸样类型');
    }
  }, 300);
}

function saveMeasureToProfile() {
  const neck = parseFloat(document.getElementById('neckSize').value);
  const chest = parseFloat(document.getElementById('chestSize').value);
  const back = parseFloat(document.getElementById('backSize').value);
  // 打开档案编辑器并预填尺寸
  state.currentPet = state.currentPet || {};
  openPetEditor('');
  setTimeout(() => {
    document.getElementById('petNeck').value = neck || '';
    document.getElementById('petChest').value = chest || '';
    document.getElementById('petBack').value = back || '';
    document.getElementById('petName').focus();
  }, 100);
}

// ============ 相机量体 ============
let cameraStream = null;
let cameraCanvas = null;
let cameraVideo = null;

function openCameraMeasure() {
  const modal = `
    <div class="modal-overlay" onclick="closeModal(event)">
      <div class="modal-sheet" onclick="event.stopPropagation()">
        <div class="modal-handle"></div>
        <div class="modal-title">📸 相机量体</div>

        <div style="background:var(--cream-100);border-radius:var(--radius-sm);padding:12px;margin-bottom:14px;font-size:0.78rem;color:var(--text-body);line-height:1.6;">
          <div style="font-weight:600;margin-bottom:4px;">使用方法：</div>
          1. 在宠物旁边放一张 <b>A4纸</b> 作为参照物<br>
          2. 从正上方拍摄，让宠物和A4纸都在画面内<br>
          3. 在照片上点击三个测量点<br>
          4. 系统按A4纸比例自动换算尺寸
        </div>

        <div class="camera-view" id="cameraView">
          <video id="cameraVideo" autoplay playsinline></video>
          <canvas id="cameraCanvas" style="display:none;"></canvas>
          <div class="camera-overlay" id="cameraOverlay">
            <div class="camera-guide" style="top:10%;left:10%;right:10%;bottom:10%;"></div>
            <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);color:#fff;font-size:0.8rem;text-align:center;background:rgba(0,0,0,0.4);padding:8px 16px;border-radius:8px;">
              将A4纸和宠物置于框内
            </div>
          </div>
        </div>

        <div class="camera-controls">
          <button class="btn" onclick="closeCameraMeasure()">取消</button>
          <button class="shutter-btn" onclick="captureMeasurePhoto()"></button>
          <button class="btn" onclick="switchCamera()">🔄</button>
        </div>

        <div id="measurePointsPanel" style="display:none;margin-top:14px;">
          <div style="font-size:0.85rem;color:var(--text-dark);margin-bottom:8px;font-family:var(--font-serif);">点击照片标记测量点</div>
          <div id="pointsList" style="font-size:0.78rem;color:var(--text-light);margin-bottom:10px;">尚未标记任何点</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button class="btn btn-sm" onclick="setPointType('neck')">标记 领围</button>
            <button class="btn btn-sm" onclick="setPointType('chest')">标记 胸围</button>
            <button class="btn btn-sm" onclick="setPointType('back1')">标记 背长起</button>
            <button class="btn btn-sm" onclick="setPointType('back2')">标记 背长止</button>
            <button class="btn btn-sm" onclick="setPointType('ref1')">参照物起</button>
            <button class="btn btn-sm" onclick="setPointType('ref2')">参照物止</button>
          </div>
          <button class="btn btn-rose" style="width:100%;margin-top:10px;" onclick="calculateFromPoints()">计算尺寸</button>
          <div id="measureResult" style="display:none;"></div>
        </div>
      </div>
    </div>`;
  document.getElementById('modalContainer').innerHTML = modal;

  // 启动相机
  startCamera();
}

async function startCamera() {
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment' },
      audio: false
    });
    cameraVideo = document.getElementById('cameraVideo');
    cameraVideo.srcObject = cameraStream;
  } catch (err) {
    showToast('无法访问相机：' + err.message);
    // 显示文件上传备选
    showCameraFallback();
  }
}

function showCameraFallback() {
  const view = document.getElementById('cameraView');
  if (view) {
    view.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;color:#fff;padding:20px;">
        <div style="font-size:2rem;margin-bottom:10px;">📷</div>
        <p style="font-size:0.85rem;text-align:center;margin-bottom:14px;">相机不可用，请上传照片</p>
        <input type="file" accept="image/*" onchange="loadMeasurePhoto(event)" style="font-size:0.8rem;">
      </div>`;
  }
}

function loadMeasurePhoto(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    showCapturedPhoto(e.target.result);
  };
  reader.readAsDataURL(file);
}

function switchCamera() {
  if (!cameraStream) return;
  const tracks = cameraStream.getVideoTracks();
  if (tracks.length > 0) {
    const facingMode = tracks[0].getSettings().facingMode;
    const newMode = facingMode === 'environment' ? 'user' : 'environment';
    cameraStream.getTracks().forEach(t => t.stop());
    navigator.mediaDevices.getUserMedia({ video: { facingMode: newMode }, audio: false })
      .then(stream => {
        cameraStream = stream;
        cameraVideo.srcObject = stream;
      })
      .catch(() => showToast('切换失败'));
  }
}

function captureMeasurePhoto() {
  if (!cameraVideo) return;
  const canvas = document.getElementById('cameraCanvas');
  const ctx = canvas.getContext('2d');
  canvas.width = cameraVideo.videoWidth;
  canvas.height = cameraVideo.videoHeight;
  ctx.drawImage(cameraVideo, 0, 0);

  // 停止相机
  if (cameraStream) {
    cameraStream.getTracks().forEach(t => t.stop());
    cameraStream = null;
  }

  const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
  showCapturedPhoto(dataUrl);
}

function showCapturedPhoto(dataUrl) {
  const view = document.getElementById('cameraView');
  view.innerHTML = `
    <img id="capturedImg" src="${dataUrl}" style="width:100%;height:100%;object-fit:contain;">
    <canvas id="pointCanvas" style="position:absolute;top:0;left:0;width:100%;height:100%;"></canvas>`;
  // 显示打点面板
  document.getElementById('measurePointsPanel').style.display = 'block';
  // 初始化点存储
  window._measurePoints = {};
  window._currentPointType = null;

  // 绑定点击
  const img = document.getElementById('capturedImg');
  const pointCanvas = document.getElementById('pointCanvas');
  setTimeout(() => {
    pointCanvas.width = img.offsetWidth;
    pointCanvas.height = img.offsetHeight;
    pointCanvas.onclick = (e) => {
      if (!window._currentPointType) {
        showToast('请先选择要标记的测量点类型');
        return;
      }
      const rect = pointCanvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      window._measurePoints[window._currentPointType] = { x, y };
      drawMeasurePoints();
      updatePointsList();
      window._currentPointType = null;
    };
  }, 200);

  document.getElementById('cameraOverlay').style.display = 'none';
}

const POINT_COLORS = {
  neck: '#C99B8A', chest: '#8A9B7A', back1: '#7B8FA6', back2: '#5C7088',
  ref1: '#B89968', ref2: '#D4A574',
};
const POINT_LABELS = {
  neck: '领围', chest: '胸围', back1: '背长起', back2: '背长止',
  ref1: '参照起', ref2: '参照止',
};

function setPointType(type) {
  window._currentPointType = type;
  showToast(`点击照片标记: ${POINT_LABELS[type]}`);
}

function drawMeasurePoints() {
  const canvas = document.getElementById('pointCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const [type, pt] of Object.entries(window._measurePoints)) {
    ctx.fillStyle = POINT_COLORS[type];
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(POINT_LABELS[type], pt.x, pt.y - 12);
  }
  // 画连线
  const pairs = [['neck','neck'], ['chest','chest'], ['back1','back2'], ['ref1','ref2']];
  // 实际上领围/胸围是单点（中心），需要两点对称。简化：用单点+估算
}

function updatePointsList() {
  const pts = window._measurePoints;
  const items = [];
  for (const type of ['neck','chest','back1','back2','ref1','ref2']) {
    if (pts[type]) {
      items.push(`<span class="tag tag-rose" style="margin:2px;">✓ ${POINT_LABELS[type]}</span>`);
    }
  }
  document.getElementById('pointsList').innerHTML = items.length ? items.join('') : '尚未标记任何点';
}

function calculateFromPoints() {
  const pts = window._measurePoints;
  // 需要参照物两点
  if (!pts.ref1 || !pts.ref2) {
    showToast('请先标记参照物（A4纸）的两点');
    return;
  }

  // 参照物像素距离
  const refPx = Math.sqrt(
    Math.pow(pts.ref1.x - pts.ref2.x, 2) +
    Math.pow(pts.ref1.y - pts.ref2.y, 2)
  );

  // A4纸长边29.7cm。用户标记的应是一条边
  // 简化：假设标记的是A4长边=29.7cm
  const refCm = 29.7;
  const pxPerCm = refPx / refCm;

  let neck = null, chest = null, back = null;

  // 领围：单点→估算为以该点为中心、半径=到图片边缘的圆周。简化处理
  // 实际：需要两点测直径。这里用启发式：如果只标了一个点，按品种平均估算
  // 改进：让用户标领围两点（脖子两侧）
  if (pts.neck) {
    // 简化：领围 ≈ 颈部像素直径 × π
    // 由于只标一点，用启发式：取该点到图像中心距离×2作为直径估算
    // 更合理：提示用户领围需标两点
    neck = state.measurements.neck; // 保留默认
  }

  // 背长：back1到back2的像素距离 / pxPerCm
  if (pts.back1 && pts.back2) {
    const backPx = Math.sqrt(
      Math.pow(pts.back1.x - pts.back2.x, 2) +
      Math.pow(pts.back1.y - pts.back2.y, 2)
    );
    back = (backPx / pxPerCm).toFixed(1);
    state.measurements.back = parseFloat(back);
  }

  // 胸围：启发式 — 如果标了chest点，按胸部宽度的2.5倍估算（近似椭圆周长）
  if (pts.chest) {
    // 用启发式：取chest点附近区域宽度 × 2.5
    chest = state.measurements.chest; // 保留默认，需更复杂算法
  }

  // 显示结果
  const result = document.getElementById('measureResult');
  result.style.display = 'block';
  result.innerHTML = `
    <div class="measure-result">
      <div class="measure-row">
        <span>参照比例</span>
        <span class="val">${pxPerCm.toFixed(1)} px/cm</span>
      </div>
      <div class="measure-row">
        <span>背长（精确测量）</span>
        <span class="val">${back || '未测'} cm</span>
      </div>
      <div class="measure-row">
        <span>领围（需手动确认）</span>
        <span class="val">${neck || '未测'} cm</span>
      </div>
      <div class="measure-row">
        <span>胸围（需手动确认）</span>
        <span class="val">${chest || '未测'} cm</span>
      </div>
      <div style="margin-top:10px;font-size:0.72rem;color:var(--text-light);line-height:1.5;">
        💡 背长可精确计算。领围/胸围因是周长，建议结合软尺手动确认后填入下方。
      </div>
    </div>`;

  // 回填到表单
  if (back) {
    const backInput = document.getElementById('backSize');
    if (backInput) backInput.value = back;
  }
  showToast('测量完成，请确认数值');
}

function closeCameraMeasure() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(t => t.stop());
    cameraStream = null;
  }
  closeModal();
}

// ============ PDF导出 ============
async function exportPDF() {
  if (!state.patternResult) {
    showToast('请先生成纸样');
    return;
  }
  showToast('正在生成PDF...');

  try {
    // 用jsPDF生成
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: state.paperSize.toLowerCase(),
    });

    const pattern = getPatternById(state.selectedPattern);
    const m = state.measurements;

    // 标题页
    pdf.setFontSize(20);
    pdf.text('Atelier Mignon', 105, 30, { align: 'center' });
    pdf.setFontSize(12);
    pdf.text(`${pattern.name} · 纸样`, 105, 40, { align: 'center' });
    pdf.setFontSize(10);
    pdf.text(`领围 ${m.neck}cm · 胸围 ${m.chest}cm · 背长 ${m.back}cm · ${state.quantity}件`, 105, 48, { align: 'center' });
    pdf.text(`生成时间: ${new Date().toLocaleString('zh-CN')}`, 105, 55, { align: 'center' });

    // 把SVG转图片
    const svgContainer = document.getElementById('patternSvg');
    const svgEl = svgContainer.querySelector('svg');
    if (svgEl) {
      const svgData = new XMLSerializer().serializeToString(svgEl);
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width * 2;
        canvas.height = img.height * 2;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FBF7F0';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const imgData = canvas.toDataURL('image/png');
        pdf.addImage(imgData, 'PNG', 10, 65, 190, 190 * (canvas.height / canvas.width));
        URL.revokeObjectURL(url);

        // 用料清单页
        if (state.materialCalc) {
          pdf.addPage();
          pdf.setFontSize(16);
          pdf.text('采购用料清单', 105, 25, { align: 'center' });
          pdf.setFontSize(10);
          let y = 40;
          const calc = state.materialCalc;
          pdf.text(`面料: ${calc.fabric.name}`, 20, y); y += 7;
          pdf.text(`幅宽: ${calc.fabric.width_cm}cm  单价: ¥${calc.fabric.price_per_m}/米`, 20, y); y += 7;
          pdf.text(`采购量: ${calc.fabric.total_meters}米  小计: ¥${calc.fabric.subtotal}`, 20, y); y += 10;
          pdf.text('辅料清单:', 20, y); y += 7;
          calc.accessories.forEach(a => {
            pdf.text(`  ${a.matched_name} ×${a.total_qty}  ¥${a.total_price}`, 20, y);
            y += 7;
          });
          y += 5;
          pdf.setFontSize(14);
          pdf.text(`合计: ¥${calc.grand_total}`, 20, y);
        }

        pdf.save(`pattern-${state.selectedPattern}-${Date.now()}.pdf`);
        showToast('PDF已生成 ✓');
      };
      img.src = url;
    }
  } catch (err) {
    // 降级：用浏览器打印
    showToast('PDF库加载失败，使用打印');
    window.print();
  }
}

// ============ 分享功能 ============
async function sharePattern() {
  const pattern = getPatternById(state.selectedPattern);
  const m = state.measurements;
  const shareData = {
    title: `Atelier Mignon · ${pattern.name}纸样`,
    text: `我刚用Atelier Mignon生成了${pattern.name}纸样！\n领围${m.neck}cm · 胸围${m.chest}cm · 背长${m.back}cm\n面料链接和教程都在APP里 🐾`,
    url: window.location.href,
  };
  if (navigator.share) {
    try {
      await navigator.share(shareData);
    } catch (err) {
      if (err.name !== 'AbortError') showToast('分享取消');
    }
  } else {
    // 复制到剪贴板
    try {
      await navigator.clipboard.writeText(shareData.text + '\n' + shareData.url);
      showToast('已复制到剪贴板');
    } catch {
      showToast('分享功能不可用');
    }
  }
}

async function shareMaterialList() {
  const calc = state.materialCalc;
  if (!calc) return;
  let text = `Atelier Mignon 采购清单\n═════════════\n纸样: ${calc.pattern_name}\n数量: ${calc.quantity}件\n\n`;
  text += `面料: ${calc.fabric.name}\n采购: ${calc.fabric.total_meters}米 ¥${calc.fabric.subtotal}\n${calc.fabric.url}\n\n`;
  text += `辅料:\n`;
  calc.accessories.forEach(a => {
    text += `  ${a.matched_name} ×${a.total_qty} ¥${a.total_price}\n`;
  });
  text += `\n合计: ¥${calc.grand_total}`;

  if (navigator.share) {
    try {
      await navigator.share({ title: '采购清单', text });
    } catch {}
  } else {
    try {
      await navigator.clipboard.writeText(text);
      showToast('清单已复制');
    } catch {
      showToast('复制失败');
    }
  }
}

// ============ 数据导出/清除 ============
function exportAppData() {
  const data = {
    pets: getPets(),
    exportDate: new Date().toISOString(),
    version: '1.0',
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `atelier-mignon-backup-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('已导出');
}

function clearAppData() {
  const modal = `
    <div class="modal-overlay" onclick="closeModal(event)">
      <div class="modal-sheet" onclick="event.stopPropagation()" style="max-width:320px;text-align:center;">
        <div class="modal-handle"></div>
        <div style="font-size:2rem;margin-bottom:10px;">⚠️</div>
        <div style="font-family:var(--font-serif);font-size:1.1rem;margin-bottom:8px;">清除所有数据？</div>
        <div style="font-size:0.78rem;color:var(--text-light);margin-bottom:20px;">将删除所有宠物档案，不可恢复</div>
        <div style="display:flex;gap:10px;">
          <button class="btn" style="flex:1;" onclick="closeModal()">取消</button>
          <button class="btn" style="flex:1;color:#fff;background:var(--danger);border-color:var(--danger);" onclick="localStorage.clear();closeModal();renderPetList();showToast('已清除');">确认清除</button>
        </div>
      </div>
    </div>`;
  document.getElementById('modalContainer').innerHTML = modal;
}

// ============ 通用UI ============
function closeModal(event) {
  if (event && event.target !== event.currentTarget) return;
  document.getElementById('modalContainer').innerHTML = '';
}

function showToast(msg) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2500);
}

function showSection(id) {
  ['section-measure','section-preview','section-theme','section-fabric','section-calc','section-tutorial']
    .forEach(s => {
      const el = document.getElementById(s);
      if (el) el.style.display = 'none';
    });
  const target = document.getElementById(id);
  if (target) target.style.display = 'block';
}

// ============ Tab切换 ============
function switchTab(tab) {
  state.currentTab = tab;
  ['studio','pets','about'].forEach(t => {
    document.getElementById('page-' + t).style.display = t === tab ? 'block' : 'none';
  });
  document.querySelectorAll('.tab-item').forEach((el, i) => {
    el.classList.toggle('active', ['studio','pets','about'][i] === tab);
  });
  if (tab === 'pets') renderPetList();
}

// ============ 纸样流程（复用网页版逻辑） ============
function filterCategory(cat) {
  document.querySelectorAll('.cat-filter').forEach(b => b.classList.remove('active','btn-primary'));
  event.target.classList.add('active','btn-primary');
  renderPatternGrid(cat);
}

function renderPatternGrid(category = 'all') {
  const grid = document.getElementById('patternGrid');
  const patterns = listPatterns(category);
  grid.innerHTML = patterns.map(p => {
    const sel = state.selectedPattern === p.id ? 'selected' : '';
    const tag = p.requiredMeasurements.length === 0
      ? '<div class="tag tag-sage" style="margin-top:6px;font-size:0.62rem;">标准尺寸</div>'
      : `<div class="tag tag-rose" style="margin-top:6px;font-size:0.62rem;">需: ${p.requiredMeasurements.map(m=>({neck:'颈',chest:'胸',back:'背'}[m])).join('/')}</div>`;
    return `<div class="category-card ${sel}" onclick="selectPattern('${p.id}')">
      <div class="cat-icon">${p.icon}</div>
      <h4 style="font-size:0.92rem;">${p.name}</h4>
      <div class="cat-desc" style="font-size:0.7rem;">${p.description}</div>
      ${tag}
    </div>`;
  }).join('');
}

function selectPattern(id) {
  state.selectedPattern = id;
  state.selectedTheme = null;
  state.selectedFabric = null;
  renderPatternGrid();
  showSection('section-measure');
  document.getElementById('saveToProfileBtn').style.display = 'block';
}

function applySizePreset() {
  const key = document.getElementById('sizePreset').value;
  if (!key) return;
  const p = PET_SIZE_REF[key];
  if (p) {
    document.getElementById('neckSize').value = p.neck;
    document.getElementById('chestSize').value = p.chest;
    document.getElementById('backSize').value = p.back;
  }
}

function generateAndProceed() {
  const neck = parseFloat(document.getElementById('neckSize').value) || 24;
  const chest = parseFloat(document.getElementById('chestSize').value) || 38;
  const back = parseFloat(document.getElementById('backSize').value) || 28;
  const qty = parseInt(document.getElementById('quantity').value) || 1;
  state.measurements = { neck, chest, back };
  state.quantity = qty;

  const pattern = getPatternById(state.selectedPattern);
  if (!pattern) { showToast('请先选纸样'); return; }
  const missing = pattern.requiredMeasurements.filter(m => !state.measurements[m]);
  if (missing.length) {
    const labels = missing.map(m => ({neck:'领围',chest:'胸围',back:'背长'}[m]));
    showToast(`需要填写: ${labels.join('、')}`);
    return;
  }

  const result = generatePattern(state.selectedPattern, state.measurements);
  state.patternResult = result;
  renderPatternPreview();
  showSection('section-preview');
  // 依次显示后续section
  setTimeout(() => {
    document.getElementById('section-theme').style.display = 'block';
    document.getElementById('section-fabric').style.display = 'block';
    document.getElementById('section-calc').style.display = 'block';
    document.getElementById('section-tutorial').style.display = 'block';
    renderThemeGrid();
    renderFabricList();
    calculateMaterials();
    renderTutorialList();
  }, 100);
}

function renderPatternPreview() {
  const pattern = getPatternById(state.selectedPattern);
  const m = state.measurements;
  document.getElementById('patternMeta').innerHTML =
    `${pattern.icon} ${pattern.name} · 颈${m.neck} · 胸${m.chest} · 背${m.back} · ${state.quantity}件`;
  document.getElementById('patternSvg').innerHTML = state.patternResult.svg;
  document.getElementById('patternLegend').innerHTML =
    `<span>实线=裁剪</span> · <span>虚线=对折/缝合</span> · <span>箭头=经纱</span> · 1:1打印`;
}

function downloadPatternSvg() {
  const blob = new Blob([state.patternResult.svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pattern-${state.selectedPattern}.svg`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('已下载');
}

function renderThemeGrid() {
  document.getElementById('themeGrid').innerHTML = THEME_LIBRARY.map(t => {
    const sel = state.selectedTheme === t.id ? 'selected' : '';
    return `<div class="theme-card ${sel}" onclick="selectTheme('${t.id}')">
      <div class="theme-preview">${renderThemeSwatches(t)}</div>
      <div class="theme-info">
        <h5 style="font-size:0.92rem;">${t.name}</h5>
        <div class="theme-desc" style="font-size:0.68rem;">${t.desc}</div>
      </div>
    </div>`;
  }).join('');
}

function selectTheme(id) {
  state.selectedTheme = id;
  renderThemeGrid();
  renderEffectPreview();
}

function renderEffectPreview() {
  const theme = THEME_LIBRARY.find(t => t.id === state.selectedTheme);
  if (!theme) return;
  document.getElementById('renderPreviewWrap').style.display = 'block';
  document.getElementById('renderPreview').innerHTML = renderPetSideView(theme, state.selectedPattern);
  const pattern = getPatternById(state.selectedPattern);
  document.getElementById('renderNote').innerHTML = `${pattern.name} · ${theme.name}`;
  renderFabricList();
}

function renderFabricList() {
  const showAll = document.getElementById('showAllFabrics')?.checked;
  const theme = THEME_LIBRARY.find(t => t.id === state.selectedTheme);
  let fabrics;
  if (showAll || !theme) {
    fabrics = getFabricsByPattern(state.selectedPattern);
  } else {
    const rec = getFabricsByPattern(state.selectedPattern).filter(f => theme.recommended_fabrics.includes(f.id));
    const oth = getFabricsByPattern(state.selectedPattern).filter(f => !theme.recommended_fabrics.includes(f.id));
    fabrics = [...rec, ...oth];
  }
  const list = document.getElementById('fabricList');
  if (!fabrics.length) {
    list.innerHTML = '<div class="empty-state"><div class="emoji">🔍</div>勾选"显示全部"查看更多</div>';
    return;
  }
  list.innerHTML = fabrics.map(f => {
    const sel = state.selectedFabric === f.id ? 'border-color:var(--rose);' : '';
    const rec = theme && theme.recommended_fabrics.includes(f.id);
    return `<div class="fabric-item" style="${sel}">
      <div class="fabric-thumb" style="background:${f.thumb_gradient};"></div>
      <div class="fabric-detail">
        <div>
          <div class="name" style="font-size:0.85rem;">${f.name} ${rec?'<span class="tag tag-rose" style="font-size:0.6rem;">推荐</span>':''}</div>
          <div class="meta" style="font-size:0.68rem;">
            <span>${f.source}</span><span>幅宽${f.width_cm||'按米'}</span><span>${f.weight_gsm||'-'}g</span>
          </div>
        </div>
        <div><span class="price">¥${f.price_yuan_per_m}/米</span></div>
      </div>
      <div class="fabric-actions">
        <button class="btn btn-sm ${state.selectedFabric===f.id?'btn-rose':''}" onclick="selectFabric('${f.id}')">${state.selectedFabric===f.id?'✓':'选'}</button>
        <a class="btn btn-sm" href="${f.url}" target="_blank">买→</a>
      </div>
    </div>`;
  }).join('');
}

function selectFabric(id) {
  state.selectedFabric = id;
  renderFabricList();
  calculateMaterials();
  document.getElementById('section-calc').scrollIntoView({ behavior: 'smooth' });
}

function calculateMaterials() {
  if (!state.selectedFabric) {
    const fabrics = getFabricsByPattern(state.selectedPattern);
    if (fabrics.length) state.selectedFabric = fabrics[0].id;
  }
  state.materialCalc = calculateFullMaterials(state.selectedPattern, state.measurements, state.quantity, state.selectedFabric);
  document.getElementById('materialCalc').innerHTML = renderMaterialList(state.materialCalc);
  document.getElementById('buyFabricBtn').href = state.materialCalc.fabric.url;
}

function renderTutorialList() {
  const tutorials = getTutorialsByPattern(state.selectedPattern);
  document.getElementById('tutorialList').innerHTML = tutorials.length ? tutorials.map(t => `
    <a class="tutorial-item" href="${t.url}" target="_blank">
      <div class="tutorial-thumb">${t.icon}</div>
      <div class="tutorial-info">
        <div class="t-title" style="font-size:0.8rem;">${t.title}</div>
        <div class="t-platform">${t.platform} · ${t.duration}</div>
      </div>
    </a>`).join('') : '<div class="empty-state"><div class="emoji">📚</div>暂无教程</div>';
}

// ============ 初始化 ============
document.getElementById('paperSize')?.addEventListener('change', e => state.paperSize = e.target.value);

window.addEventListener('DOMContentLoaded', () => {
  // 检测是否在Capacitor原生环境
  if (window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()) {
    document.body.classList.add('native-app');
  }
  renderPatternGrid();
  renderPetList();
});
