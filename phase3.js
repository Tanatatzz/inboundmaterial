/**
 * =====================================================
 *  PHASE 3 — จัดเก็บเข้าพื้นที่ (Putaway)
 *  Warehouse Map + Double Scan + Location Tracking
 * =====================================================
 */

const Phase3 = (() => {

  // ============ STATE ============
  let inventory = [];       // current inventory
  let scan1Done = false;
  let scan2Done = false;
  let selectedLot = null;
  let selectedLocation = null;
  let scanCount = 0;

  // ============ BUILD WAREHOUSE MAP ============
  function buildWarehouseMap() {
    const mapEl = document.getElementById('warehouse-map');
    if (!mapEl) return;
    mapEl.innerHTML = '';

    WAREHOUSE_CONFIG.zones.forEach(zone => {
      const zoneEl = document.createElement('div');
      zoneEl.className = 'map-zone';
      zoneEl.style.background = zone.color;
      zoneEl.style.borderColor = zone.accentColor + '30';

      zoneEl.innerHTML = `
        <div class="map-zone-header">
          <span style="font-size:1.2rem;">${zone.icon}</span>
          <div>
            <div class="map-zone-title" style="color:${zone.accentColor};">${zone.shortName} — ${zone.name.split('—')[1]?.trim() || zone.name}</div>
            <div style="font-size:0.68rem;color:rgba(255,255,255,0.4);">🌡️ ${zone.tempZone}</div>
          </div>
          <div class="map-zone-sub">${zone.racks.length} Rack × ${zone.slotsPerRack} Level</div>
        </div>
        <div class="map-racks" id="zone-racks-${zone.id}"></div>
      `;

      mapEl.appendChild(zoneEl);

      // Build racks
      const racksEl = zoneEl.querySelector(`#zone-racks-${zone.id}`);
      zone.racks.forEach(rack => {
        const rackEl = document.createElement('div');
        rackEl.className = 'map-rack';
        rackEl.innerHTML = `<div class="map-rack-label">${rack}</div><div class="map-slots" id="slots-${rack}"></div>`;
        racksEl.appendChild(rackEl);

        const slotsEl = rackEl.querySelector(`#slots-${rack}`);
        for (let level = 1; level <= zone.slotsPerRack; level++) {
          const locId = `${rack}-L${level}`;
          const slot = document.createElement('div');
          slot.className = 'map-slot';
          slot.id = `slot-${locId}`;
          slot.dataset.location = locId;
          slot.dataset.zone = zone.id;
          slot.title = `Location: ${locId} | Zone ${zone.id} | Capacity: ${zone.capacity}/ช่อง`;
          slot.textContent = `L${level}`;

          // Check if occupied
          const occupant = inventory.find(i => i.location === locId && i.status === 'stored');
          if (occupant) {
            slot.classList.add('occupied');
            slot.title += ` | ${occupant.materialCode}`;
          }

          slot.addEventListener('click', () => selectLocation(locId, zone, slot));
          slotsEl.appendChild(slot);
        }
      });
    });

    updateLocationSelect();
  }

  // ============ SELECT LOCATION ============
  function selectLocation(locId, zone, slotEl) {
    // Remove previous highlight
    document.querySelectorAll('.map-slot.target').forEach(s => s.classList.remove('target'));

    selectedLocation = locId;
    slotEl.classList.add('target');

    document.getElementById('location-select').value = locId;
    updateLocationInfo(locId, zone);

    showToast(`📍 เลือก Location: ${locId}`, 'info');
  }

  // ============ UPDATE LOCATION INFO ============
  function updateLocationInfo(locId, zone) {
    const info = document.getElementById('location-info');
    if (!locId) { info.innerHTML = ''; return; }

    const occupant = inventory.find(i => i.location === locId && i.status === 'stored');
    if (occupant) {
      info.innerHTML = `⚠️ มีสินค้าอยู่แล้ว: <strong style="color:var(--amber);">${occupant.materialCode}</strong>`;
      info.style.color = 'var(--amber)';
    } else {
      const z = zone || WAREHOUSE_CONFIG.zones.find(z => z.id === locId[0]);
      info.innerHTML = `✅ ว่างอยู่ — ${z ? z.tempZone : ''} | จุ: ${z ? z.capacity : '?'} หน่วย`;
      info.style.color = 'var(--green)';
    }
  }

  // ============ UPDATE LOCATION SELECT DROPDOWN ============
  function updateLocationSelect() {
    const select = document.getElementById('location-select');
    select.innerHTML = '<option value="">— เลือก Location —</option>';

    WAREHOUSE_CONFIG.zones.forEach(zone => {
      const optGroup = document.createElement('optgroup');
      optGroup.label = `${zone.icon} ${zone.shortName}`;

      zone.racks.forEach(rack => {
        for (let level = 1; level <= zone.slotsPerRack; level++) {
          const locId = `${rack}-L${level}`;
          const opt = document.createElement('option');
          opt.value = locId;
          const occupant = inventory.find(i => i.location === locId && i.status === 'stored');
          opt.textContent = `${locId} ${occupant ? '● มีสินค้า' : '○ ว่าง'}`;
          if (occupant) opt.style.color = 'var(--amber)';
          optGroup.appendChild(opt);
        }
      });

      select.appendChild(optGroup);
    });

    // On change handler
    select.onchange = () => {
      const locId = select.value;
      if (locId) {
        const zoneId = locId[0];
        const zone = WAREHOUSE_CONFIG.zones.find(z => z.id === zoneId);

        // Highlight slot on map
        document.querySelectorAll('.map-slot.target').forEach(s => s.classList.remove('target'));
        const slotEl = document.getElementById(`slot-${locId}`);
        if (slotEl) slotEl.classList.add('target');

        selectedLocation = locId;
        updateLocationInfo(locId, zone);
      }
    };
  }

  // ============ RENDER INVENTORY TABLE ============
  function renderInventory() {
    const tbody = document.getElementById('inv-table-body');
    const counter = document.getElementById('inv-count');

    if (!tbody) return;

    const stored = inventory.filter(i => i.status === 'stored');
    counter.textContent = `${stored.length} รายการ`;

    tbody.innerHTML = inventory.map((item, idx) => {
      const statusColor = item.status === 'stored' ? 'var(--green)' : 'var(--amber)';
      const statusLabel = item.status === 'stored' ? '✅ เก็บแล้ว' : '⏳ รอจัดเก็บ';
      return `
        <tr class="${item.isNew ? 'animate-fadeInUp' : ''}" style="animation-delay:${idx*0.05}s;">
          <td><span style="font-family:var(--font-mono);font-size:0.75rem;color:var(--blue);">${item.lotId}</span></td>
          <td><span class="table-tag tag-blue">${item.materialCode}</span></td>
          <td style="font-size:0.85rem;">${item.materialName}</td>
          <td>
            ${item.location
              ? `<span style="background:rgba(255,183,77,0.1);color:var(--amber);padding:2px 7px;border-radius:4px;font-family:var(--font-mono);font-size:0.75rem;font-weight:700;">${item.location}</span>`
              : `<span style="color:var(--text-muted);font-size:0.78rem;">—</span>`}
          </td>
          <td style="font-family:var(--font-mono);font-size:0.85rem;">${item.qty.toLocaleString()} ${item.unit}</td>
          <td><span style="color:${statusColor};font-size:0.8rem;font-weight:600;">${statusLabel}</span></td>
        </tr>`;
    }).join('');
  }

  // ============ LOAD PENDING LOT ============
  function loadPendingLot() {
    const lot = window.lastGeneratedLot || {
      lotId: 'LOT-20250625-013',
      materialCode: 'RM-0042',
      materialName: 'แป้งมันสำปะหลัง',
      qty: 500,
      unit: 'กก.',
      supplier: 'บจก. ไทยแสตช์'
    };

    selectedLot = lot;

    // Check if already in inventory
    const existing = inventory.find(i => i.lotId === lot.lotId);
    if (!existing) {
      inventory.push({
        ...lot,
        location: null,
        status: 'pending'
      });
      renderInventory();
    }

    document.getElementById('pending-lot-display').innerHTML = `
      <div class="animate-fadeInUp">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span style="font-size:0.78rem;color:var(--text-muted);">Lot รอจัดเก็บ:</span>
          <span class="table-tag tag-amber">รอ Putaway</span>
        </div>
        <div style="font-family:var(--font-mono);font-size:1.1rem;font-weight:700;color:var(--amber);margin-bottom:10px;">${lot.lotId}</div>
        <div style="font-size:0.82rem;color:var(--text-secondary);margin-bottom:4px;">📦 ${lot.materialName}</div>
        <div style="font-size:0.82rem;color:var(--text-secondary);margin-bottom:4px;">🔢 ${lot.qty} ${lot.unit}</div>
        <div style="font-size:0.78rem;color:var(--text-muted);">🏢 ${lot.supplier}</div>
        <div class="divider" style="margin:12px 0;"></div>
        <div style="font-size:0.78rem;color:var(--blue);">✅ พร้อมเริ่ม Double Scan ด้านล่าง</div>
      </div>
    `;

    showToast(`📦 โหลด Lot: ${lot.lotId} สำเร็จ`, 'info');
    resetScanSteps();
  }

  // ============ SCAN 1 — ยิงสินค้า ============
  function scan1() {
    if (!selectedLot) {
      showToast('⚠️ กรุณาโหลด Lot ก่อนสแกน', 'error');
      return;
    }

    const step = document.getElementById('scan-step-1');
    const btn = document.getElementById('scan1-btn');
    const result = document.getElementById('scan1-result');
    const scan2Btn = document.getElementById('scan2-btn');

    // Scanning animation
    step.classList.add('active-step');
    btn.innerHTML = '<span class="spinner"></span>';
    btn.disabled = true;

    // Simulate scan beep delay
    setTimeout(() => {
      scan1Done = true;
      step.classList.remove('active-step');
      step.classList.add('done-step');
      step.querySelector('.scan-step-num').textContent = '✓';

      result.style.display = 'block';
      result.innerHTML = `✅ QR อ่านได้: LOT:${selectedLot.lotId}|${selectedLot.materialCode}`;

      btn.innerHTML = '✓ สแกนแล้ว';
      btn.disabled = true;
      btn.style.color = 'var(--green)';
      scan2Btn.disabled = false;
      document.getElementById('scan-step-2').classList.add('active-step');

      scanCount++;
      addScanLog('📦', `สแกนสินค้า: ${selectedLot.lotId} — ${selectedLot.materialName}`, 'var(--blue)');
      showToast(`✅ สแกนสินค้าสำเร็จ: ${selectedLot.materialCode}`, 'success');
    }, 800);
  }

  // ============ SCAN 2 — ยิงชั้นวาง ============
  function scan2() {
    if (!scan1Done) {
      showToast('⚠️ กรุณาสแกนสินค้าก่อน', 'error');
      return;
    }

    const locId = document.getElementById('location-select').value;
    if (!locId) {
      showToast('⚠️ กรุณาเลือก Location เป้าหมายก่อน', 'error');
      return;
    }

    selectedLocation = locId;

    const step = document.getElementById('scan-step-2');
    const btn = document.getElementById('scan2-btn');
    const result = document.getElementById('scan2-result');
    const confirmBtn = document.getElementById('putaway-confirm-btn');

    // Animate slot on map
    const slotEl = document.getElementById(`slot-${locId}`);
    if (slotEl) {
      slotEl.classList.remove('target');
      slotEl.classList.add('scanning');
    }

    btn.innerHTML = '<span class="spinner"></span>';
    btn.disabled = true;

    setTimeout(() => {
      scan2Done = true;
      step.classList.remove('active-step');
      step.classList.add('done-step');
      step.querySelector('.scan-step-num').textContent = '✓';

      result.style.display = 'block';
      const zoneId = locId[0];
      const zone = WAREHOUSE_CONFIG.zones.find(z => z.id === zoneId);
      result.innerHTML = `✅ Location: ${locId} | ${zone?.shortName || 'Zone ' + zoneId} | ${zone?.tempZone || ''}`;

      btn.innerHTML = '✓ สแกนแล้ว';
      btn.style.color = 'var(--green)';

      if (slotEl) slotEl.classList.remove('scanning');

      confirmBtn.disabled = false;
      confirmBtn.classList.add('animate-scalePop');
      setTimeout(() => confirmBtn.classList.remove('animate-scalePop'), 500);

      scanCount++;
      addScanLog('📍', `สแกนชั้นวาง: ${locId} — ${zone?.name || ''}`, 'var(--amber)');
      showToast(`✅ สแกนชั้นวาง: ${locId} สำเร็จ`, 'success');
    }, 800);
  }

  // ============ CONFIRM PUTAWAY ============
  function confirmPutaway() {
    if (!scan1Done || !scan2Done || !selectedLot || !selectedLocation) {
      showToast('⚠️ กรุณาสแกนทั้ง 2 ขั้นตอนก่อน', 'error');
      return;
    }

    const btn = document.getElementById('putaway-confirm-btn');
    btn.innerHTML = '<span class="spinner"></span> กำลังบันทึก...';
    btn.disabled = true;

    setTimeout(() => {
      // Update inventory
      const item = inventory.find(i => i.lotId === selectedLot.lotId);
      if (item) {
        item.location = selectedLocation;
        item.status = 'stored';
      }

      // Update map slot
      const slotEl = document.getElementById(`slot-${selectedLocation}`);
      if (slotEl) {
        slotEl.classList.remove('target', 'scanning');
        slotEl.classList.add('occupied');
      }

      // Update Google Sheets status in Phase 2
      renderInventory();
      updateLocationSelect();

      btn.innerHTML = '✅ Putaway สำเร็จ!';
      btn.style.background = 'linear-gradient(135deg, var(--green), #1B5E20)';
      btn.style.color = '#fff';

      const zoneId = selectedLocation[0];
      const zone = WAREHOUSE_CONFIG.zones.find(z => z.id === zoneId);

      addScanLog('✅', `บันทึก: ${selectedLot.lotId} → ${selectedLocation} (${zone?.name || ''})`, 'var(--green)');
      showToast(`✅ Putaway สำเร็จ! ${selectedLot.lotId} → ${selectedLocation}`, 'success');
      addActivity(`Putaway: <strong>${selectedLot.lotId}</strong> → Location <strong>${selectedLocation}</strong>`, 'var(--amber)');

      // Flash slot
      if (slotEl) {
        slotEl.style.transform = 'scale(1.2)';
        slotEl.style.boxShadow = '0 0 12px var(--green)';
        setTimeout(() => {
          slotEl.style.transform = '';
          slotEl.style.boxShadow = '';
        }, 500);
      }

      // Reset after 2s
      setTimeout(() => {
        selectedLot = null;
        selectedLocation = null;
        scan1Done = false;
        scan2Done = false;
        document.getElementById('pending-lot-display').innerHTML = `
          <div style="text-align:center;padding:16px 0;">
            <div style="font-size:2rem;margin-bottom:8px;">✅</div>
            <div style="font-size:0.85rem;color:var(--green);font-weight:600;">Putaway สำเร็จแล้ว!</div>
            <div style="margin-top:12px;">
              <button class="btn btn-outline" onclick="Phase3.loadPendingLot()">⬇️ โหลด Lot ถัดไป</button>
            </div>
          </div>`;
        resetScanSteps();
        btn.innerHTML = '✅ ยืนยัน Putaway';
        btn.disabled = true;
        btn.style.background = '';
        btn.style.color = '';
      }, 2000);

    }, 1000);
  }

  // ============ ADD SCAN LOG ============
  function addScanLog(icon, text, color) {
    const log = document.getElementById('scan-log');
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}:${String(now.getSeconds()).padStart(2,'0')}`;

    const el = document.createElement('div');
    el.style.cssText = `display:flex;gap:8px;align-items:flex-start;padding:8px;background:rgba(0,0,0,0.2);border-radius:6px;border:1px solid rgba(255,255,255,0.05);animation:fadeInUp 0.3s ease;`;
    el.innerHTML = `
      <span style="font-size:1rem;">${icon}</span>
      <div style="flex:1;">
        <div style="font-size:0.78rem;color:${color};">${text}</div>
        <div style="font-family:var(--font-mono);font-size:0.65rem;color:var(--text-muted);">${timeStr}</div>
      </div>`;

    log.prepend(el);
  }

  // ============ RESET SCAN STEPS ============
  function resetScanSteps() {
    scan1Done = false;
    scan2Done = false;

    const step1 = document.getElementById('scan-step-1');
    const step2 = document.getElementById('scan-step-2');

    if (step1) {
      step1.classList.remove('active-step', 'done-step');
      step1.querySelector('.scan-step-num').textContent = '1';
      document.getElementById('scan1-result').style.display = 'none';
      document.getElementById('scan1-btn').innerHTML = '📷 สแกน';
      document.getElementById('scan1-btn').disabled = false;
      document.getElementById('scan1-btn').style.color = '';
    }
    if (step2) {
      step2.classList.remove('active-step', 'done-step');
      step2.querySelector('.scan-step-num').textContent = '2';
      document.getElementById('scan2-result').style.display = 'none';
      document.getElementById('scan2-btn').innerHTML = '📷 สแกน';
      document.getElementById('scan2-btn').disabled = true;
      document.getElementById('scan2-btn').style.color = '';
    }

    const confirmBtn = document.getElementById('putaway-confirm-btn');
    if (confirmBtn) {
      confirmBtn.disabled = true;
      confirmBtn.innerHTML = '✅ ยืนยัน Putaway';
    }
  }

  // ============ RESET ALL ============
  function reset() {
    selectedLot = null;
    selectedLocation = null;
    scan1Done = false;
    scan2Done = false;

    resetScanSteps();

    document.querySelectorAll('.map-slot.target, .map-slot.scanning').forEach(s => {
      s.classList.remove('target', 'scanning');
    });

    document.getElementById('pending-lot-display').innerHTML = `
      <div style="text-align:center;padding:16px 0;">
        <div style="font-size:2rem;margin-bottom:8px;">📦</div>
        <div style="font-size:0.85rem;color:var(--text-secondary);">ยังไม่มี Lot รอจัดเก็บ</div>
        <div style="margin-top:12px;">
          <button class="btn btn-outline" onclick="Phase3.loadPendingLot()">⬇️ โหลด Lot จากขั้นตอนที่ 2</button>
        </div>
      </div>`;

    document.getElementById('scan-log').innerHTML = '';
    showToast('🔄 รีเซ็ตการสาธิตแล้ว', 'info');
  }

  // ============ INIT ============
  function init() {
    // Load existing inventory from config
    inventory = WAREHOUSE_CONFIG.existingInventory.map(item => ({ ...item }));
    buildWarehouseMap();
    renderInventory();
  }

  return { init, loadPendingLot, scan1, scan2, confirmPutaway, reset };

})();
