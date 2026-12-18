// NHẮC HẠN (giống reminders.js của todoMaster)
// Khi app đang mở, cứ 15 giây kiểm tra 1 lần. Bài nào vừa chạm mốc "còn 24 giờ", "còn 1 giờ" hoặc "quá hạn"
// → hiện toast + thông báo của trình duyệt (nếu người dùng đã cho phép). Mỗi mốc chỉ nhắc 1 lần.
import { store } from "./storage";
import { reminderStage } from "./deadline";
import { t } from "./language";
import { showToast } from "./ui";

const reminded = {}; // id bài tập → mốc đã nhắc, vd { t5: "24h" }

export function startReminders() {
  checkReminders(); // kiểm tra ngay lúc mở app
  setInterval(checkReminders, 15000);
}

function checkReminders() {
  if (!store.settings.remind) return;

  // Tìm các bài vừa sang mốc mới (khác với mốc đã nhắc lần trước)
  const list = [];
  for (const task of store.tasks) {
    const stage = reminderStage(task, Date.now());
    if (stage && reminded[task.id] !== stage) list.push({ task, stage });
    reminded[task.id] = stage;
  }
  if (list.length === 0) return;

  // 1 bài → nói rõ tên bài; nhiều bài (thường là lúc vừa mở app) → gộp thành 1 thông báo
  const overdue = list.filter((item) => item.stage === "overdue").length;
  const text =
    list.length === 1
      ? t(`remind.${list[0].stage}`, { title: list[0].task.title })
      : t("remind.many", { overdue, soon: list.length - overdue });

  showToast(text, { type: overdue ? "danger" : "warning", timeout: 10000 });
  notifyBrowser(text);
}

// Thông báo của hệ điều hành (hiện cả khi đang ở tab khác), chỉ khi người dùng đã cho phép
export function notifyBrowser(text) {
  if (typeof Notification !== "undefined" && Notification.permission === "granted") {
    new Notification("TaMa", { body: text, icon: "/favicon.svg" });
  }
}
