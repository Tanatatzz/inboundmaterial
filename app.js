/**
 * =====================================================
 *  APP.JS — Main Application Controller
 *  Navigation + Activity Feed + Toast + Init
 * =====================================================
 */

// ============ ACTIVITY FEED DATA ============
const ACTIVITY_DATA = [
  { text: 'รับสินค้าเข้า <strong>LOT-20250625-012</strong> — โซเดียมคาร์บอเนต 50 กก.', color: 'var(--blue)', time: '19:38' },
  { text: 'Putaway สำเร็จ: <strong>LOT-20250625-011</strong> → Location <strong>C3-L3</strong>', color: 'var(--amber)', time: '19:22' },
  { text: 'พิมพ์ Label: <strong>LOT-20250625-010</strong> — น้ำตาลทราย', color: 'var(--green)', time: '19:05' },
  { text: 'OCR อ่านเอกสาร <strong>DN-2025-06246</strong> — บจก. มิตรผล (ความแม่นยำ 99%)', color: 'var(--purple)', time: '18:54' },
  { text: 'รับสินค้าเข้า <strong>LOT-20250625-009</strong> — น้ำมันปาล์ม 400 ลิตร', color: 'var(--blue)', time: '18:30' },
];

// ============ NAVIGATION ============
function showPage(pageId) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

  // Show target page
  const targetPage = document.getElementById(`page-${pageId}`);
  if (targetPage) targetPage.classList.add('active');

  // Update nav buttons
  document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
  const activeBtn = document.getElementById(`nav-${pageId}`);
  if (activeBtn) activeBtn.classList.add('active');

  // Run page-specific init
  if (pageId === 'phase1') {
    Phase1.reset();
    Phase1.start();
  } else if (pageId === 'phase2') {
    Phase2.init();
  } else if (pageId === 'phase3') {
    Phase3.init();
  }

  // Update URL hash
  history.replaceState(null, '', `#${pageId}`);
}

// ============ TOAST NOTIFICATIONS ============
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');

  const icons = { success: '✅', error: '❌', info: '💡' };
  const classMap = { success: 'toast-success', error: 'toast-error', info: 'toast-info' };

  toast.className = `toast ${classMap[type] || ''}`;
  toast.innerHTML = `
    <span style="font-size:1.1rem;">${icons[type] || '💬'}</span>
    <span style="flex:1;font-size:0.85rem;color:var(--text-primary);">${message}</span>
  `;

  container.appendChild(toast);

  // Auto remove
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(30px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ============ ACTIVITY FEED ============
function addActivity(text, color = 'var(--blue)') {
  const feed = document.getElementById('activity-feed');
  if (!feed) return;

  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;

  const el = document.createElement('div');
  el.className = 'activity-item';
  el.innerHTML = `
    <div class="activity-dot" style="background:${color};box-shadow:0 0 6px ${color};"></div>
    <div style="flex:1;">
      <div class="activity-text">${text}</div>
      <div class="activity-time">${timeStr}</div>
    </div>`;

  feed.prepend(el);

  // Keep max 8 items
  while (feed.children.length > 8) {
    feed.removeChild(feed.lastChild);
  }
}

// ============ INIT ACTIVITY FEED ============
function initActivityFeed() {
  const feed = document.getElementById('activity-feed');
  if (!feed) return;

  ACTIVITY_DATA.forEach((item, i) => {
    setTimeout(() => {
      const el = document.createElement('div');
      el.className = 'activity-item';
      el.style.animationDelay = `${i * 0.1}s`;
      el.innerHTML = `
        <div class="activity-dot" style="background:${item.color};box-shadow:0 0 6px ${item.color};"></div>
        <div style="flex:1;">
          <div class="activity-text">${item.text}</div>
          <div class="activity-time">${item.time}</div>
        </div>`;
      feed.appendChild(el);
    }, i * 120);
  });
}

// ============ LIVE CLOCK ============
function updateClock() {
  const el = document.querySelector('.status-text');
  if (el) {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    el.textContent = `ระบบออนไลน์ • ${timeStr}`;
  }
}

// ============ ANIMATED COUNTER ============
function animateCounter(el, target, duration = 1500) {
  let start = 0;
  const step = target / (duration / 16);
  const timer = setInterval(() => {
    start = Math.min(start + step, target);
    el.textContent = Math.floor(start).toLocaleString();
    if (start >= target) clearInterval(timer);
  }, 16);
}

// ============ INITIAL PAGE FROM HASH ============
function initFromHash() {
  const hash = window.location.hash.replace('#', '');
  const validPages = ['home', 'phase1', 'phase2', 'phase3', 'arch'];
  if (hash && validPages.includes(hash)) {
    showPage(hash);
  } else {
    showPage('home');
  }
}

// ============ SIMULATE LIVE ACTIVITY ============
function startLiveSimulation() {
  const liveEvents = [
    { text: 'ระบบ OCR กำลังประมวลผลเอกสารใหม่...', color: 'var(--blue)' },
    { text: 'พนักงาน สมหญิง สแกน <strong>LOT-20250625-013</strong>', color: 'var(--amber)' },
    { text: 'Google Sheets อัปเดต: เพิ่มรายการใหม่', color: 'var(--green)' },
    { text: 'Gemini API: จัดระเบียบข้อมูล <strong>DN-2025-06248</strong> สำเร็จ', color: 'var(--purple)' },
    { text: 'Putaway: <strong>LOT-20250625-013</strong> → Location <strong>A3-L2</strong>', color: 'var(--amber)' },
  ];

  let idx = 0;
  setInterval(() => {
    const event = liveEvents[idx % liveEvents.length];
    addActivity(event.text, event.color);
    idx++;
  }, 8000);
}

// ============ MAIN INIT ============
document.addEventListener('DOMContentLoaded', () => {
  // Init from URL hash
  initFromHash();

  // Start activity feed
  initActivityFeed();

  // Start live clock
  updateClock();
  setInterval(updateClock, 1000);

  // Start live simulation
  setTimeout(startLiveSimulation, 5000);

  // Welcome toast
  setTimeout(() => {
    showToast('🏭 ยินดีต้อนรับสู่ระบบ IMS — คลิกขั้นตอนบนแถบนำทางเพื่อเริ่มสาธิต', 'info');
  }, 800);

  // Animate stats on home
  setTimeout(() => {
    const statEl = document.getElementById('stat-today');
    if (statEl) animateCounter(statEl, 12);
  }, 400);
});

// Handle hash changes (browser back/forward)
window.addEventListener('hashchange', initFromHash);
