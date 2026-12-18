// HẠN NỘP & NGÀY GIỜ (giống deadline.js của todoMaster)
// Đổi định dạng ngày, tính tình trạng hạn nộp, đếm ngược, lưới lịch tháng và đồng hồ chạy mỗi giây.
import { reactive } from "vue";

export const HOUR = 60 * 60 * 1000;
export const DAY = 24 * HOUR;
export const SOON = 3 * DAY; // "sắp đến hạn" = còn tối đa 3 ngày

// ===== ĐỒNG HỒ =====
// clock.now tăng mỗi giây. Component nào dùng clock.now (đếm ngược, thống kê...) sẽ tự cập nhật theo.
export const clock = reactive({ now: Date.now() });

let timer = null;
export function startClock() {
  if (timer) return; // đã chạy rồi thì thôi, tránh chạy 2 đồng hồ
  timer = setInterval(() => {
    clock.now = Date.now();
  }, 1000);
}

// ===== ĐỊNH DẠNG NGÀY =====
export const pad2 = (n) => String(n).padStart(2, "0"); // 7 → "07"

// Date → "2026-12-07" (dùng làm khóa ngày cho lịch)
export const toDateKey = (date) =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

// Date → "2026-12-07T23:59" (đúng định dạng của <input type="datetime-local">)
export const toInputValue = (date) =>
  `${toDateKey(date)}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`;

// ===== TÌNH TRẠNG HẠN NỘP =====

// "done" (đã xong) | "overdue" (quá hạn) | "soon" (còn ≤ 3 ngày) | "normal"
export function deadlineState(task, now) {
  if (task.status === "done") return "done";
  const left = new Date(task.deadline) - now;
  if (left < 0) return "overdue";
  return left <= SOON ? "soon" : "normal";
}

// Còn (hoặc đã quá) bao lâu → { overdue, days, hours, minutes, seconds }
export function countdown(deadline, now) {
  const ms = new Date(deadline) - now;
  const abs = Math.abs(ms);
  return {
    overdue: ms < 0,
    days: Math.floor(abs / DAY),
    hours: Math.floor((abs % DAY) / HOUR),
    minutes: Math.floor((abs % HOUR) / 60000),
    seconds: Math.floor((abs % 60000) / 1000)
  };
}

// Mốc nhắc hạn: "24h" (còn ≤ 1 ngày), "1h" (còn ≤ 1 giờ), "overdue", hoặc null (còn xa / đã xong)
export function reminderStage(task, now) {
  if (task.status === "done") return null;
  const left = new Date(task.deadline) - now;
  if (left <= 0) return "overdue";
  if (left <= HOUR) return "1h";
  return left <= DAY ? "24h" : null;
}

// ===== LỊCH THÁNG =====

// Các ngày hiển thị trên lưới lịch (đủ 4–6 tuần), tuần bắt đầu từ thứ Hai. month: 0 = tháng 1
export function monthGrid(year, month) {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7; // số ô trống trước ngày 1 (Chủ nhật → 6)
  const daysInMonth = new Date(year, month + 1, 0).getDate();  // "ngày 0 của tháng sau" = ngày cuối tháng này
  const weeks = Math.ceil((offset + daysInMonth) / 7);
  return Array.from({ length: weeks * 7 }, (_, i) => new Date(year, month, 1 - offset + i));
}
