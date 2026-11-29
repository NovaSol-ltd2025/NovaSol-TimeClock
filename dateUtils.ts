/**
 * ฟังก์ชันเกี่ยวกับวันที่/เวลา: บังคับใช้โซนเวลาไทย (Asia/Bangkok) เสมอ
 *
 * เดิมโค้ดใช้ `new Date().toISOString().split('T')[0]` เพื่อหา "วันที่วันนี้" ซึ่งเป็นวันที่ตาม UTC
 * ไม่ใช่เวลาไทย (UTC+7) ทำให้การสแกนช่วงเที่ยงคืน-06:59 น. เวลาไทย (ซึ่งยังเป็น "เมื่อวาน" ใน UTC)
 * ถูกบันทึกผิดเป็นวันก่อนหน้าเสมอ พนักงานกะเช้าที่สแกนตอน 05:00-07:00 น. จึงเจอปัญหานี้ทุกวัน
 *
 * ฟังก์ชันด้านล่างนี้คำนวณจากโซนเวลา Asia/Bangkok ตรงๆ ไม่พึ่งพาโซนเวลาของเครื่อง/เบราว์เซอร์ผู้ใช้
 * (กันปัญหาเพิ่มเติมกรณีมือถือบางเครื่องตั้งโซนเวลาผิด) ให้ใช้ฟังก์ชันเหล่านี้แทน Date ตรงๆ ทุกจุด
 * ที่ต้องการ "วันที่ของวันนี้" หรือ "เวลาปัจจุบัน" สำหรับบันทึกข้อมูล
 */

export const APP_TIME_ZONE = 'Asia/Bangkok';

/** คืนค่าวันที่แบบ 'YYYY-MM-DD' ตามเวลาไทย ของเวลาที่ระบุ (ค่าเริ่มต้น: เวลาปัจจุบัน) */
export function getThaiDateStr(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: APP_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/** คืนค่าเวลาแบบ 'HH:mm' (24 ชม. เสมอ ตั้งแต่ 00 ถึง 23 ไม่มี AM/PM) ตามเวลาไทย ของเวลาที่ระบุ (ค่าเริ่มต้น: เวลาปัจจุบัน)
 *  ใช้ hourCycle: 'h23' แทนการพึ่งพา hour12 อย่างเดียว เพราะเบราว์เซอร์/มือถือบางรุ่น
 *  (โดยเฉพาะ locale 'th-TH' บน Android) ตีความ hour12:false ไม่ตรงกัน ทำให้บางเครื่องแสดงผล
 *  แบบ 12 ชม. โดยไม่มี AM/PM กำกับ (เช่น 18:00 น. แสดงเป็น 06:00 น.) การระบุ hourCycle ตรงๆ
 *  และใช้ locale 'en-GB' (ซึ่งใช้ 24 ชม. เป็นมาตรฐานเดียว ไม่มีความกำกวม) จึงปลอดภัยกว่า */
export function getThaiTimeStr(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: APP_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    hourCycle: 'h23',
  }).format(date);
}

/** เหมือน getThaiTimeStr แต่รวมวินาทีด้วย (ใช้กับนาฬิกาที่ขยับแบบ real-time บนหน้าจอ) */
export function getThaiTimeStrWithSeconds(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: APP_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    hourCycle: 'h23',
  }).format(date);
}

/** คืนค่าชั่วโมงปัจจุบัน (0-23) ตามเวลาไทย ของเวลาที่ระบุ ใช้คำนวณช่วงเวลาของวัน */
export function getThaiHour24(date: Date = new Date()): number {
  return parseInt(getThaiTimeStr(date).split(':')[0], 10);
}

/** คืนค่าคำบอกช่วงเวลาของวันเป็นภาษาไทย (เช้า/บ่าย/เย็น/กลางคืน) เพื่อช่วยให้พนักงานแยกแยะ
 *  เวลาเช้า-เย็นได้ชัดเจนขึ้น นอกเหนือจากตัวเลขแบบ 24 ชม. (กันความสับสนระหว่าง 06:00 กับ 18:00) */
export function getThaiPeriodLabel(date: Date = new Date()): string {
  const h = getThaiHour24(date);
  if (h >= 6 && h < 12) return 'ช่วงเช้า ☀️';
  if (h >= 12 && h < 17) return 'ช่วงบ่าย 🌤️';
  if (h >= 17 && h < 20) return 'ช่วงเย็น 🌇';
  return 'ช่วงกลางคืน 🌙';
}

/** คืนค่า 'YYYY-MM' (เดือนของวันนี้) ตามเวลาไทย ของเวลาที่ระบุ */
export function getThaiMonthStr(date: Date = new Date()): string {
  return getThaiDateStr(date).substring(0, 7);
}
