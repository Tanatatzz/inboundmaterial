/**
 * ===================================================
 *  WAREHOUSE CONFIGURATION — แก้ไขได้ตามต้องการ
 * ===================================================
 * คู่มือการแก้ไข:
 *  - เพิ่ม/ลด Zone ได้โดยเพิ่ม object ใน WAREHOUSE_CONFIG.zones
 *  - แต่ละ Zone มี racks (แถว) และแต่ละ Rack มี slots (ช่อง)
 *  - color: สีพื้นหลังของ Zone บนแผนผัง
 *  - capacity: จำนวนสินค้าสูงสุดที่รองรับได้ต่อช่อง
 */

const WAREHOUSE_CONFIG = {
  name: "คลังสินค้า A - วัตถุดิบ",
  code: "WH-A",
  totalArea: "2,400 ตร.ม.",

  // ============ ZONE DEFINITIONS ============
  zones: [
    {
      id: "A",
      name: "โซน A — วัตถุดิบแห้ง",
      shortName: "โซน A",
      color: "#1e3a5f",
      accentColor: "#4FC3F7",
      racks: ["A1", "A2", "A3", "A4", "A5"],
      slotsPerRack: 4,   // จำนวนช่องต่อแถว (สูง)
      capacity: 50,      // หน่วย/ช่อง
      tempZone: "ห้องอุณหภูมิปกติ",
      icon: "📦"
    },
    {
      id: "B",
      name: "โซน B — วัตถุดิบเหลว",
      shortName: "โซน B",
      color: "#1a3a2a",
      accentColor: "#4CAF50",
      racks: ["B1", "B2", "B3", "B4"],
      slotsPerRack: 3,
      capacity: 30,
      tempZone: "ห้องอุณหภูมิควบคุม",
      icon: "🧴"
    },
    {
      id: "C",
      name: "โซน C — บรรจุภัณฑ์",
      shortName: "โซน C",
      color: "#3a2a1a",
      accentColor: "#FFB74D",
      racks: ["C1", "C2", "C3"],
      slotsPerRack: 4,
      capacity: 100,
      tempZone: "ห้องอุณหภูมิปกติ",
      icon: "🗃️"
    },
    {
      id: "D",
      name: "โซน D — เคมีภัณฑ์",
      shortName: "โซน D",
      color: "#3a1a2a",
      accentColor: "#EF5350",
      racks: ["D1", "D2"],
      slotsPerRack: 3,
      capacity: 20,
      tempZone: "ห้องควบคุมพิเศษ",
      icon: "⚗️"
    }
  ],

  // ============ MOCK INVENTORY DATA ============
  // ข้อมูลสินค้าตัวอย่างที่มีอยู่ในคลัง
  existingInventory: [
    { lotId: "LOT-20250610-001", materialCode: "RM-0042", materialName: "แป้งมันสำปะหลัง", location: "A2-L2", qty: 500, unit: "กก.", supplier: "บจก.ไทยแสตช์", status: "stored" },
    { lotId: "LOT-20250612-003", materialCode: "RM-0015", materialName: "น้ำมันปาล์ม", location: "B1-L1", qty: 200, unit: "ลิตร", supplier: "บจก.สยามออยล์", status: "stored" },
    { lotId: "LOT-20250615-002", materialCode: "RM-0088", materialName: "กล่องกระดาษ A", location: "C3-L3", qty: 1000, unit: "ใบ", supplier: "บจก.ไทยแพ็ค", status: "stored" },
    { lotId: "LOT-20250618-001", materialCode: "RM-0031", materialName: "โซเดียมคาร์บอเนต", location: "D1-L2", qty: 50, unit: "กก.", supplier: "บจก.เคมีภัณฑ์ไทย", status: "stored" },
    { lotId: "LOT-20250620-004", materialCode: "RM-0055", materialName: "น้ำตาลทราย", location: "A4-L1", qty: 800, unit: "กก.", supplier: "บจก.มิตรผล", status: "stored" }
  ]
};

// ============ LOT ID FORMAT CONFIG ============
const LOT_CONFIG = {
  prefix: "LOT",
  dateFormat: "YYYYMMDD",  // รูปแบบวันที่ใน Lot ID
  sequenceDigits: 3,        // จำนวนหลักของลำดับ (001, 002, ...)
  // ตัวอย่าง: LOT-20250625-001
};

// ============ SUPPLIER MOCK DATA ============
const MOCK_SUPPLIERS = [
  { code: "SUP-001", name: "บจก. ไทยแสตช์ จำกัด", category: "วัตถุดิบแห้ง" },
  { code: "SUP-002", name: "บจก. สยามออยล์ จำกัด", category: "วัตถุดิบเหลว" },
  { code: "SUP-003", name: "บจก. ไทยแพ็คกิ้ง จำกัด", category: "บรรจุภัณฑ์" },
  { code: "SUP-004", name: "บจก. เคมีภัณฑ์ไทย จำกัด", category: "เคมีภัณฑ์" }
];

// ============ MATERIAL MOCK DATA ============
const MOCK_MATERIALS = [
  { code: "RM-0042", name: "แป้งมันสำปะหลัง", unit: "กก.", zone: "A" },
  { code: "RM-0015", name: "น้ำมันปาล์ม RBD", unit: "ลิตร", zone: "B" },
  { code: "RM-0088", name: "กล่องกระดาษ A (ขนาด L)", unit: "ใบ", zone: "C" },
  { code: "RM-0031", name: "โซเดียมคาร์บอเนต", unit: "กก.", zone: "D" },
  { code: "RM-0055", name: "น้ำตาลทราย", unit: "กก.", zone: "A" }
];
