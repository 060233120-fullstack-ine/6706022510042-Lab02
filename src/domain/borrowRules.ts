// กฎของระบบยืม-คืน (CP2–CP4)
// ไฟล์นี้ไม่ใช้ document หรือ DOM จึงเทสได้ด้วย npm test
//
// ทุกฟังก์ชัน:
// - รับ readonly Equipment[] และห้ามแก้ array หรือ object ที่รับเข้ามา
// - คืน array ชุดใหม่ (ใช้ filter, map, spread)
// - ทำผิดกฎให้ throw new Error("เหตุผลที่อ่านรู้เรื่อง")
//
// วิธีทำ: ลบบรรทัด return todo(...) ของฟังก์ชันนั้นทิ้ง แล้วเขียนโค้ดเอง
import type { Equipment } from "../types";
export const MAX_BORROW = 3;/** ยืมพร้อมกันได้ไม่เกินกี่ชิ้นต่อคน */

// ใช้ภายในไฟล์นี้เท่านั้น จึงไม่ export
function countHeld(items: readonly Equipment[], userId: string): number {
  return items.filter((item) => item.borrowedBy === userId).length;
}

// ---------- CP2 ----------
/** คืนเฉพาะอุปกรณ์ที่ status เป็น "available" */
export function listAvailable(items: readonly Equipment[]): Equipment[] {
   return items.filter((item) => item.status === "available");
}

/**
 * ยืมได้เมื่อครบทั้งสามข้อ:
 * 1. มีอุปกรณ์ id นี้อยู่ (ใช้ find แล้วเช็ค undefined)
 * 2. อุปกรณ์ชิ้นนั้นว่าง
 * 3. userId ถือไว้ไม่ถึง MAX_BORROW ชิ้น (ใช้ countHeld)
 * ไม่ผ่านข้อไหนให้ return false (ไม่ต้อง throw)
 */
export function canBorrow(items: readonly Equipment[], id: number, userId: string): boolean {
   const equipment = items.find((item) => item.id === id);

  if (equipment === undefined) {
    return false;
  }

  // 2. ตรวจสอบว่าอุปกรณ์ว่างหรือไม่
  if (equipment.status !== "available") {
    return false;
  }

  // 3. ตรวจสอบจำนวนอุปกรณ์ที่ผู้ใช้กำลังยืม
  const held = countHeld(items, userId);

  if (held >= MAX_BORROW) {
    return false;
  }

  return true;
}

// ---------- CP3 ----------

/**
 * คืน array ใหม่ที่ชิ้น id นี้เป็น "borrowed" และ borrowedBy = userId
 * ถ้า canBorrow เป็น false ให้ throw
 */
export function borrowItem(items: readonly Equipment[], id: number, userId: string): Equipment[] {
   if (!canBorrow(items, id, userId)) {
    throw new Error("ไม่สามารถยืมอุปกรณ์ได้");
  }

  // สร้าง Array ใหม่และเปลี่ยนสถานะอุปกรณ์
  return items.map((item) =>
    item.id === id
      ? {...item,status: "borrowed",borrowedBy: userId}: item);
}

/**
 * คืน array ใหม่ที่ชิ้น id นี้กลับเป็น "available" และไม่มี borrowedBy
 * ถ้าไม่มี id นี้ หรือชิ้นนั้นไม่ได้ถูกยืมอยู่ ให้ throw
 */
export function returnItem(items: readonly Equipment[], id: number): Equipment[] {
  const equipment = items.find((item) => item.id === id); // ค้นหาอุปกรณ์จาก ID

  // ตรวจสอบว่ามีอุปกรณ์นี้หรือไม่
  if (equipment === undefined) {
    throw new Error("ไม่พบอุปกรณ์ที่ต้องการคืน");
  }

  // ตรวจสอบว่าอุปกรณ์ถูกยืมอยู่หรือไม่
  if (equipment.status !== "borrowed") {
    throw new Error("อุปกรณ์นี้ไม่ได้ถูกยืมอยู่");
  }

  // สร้าง Array ใหม่และเปลี่ยนสถานะกลับเป็น available
  return items.map((item) => {
    if (item.id === id) {
      const updated: Equipment = {
        ...item,
        status: "available"
      };

      // ลบข้อมูลผู้ยืมออก
      delete updated.borrowedBy;

      return updated;
    }

    return item;
  });
}

// ---------- CP4 ----------
/**
 * คืน array ใหม่ที่มีอุปกรณ์ชิ้นใหม่ต่อท้าย status เป็น "available"
 * - ตัดช่องว่างหน้าหลังชื่อ (trim) ถ้าเหลือชื่อว่างให้ throw
 * - id = id ที่มากที่สุดในรายการ + 1 (รายการว่างได้ id 1)
 *   ระวัง: items.length + 1 ได้ id ซ้ำ หลังลบรายการกลางออก
 */

export function addItem(items: readonly Equipment[], name: string): Equipment[] {
   // ตัดช่องว่างหน้าหลังชื่อ
  const trimmedName = name.trim();

  // ตรวจสอบว่าชื่อว่างหรือไม่
  if (trimmedName === "") {
    throw new Error("กรุณาระบุชื่ออุปกรณ์");
  }

  // หา ID ที่มากที่สุด แล้วบวก 1
  const newId = Math.max(0, ...items.map((item) => item.id)) + 1;

  // สร้างอุปกรณ์ใหม่
  const newItem: Equipment = {
    id: newId,
    name: trimmedName,
    status: "available"
  };

  // คืน Array ใหม่ โดยเพิ่มอุปกรณ์ต่อท้าย
  return [...items, newItem];
}

/** คืน array ใหม่ที่ไม่มีอุปกรณ์ id นี้ */
export function removeItem(items: readonly Equipment[], id: number): Equipment[] {
  return items.filter((item) => item.id !== id);// คืน Array ใหม่ โดยกรองอุปกรณ์ ID ที่ต้องการลบออก
}

