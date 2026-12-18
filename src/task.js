// BÀI TẬP (giống task.js của todoMaster): các quy tắc về bài tập
// Chỉ nhận dữ liệu vào và trả kết quả ra (không đụng tới giao diện) → dễ đọc và dễ dùng lại ở nhiều trang.
import { deadlineState, toDateKey, SOON, DAY } from "./deadline";

export const STATUSES = ["todo", "doing", "done"];   // chưa làm, đang làm, hoàn thành
export const PRIORITIES = ["high", "medium", "low"]; // cao, vừa, thấp

// Bỏ dấu + chữ thường để tìm "bai tap" vẫn ra "Bài tập"
// normalize("NFD") tách "à" thành "a" + dấu huyền, rồi xóa các dấu đi
export const normalize = (text = "") =>
  text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").trim();

// ===== LỌC =====

// Lọc theo hạn nộp (chỉ tính bài chưa xong): overdue | today | soon (≤ 3 ngày) | week (≤ 7 ngày)
function matchDue(task, due, now) {
  if (!due) return true;
  if (task.status === "done") return false;
  const left = new Date(task.deadline) - now;
  if (due === "overdue") return left < 0;
  if (left < 0) return false;
  if (due === "today") return task.deadline.slice(0, 10) === toDateKey(new Date(now));
  return left <= (due === "soon" ? SOON : 7 * DAY);
}

// filters = { q, subject, status, priority, due } — ô nào để trống thì bỏ qua ô đó
export function filterTasks(tasks, filters, now) {
  const keyword = normalize(filters.q);
  return tasks.filter(
    (task) =>
      normalize(task.title).includes(keyword) &&
      (!filters.subject || task.subjectId === filters.subject) &&
      (!filters.status || task.status === filters.status) &&
      (!filters.priority || task.priority === filters.priority) &&
      matchDue(task, filters.due, now)
  );
}

// ===== SẮP XẾP =====

// sort = deadline | title | subject | status | priority; dir = asc (tăng) | desc (giảm)
// subjectName(id) trả về tên môn, dùng khi sắp xếp theo môn học
export function sortTasks(tasks, sort = "deadline", dir = "asc", subjectName = () => "") {
  const byDeadline = (a, b) => a.deadline.localeCompare(b.deadline);
  const compares = {
    deadline: byDeadline,
    title: (a, b) => a.title.localeCompare(b.title, "vi"),
    subject: (a, b) => subjectName(a.subjectId).localeCompare(subjectName(b.subjectId), "vi") || byDeadline(a, b),
    status: (a, b) => STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status) || byDeadline(a, b),
    priority: (a, b) => PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority) || byDeadline(a, b)
  };

  const sorted = [...tasks].sort(compares[sort] ?? byDeadline); // sao chép mảng rồi mới sắp xếp
  return dir === "desc" ? sorted.reverse() : sorted;
}

// ===== THỐNG KÊ =====

// Đếm số bài theo trạng thái, số bài sắp đến hạn / quá hạn, và % hoàn thành
export function getStats(tasks, now) {
  const stats = { total: tasks.length, todo: 0, doing: 0, done: 0, soon: 0, overdue: 0 };
  for (const task of tasks) {
    stats[task.status]++;
    const state = deadlineState(task, now);
    if (state === "soon" || state === "overdue") stats[state]++;
  }
  stats.percent = stats.total ? Math.round((stats.done / stats.total) * 100) : 0;
  return stats;
}

// ===== KIỂM TRA HỢP LỆ =====
// Trả về object lỗi, vd { title: "error.titleLength" } (giá trị là khóa ngôn ngữ). Hợp lệ hết → {}

export function validateTask(task, isNew, now = Date.now()) {
  const errors = {};
  const title = task.title.trim();
  if (title.length < 3 || title.length > 100) errors.title = "error.titleLength";
  if (!task.subjectId) errors.subjectId = "error.subject";
  const time = new Date(task.deadline).getTime();
  if (!task.deadline || Number.isNaN(time)) errors.deadline = "error.deadline";
  else if (isNew && time < now) errors.deadline = "error.past"; // bài mới thì hạn không được ở quá khứ
  return errors;
}
