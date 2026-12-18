// NGÔN NGỮ (giống language.js của todoMaster): tiếng Việt / tiếng Anh
// Chữ nằm trong locales/vi.js và locales/en.js. Trong template gọi {{ $t("khóa") }}.
// Ngôn ngữ lấy từ store.settings.lang (reactive) → đổi ngôn ngữ là giao diện tự đổi theo.
import vi from "./locales/vi";
import en from "./locales/en";
import { store } from "./storage";
import { countdown, pad2 } from "./deadline";

const messages = { vi, en };

// t("task.add") → "Thêm bài tập"
// t("toast.taskAdded", { title: "Lab 5" }) → thay {title} trong câu bằng "Lab 5"
export function t(key, params = {}) {
  const text = messages[store.settings.lang]?.[key] ?? vi[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_, name) => params[name] ?? "");
}

// Mã vùng để trình duyệt định dạng ngày ("en-GB": ngày đứng trước tháng, giống tiếng Việt)
export const locale = () => (store.settings.lang === "en" ? "en-GB" : "vi-VN");

// Viết hoa chữ cái đầu: "tháng 12 năm 2026" → "Tháng 12 năm 2026"
export const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

// "T2, 07/12/2026, 23:59"
export function formatDateTime(value) {
  return new Date(value).toLocaleString(locale(), {
    weekday: "short", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit"
  });
}

// Chữ đếm ngược: "Còn 2 ngày 5 giờ"; dưới 1 ngày thì "Còn 03:12:09"; quá hạn thì "Quá hạn 1 ngày 2 giờ"
export function countdownText(deadline, now) {
  const { overdue, days, hours, minutes, seconds } = countdown(deadline, now);
  const time = days > 0 ? t("time.dh", { d: days, h: hours }) : [hours, minutes, seconds].map(pad2).join(":");
  return t(overdue ? "time.overdue" : "time.left", { time });
}
