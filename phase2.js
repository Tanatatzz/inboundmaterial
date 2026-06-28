/**
 * =====================================================
 *  PHASE 2 — บันทึกฐานข้อมูลและสร้าง Label
 *  Google Sheets Mock + Lot ID + QR Code + Label
 * =====================================================
 */

const Phase2 = (() => {

  let currentLotId = null;
  let lotSequence = 12; // เริ่มต้นที่ lot ที่ 12 ของวันนี้
  let sheetsData = [];
  let qrInstance = null;

  // ============ SEED INITIAL SHEETS DATA ============
  function initSheets() {
    sheetsData = [
      { lot: 'LOT-20250623-008', code: 'RM-0015', name: 'น้ำมันปาล์ม RBD', qty: 200, unit: 'ลิตร', supplier: 'บจก. สยามออยล์', date: '23/06/2568', status: 'เก็บแล้ว' },
      { lot: 'LOT-20250624-010', code: 'RM-0055', name: 'น้ำตาลทราย', qty: 800, unit: 'กก.', supplier: 'บจก. มิตรผล', date: '24/06/2568', status: 'เก็บแล้ว' },
      { lot: 'LOT-20250624-011', code: 'RM-0088', name: 'กล่องกระดาษ A', qty: 1000, unit: 'ใบ', supplier: 'บจก. ไทยแพ็คกิ้ง', date: '24/06/2568', status: 'รอจัดเก็บ' },
      { lot: 'LOT-20250625-012', code: 'RM-0031', name: 'โซเดียมคาร์บอเนต', qty: 50, unit: 'กก.', supplier: 'บจก. เคมีภัณฑ์ไทย', date: '25/06/2568', status: 'รอจัดเก็บ' },
    ];
    renderSheets();
  }

  // ============ GENERATE LOT ID ============
  function generateLotId(date) {
    lotSequence++;
    const d = date || new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const seq = String(lotSequence).padStart(3, '0');
    return `LOT-${yyyy}${mm}${dd}-${seq}`;
  }

  // ============ GENERATE NEW LOT ============
  async function generateNew() {
    const matCode = document.getElementById('f-matcode').value || 'RM-0042';
    const matName = document.getElementById('f-matname').value || 'แป้งมันสำปะหลัง';
    const qty = document.getElementById('f-qty').value || '500';
    const unit = document.getElementById('f-unit').value || 'กก.';
    const supplier = document.getElementById('f-supplier').value || 'บจก. ไทยแสตช์';

    const now = new Date();
    currentLotId = generateLotId(now);

    // Update Lot Info Display
    const dateStr = `${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}`;
    document.getElementById('p2-lot-id').textContent = currentLotId;
    document.getElementById('p2-lot-date').textContent = dateStr;
    document.getElementById('p2-lot-seq').textContent = `#${String(lotSequence).padStart(3,'0')}`;
    document.getElementById('p2-lot-status').innerHTML = '<span class="spinner"></span> กำลังบันทึก...';

    // Animate lot ID appearance
    document.getElementById('p2-lot-id').classList.add('animate-scalePop');
    setTimeout(() => document.getElementById('p2-lot-id').classList.remove('animate-scalePop'), 500);

    // Simulate DB write delay
    await delay(800);

    // Add to sheets
    const thDate = `${String(now.getDate()).padStart(2,'0')}/${String(now.getMonth()+1).padStart(2,'0')}/${now.getFullYear()+543}`;
    const newRow = {
      lot: currentLotId,
      code: matCode,
      name: matName,
      qty: parseInt(qty),
      unit: unit,
      supplier: supplier,
      date: thDate,
      status: 'รอจัดเก็บ',
      isNew: true
    };

    sheetsData.push(newRow);
    renderSheets(true);

    document.getElementById('p2-lot-status').innerHTML = '✅ บันทึกแล้ว';
    document.getElementById('p2-lot-status').style.color = 'var(--green)';

    // Generate QR and Label
    await delay(200);
    buildLabel({ lotId: currentLotId, matCode, matName, qty, unit, supplier, date: thDate });
    generateQR(currentLotId);

    // Enable print button
    document.getElementById('print-btn').disabled = false;

    // Store for phase3
    window.lastGeneratedLot = {
      lotId: currentLotId,
      materialCode: matCode,
      materialName: matName,
      qty: parseInt(qty),
      unit,
      supplier
    };

    showToast(`✅ สร้าง Lot ID สำเร็จ: ${currentLotId}`, 'success');
    addActivity(`สร้าง Lot ใหม่: <strong>${currentLotId}</strong> — ${matName} ${qty} ${unit}`, 'var(--green)');
  }

  // ============ BUILD LABEL ============
  function buildLabel(data) {
    const container = document.getElementById('label-preview');
    container.innerHTML = `
      <div class="label-header-bar">
        <div class="label-company">🏭 บริษัท อาหารไทย จำกัด</div>
        <div class="label-lot">${data.lotId}</div>
      </div>
      <div class="label-main">
        <div class="label-info">
          <div class="label-info-row">
            <div class="label-info-key">รหัสวัตถุดิบ</div>
            <div class="label-info-val">${data.matCode}</div>
          </div>
          <div class="label-info-row">
            <div class="label-info-key">ชื่อวัตถุดิบ</div>
            <div class="label-info-val" style="font-size:0.82rem;font-family:var(--font-thai);">${data.matName}</div>
          </div>
          <div class="label-info-row">
            <div class="label-info-key">จำนวน</div>
            <div class="label-info-val big">${data.qty} ${data.unit}</div>
          </div>
          <div class="label-info-row">
            <div class="label-info-key">Supplier</div>
            <div class="label-info-val" style="font-size:0.72rem;font-family:var(--font-thai);color:#555;">${data.supplier}</div>
          </div>
          <div class="label-info-row">
            <div class="label-info-key">วันที่รับ</div>
            <div class="label-info-val" style="font-size:0.8rem;">${data.date}</div>
          </div>
        </div>
        <div class="label-qr-area">
          <div id="label-qr-code"></div>
          <small>สแกนเพื่อ<br/>ดูข้อมูล Lot</small>
        </div>
      </div>
      <div style="margin-top:10px;padding-top:8px;border-top:1px dashed #ddd;font-size:0.6rem;color:#999;font-family:monospace;text-align:center;">
        ${data.lotId} | WH-A | ${new Date().toLocaleString('th-TH')}
      </div>
    `;
    container.classList.add('animate-scalePop');
    setTimeout(() => container.classList.remove('animate-scalePop'), 500);
  }

  // ============ GENERATE QR CODE ============
  function generateQR(lotId) {
    const container = document.getElementById('label-qr-code');
    container.innerHTML = '';

    if (typeof QRCode !== 'undefined') {
      try {
        new QRCode(container, {
          text: `LOT:${lotId}|WH:WH-A`,
          width: 80,
          height: 80,
          colorDark: '#000000',
          colorLight: '#ffffff',
          correctLevel: QRCode.CorrectLevel.M
        });
      } catch (e) {
        container.innerHTML = renderFallbackQR(lotId);
      }
    } else {
      container.innerHTML = renderFallbackQR(lotId);
    }
  }

  function renderFallbackQR(lotId) {
    // ASCII-style QR placeholder
    return `<div style="width:80px;height:80px;background:#000;border-radius:4px;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:2px;padding:6px;">
      <div style="width:100%;display:grid;grid-template-columns:repeat(7,1fr);gap:1px;">
        ${Array.from({length:49}).map((_,i) => `<div style="background:${Math.random()>0.5?'#fff':'#000'};aspect-ratio:1;"></div>`).join('')}
      </div>
      <div style="color:#fff;font-size:0.45rem;font-family:monospace;margin-top:2px;">${lotId.slice(-7)}</div>
    </div>`;
  }

  // ============ RENDER SHEETS TABLE ============
  function renderSheets(highlightNew = false) {
    const tbody = document.getElementById('sheets-body');
    const startRow = 2; // row 1 = header

    tbody.innerHTML = sheetsData.map((row, i) => {
      const rowNum = i + startRow;
      const isNew = highlightNew && row.isNew;
      const statusColor = row.status === 'เก็บแล้ว' ? '#66BB6A' : '#FFB74D';
      return `
        <tr class="${isNew ? 'new-row' : ''}">
          <td class="row-num">${rowNum}</td>
          <td style="font-family:var(--font-mono);font-size:0.75rem;color:${isNew?'var(--green)':'var(--blue)'};">${row.lot}</td>
          <td style="font-family:var(--font-mono);font-size:0.75rem;">${row.code}</td>
          <td style="max-width:140px;white-space:normal;font-size:0.78rem;">${row.name}</td>
          <td style="text-align:right;font-family:var(--font-mono);">${row.qty.toLocaleString()}</td>
          <td>${row.unit}</td>
          <td style="max-width:120px;white-space:normal;font-size:0.75rem;">${row.supplier}</td>
          <td style="font-family:var(--font-mono);font-size:0.75rem;">${row.date}</td>
          <td><span style="background:rgba(${statusColor === '#66BB6A' ? '102,187,106' : '255,183,77'},0.1);color:${statusColor};padding:2px 6px;border-radius:4px;font-size:0.72rem;font-weight:600;">${row.status}</span></td>
        </tr>`;
    }).join('');
  }

  // ============ PRINT SIMULATION ============
  async function printLabel() {
    const anim = document.getElementById('print-animation');
    const progress = document.getElementById('print-progress');
    const btn = document.getElementById('print-btn');

    btn.disabled = true;
    anim.style.display = 'block';

    // Animate progress bar
    let w = 0;
    const progressInterval = setInterval(() => {
      w += Math.random() * 12;
      if (w >= 100) {
        w = 100;
        clearInterval(progressInterval);
        setTimeout(() => {
          anim.style.display = 'none';
          btn.disabled = false;
          showToast('🖨️ พิมพ์ Label สำเร็จแล้ว! นำ Label ไปแปะที่กล่องวัตถุดิบ', 'success');
          addActivity(`พิมพ์ Label: <strong>${currentLotId}</strong> — Thermal Printer`, 'var(--amber)');
        }, 600);
      }
      progress.style.width = `${Math.min(w, 100)}%`;
    }, 200);
  }

  // ============ COPY LOT ID ============
  function copyLotId() {
    if (!currentLotId) return;
    navigator.clipboard.writeText(currentLotId).then(() => {
      showToast(`📋 คัดลอก: ${currentLotId}`, 'info');
    }).catch(() => {
      showToast(`📋 Lot ID: ${currentLotId}`, 'info');
    });
  }

  // ============ INIT ============
  function init() {
    initSheets();
  }

  function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  return { generateNew, printLabel, copyLotId, init };

})();
