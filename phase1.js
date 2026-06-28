/**
 * =====================================================
 *  PHASE 1 — การรับเข้าและสกัดข้อมูล
 *  LINE Chat Simulator + OCR + Gemini API Mock
 * =====================================================
 */

const Phase1 = (() => {

  let currentStep = -1;
  let chatBody;

  // ============ OCR RAW TEXT MOCK ============
  const OCR_RAW = `บริษัท ไทยแสตช์ จำกัด
ใบส่งของ / DELIVERY NOTE
เลขที่ DN-2025-06247
วันที่ 25/06/2025

ชื่อลูกค้า: บริษัท อาหารไทย จำกัด
ที่อยู่: 123 ถ.สุขุมวิท กรุงเทพฯ

รายการสินค้า:
1. แป้งมันสำปะหลัง (Modified)
   รหัส: RM-0042
   จำนวน: 500 กิโลกรัม
   ราคา/กก.: 18.50 บาท
   
2. แป้งข้าวโพด
   รหัส: RM-0043  
   จำนวน: 200 กิโลกรัม
   ราคา/กก.: 22.00 บาท
   
ยอดรวม: 13,650.00 บาท
ผู้ส่ง: นายสมชาย ใจดี
ลายเซ็น: [ลายเซ็น]
ประทับตรา: ไทยแสตช์`;

  // ============ GEMINI STRUCTURED OUTPUT MOCK ============
  const GEMINI_OUTPUT = {
    supplier: {
      name: "บริษัท ไทยแสตช์ จำกัด",
      documentNo: "DN-2025-06247",
      documentDate: "2025-06-25",
      documentType: "DELIVERY_NOTE"
    },
    items: [
      {
        seq: 1,
        materialCode: "RM-0042",
        materialName: "แป้งมันสำปะหลัง (Modified)",
        quantity: 500,
        unit: "กก.",
        unitPrice: 18.50,
        totalPrice: 9250.00
      },
      {
        seq: 2,
        materialCode: "RM-0043",
        materialName: "แป้งข้าวโพด",
        quantity: 200,
        unit: "กก.",
        unitPrice: 22.00,
        totalPrice: 4400.00
      }
    ],
    totalAmount: 13650.00,
    confidence: 0.97
  };

  // ============ CHAT MESSAGES ============
  const CHAT_SEQUENCE = [
    // Step 0: Employee sends photo
    {
      stepIndex: 0,
      messages: [
        {
          type: 'user',
          content: 'img',
          caption: '📷 ใบส่งของจาก ไทยแสตช์'
        },
        {
          type: 'user',
          content: 'ส่งใบส่งของค่ะ รับสินค้าเรียบร้อยแล้ว 2 รายการ'
        }
      ]
    },
    // Step 1: OCR Processing
    {
      stepIndex: 1,
      messages: [
        {
          type: 'bot',
          content: '⏳ กำลังอ่านข้อมูลจากเอกสาร...\n📷 ส่งรูปไปยัง Cloud Vision API แล้ว'
        }
      ],
      onComplete: () => showOCR()
    },
    // Step 2: Gemini Processing
    {
      stepIndex: 2,
      messages: [
        {
          type: 'bot',
          content: '✅ OCR สำเร็จแล้ว!\n🤖 กำลังส่งข้อมูลให้ Gemini จัดระเบียบ...'
        }
      ],
      onComplete: () => showGemini()
    },
    // Step 3: Flex Message Confirmation
    {
      stepIndex: 3,
      messages: [
        {
          type: 'bot',
          content: '✨ ได้รับข้อมูลเรียบร้อยแล้ว! กรุณาตรวจสอบ:',
          isText: true
        },
        {
          type: 'bot',
          content: 'flex',
          flexData: {
            supplier: 'บจก. ไทยแสตช์',
            docNo: 'DN-2025-06247',
            items: [
              { code: 'RM-0042', name: 'แป้งมันฯ (Modified)', qty: '500 กก.' },
              { code: 'RM-0043', name: 'แป้งข้าวโพด', qty: '200 กก.' }
            ]
          }
        }
      ]
    }
  ];

  // ============ HELPER: Add Chat Message ============
  function addMessage(msg, delay = 0) {
    return new Promise(resolve => {
      setTimeout(() => {
        chatBody = document.getElementById('line-chat-body');

        if (msg.content === 'img') {
          const div = document.createElement('div');
          div.className = 'line-msg user';
          div.innerHTML = `
            <div style="display:flex;flex-direction:column;gap:4px;align-items:flex-end;">
              <div class="line-msg-img" style="background:linear-gradient(135deg,#2c3e50,#3498db);color:white;font-size:0.8rem;flex-direction:column;gap:4px;">
                <span style="font-size:1.8rem;">📄</span>
                <span>${msg.caption || 'รูปภาพ'}</span>
              </div>
              <div class="line-msg-time">19:42</div>
            </div>`;
          chatBody.appendChild(div);
        } else if (msg.content === 'flex') {
          const div = document.createElement('div');
          div.className = 'line-msg bot';
          div.innerHTML = `
            <div style="display:flex;align-items:flex-end;gap:6px;">
              <div style="width:28px;height:28px;border-radius:50%;background:#00B900;display:flex;align-items:center;justify-content:center;font-size:0.8rem;flex-shrink:0;">🏭</div>
              ${buildFlexMessage(msg.flexData)}
            </div>`;
          chatBody.appendChild(div);
        } else {
          const isUser = msg.type === 'user';
          const div = document.createElement('div');
          div.className = `line-msg ${isUser ? 'user' : 'bot'}`;
          div.innerHTML = `
            ${!isUser ? '<div style="width:28px;height:28px;border-radius:50%;background:#00B900;display:flex;align-items:center;justify-content:center;font-size:0.8rem;flex-shrink:0;">🏭</div>' : ''}
            <div style="display:flex;flex-direction:column;gap:2px;${isUser ? 'align-items:flex-end;' : ''}">
              <div class="line-msg-bubble" style="white-space:pre-line;">${msg.content}</div>
              <div class="line-msg-time">19:4${Math.floor(Math.random()*9)+2}</div>
            </div>`;
          chatBody.appendChild(div);
        }

        chatBody.scrollTop = chatBody.scrollHeight;
        resolve();
      }, delay);
    });
  }

  // ============ BUILD FLEX MESSAGE ============
  function buildFlexMessage(data) {
    const itemRows = data.items.map(i => `
      <div class="flex-row">
        <span class="label">${i.code}</span>
        <span class="val">${i.qty}</span>
      </div>`).join('');

    return `
      <div class="flex-message animate-scalePop">
        <div class="flex-header">
          <div class="flex-title">📋 ตรวจสอบข้อมูลใบส่งของ</div>
          <div class="flex-subtitle">DN-2025-06247 • ไทยแสตช์</div>
        </div>
        <div class="flex-body">
          <div class="flex-row">
            <span class="label">Supplier</span>
            <span class="val" style="font-size:0.7rem;">${data.supplier}</span>
          </div>
          <div class="flex-row">
            <span class="label">เลขที่เอกสาร</span>
            <span class="val">${data.docNo}</span>
          </div>
          <div style="font-size:0.68rem;color:#888;padding:4px 0 2px;font-weight:600;">รายการสินค้า:</div>
          ${itemRows}
        </div>
        <div class="flex-footer">
          <button class="flex-btn flex-btn-confirm" onclick="Phase1.confirm()">✅ ยืนยัน</button>
          <button class="flex-btn flex-btn-edit" onclick="Phase1.edit()">✏️ แก้ไข</button>
        </div>
      </div>`;
  }

  // ============ SHOW OCR PANEL ============
  function showOCR() {
    const panel = document.getElementById('ocr-panel');
    const output = document.getElementById('ocr-output');
    const status = document.getElementById('ocr-status');

    panel.style.opacity = '1';
    status.innerHTML = '<span class="spinner"></span> กำลังประมวลผล...';
    status.style.color = 'var(--amber)';

    output.innerHTML = '<span style="color:var(--amber);">// กำลังอ่านข้อความจากรูป...</span>';

    setTimeout(() => {
      // Type out OCR result
      let text = OCR_RAW;
      let i = 0;
      output.innerHTML = '';

      const typeInterval = setInterval(() => {
        output.innerHTML = escapeHtml(text.substring(0, i));
        i += 4;
        if (i > text.length) {
          clearInterval(typeInterval);
          output.innerHTML = escapeHtml(text);
          status.innerHTML = '✅ อ่านสำเร็จ — ความมั่นใจ 97%';
          status.style.color = 'var(--green)';
        }
      }, 20);
    }, 800);
  }

  // ============ SHOW GEMINI PANEL ============
  function showGemini() {
    const panel = document.getElementById('gemini-panel');
    const output = document.getElementById('gemini-output');
    const status = document.getElementById('gemini-status');

    panel.style.opacity = '1';
    status.innerHTML = '<span class="spinner"></span> กำลังวิเคราะห์...';
    status.style.color = 'var(--purple)';

    setTimeout(() => {
      const jsonStr = JSON.stringify(GEMINI_OUTPUT, null, 2);
      const highlighted = jsonStr
        .replace(/"([^"]+)":/g, '<span class="key">"$1"</span>:')
        .replace(/: "([^"]+)"/g, ': <span class="str">"$1"</span>')
        .replace(/: (\d+\.?\d*)/g, ': <span class="num">$1</span>')
        .replace(/: (true|false)/g, ': <span class="num">$1</span>');

      output.innerHTML = highlighted;
      status.innerHTML = '✅ จัดระเบียบสำเร็จ — Gemini 1.5 Flash';
      status.style.color = 'var(--green)';

      // Store in global state for phase2
      window.lastGeminiData = GEMINI_OUTPUT;
    }, 1000);
  }

  // ============ UPDATE STEP INDICATOR ============
  function updateSteps(step) {
    document.querySelectorAll('#p1-steps .step-item').forEach((el, i) => {
      el.classList.remove('active', 'done');
      if (i < step) el.classList.add('done');
      else if (i === step) el.classList.add('active');
    });
  }

  // ============ PUBLIC API ============
  function start() {
    chatBody = document.getElementById('line-chat-body');
    chatBody.innerHTML = '';
    currentStep = 0;
    updateSteps(0);
    document.getElementById('ocr-panel').style.opacity = '0.3';
    document.getElementById('gemini-panel').style.opacity = '0.3';
    document.getElementById('ocr-output').innerHTML = '<span style="color:var(--text-muted);">// ยังไม่มีข้อมูล</span>';
    document.getElementById('gemini-output').innerHTML = '<span style="color:var(--text-muted);">// รอผลจาก OCR...</span>';
    document.getElementById('ocr-status').innerHTML = 'รอรับรูปภาพ...';
    document.getElementById('ocr-status').style.color = '';
    document.getElementById('gemini-status').innerHTML = 'รอผลจาก OCR...';
    document.getElementById('gemini-status').style.color = '';

    // Auto-play step 0
    playStep(0);
  }

  async function playStep(stepIndex) {
    const seq = CHAT_SEQUENCE[stepIndex];
    if (!seq) return;

    updateSteps(stepIndex);

    for (let i = 0; i < seq.messages.length; i++) {
      await addMessage(seq.messages[i], i === 0 ? 0 : 600);
    }

    if (seq.onComplete) {
      setTimeout(seq.onComplete, 800);
    }

    // Update next button
    const nextBtn = document.getElementById('p1-next-btn');
    if (stepIndex >= CHAT_SEQUENCE.length - 1) {
      nextBtn.textContent = '✅ สาธิตเสร็จสิ้น';
      nextBtn.disabled = true;
    }
  }

  function nextStep() {
    currentStep++;
    if (currentStep < CHAT_SEQUENCE.length) {
      playStep(currentStep);
    }
  }

  function reset() {
    currentStep = -1;
  }

  function confirm() {
    showToast('✅ ยืนยันข้อมูลเรียบร้อย! บันทึกลงระบบแล้ว', 'success');
    addMessage({ type: 'user', content: '✅ ยืนยันข้อมูลแล้วค่ะ' });

    // Pre-fill Phase 2 form with gemini data
    if (window.lastGeminiData && window.lastGeminiData.items && window.lastGeminiData.items[0]) {
      const item = window.lastGeminiData.items[0];
      const f = document.getElementById('f-matcode');
      if (f) f.value = item.materialCode;
      const fn = document.getElementById('f-matname');
      if (fn) fn.value = item.materialName;
      const fq = document.getElementById('f-qty');
      if (fq) fq.value = item.quantity;
    }

    setTimeout(() => {
      showToast('💡 ข้ามไปขั้นตอนที่ 2 เพื่อสร้าง Label', 'info');
    }, 1500);
  }

  function edit() {
    showToast('✏️ เปิดหน้าแก้ไขข้อมูล...', 'info');
    addMessage({ type: 'user', content: '✏️ ขอแก้ไขข้อมูลก่อนนะคะ' });
    addMessage({ type: 'bot', content: 'ได้เลยค่ะ 😊 กรุณาแก้ไขข้อมูลด้านล่าง:' });
  }

  function escapeHtml(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  return { start, nextStep, reset, confirm, edit };

})();
