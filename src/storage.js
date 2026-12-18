// KHO DỮ LIỆU (giống storage.js của todoMaster): môn học, bài tập, cài đặt.
// Mọi trang đều đọc/ghi dữ liệu qua file này.
// Khác todoMaster: `store` là reactive của Vue → dữ liệu đổi thì mọi trang TỰ vẽ lại,
// và watch() tự lưu vào localStorage → không cần gọi render() hay save() bằng tay.
import { reactive, watch } from "vue";
import { sampleData } from "./sample";
import { STATUSES, PRIORITIES } from "./task";
import { COLORS } from "./subject";

const STORAGE_KEY = "tama-data";

// Đọc dữ liệu đã lưu. Lần đầu mở app (hoặc dữ liệu bị hỏng) thì dùng dữ liệu mẫu
function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved?.subjects && saved.tasks && saved.settings) return saved;
  } catch {
    // JSON hỏng → bỏ qua, dùng dữ liệu mẫu bên dưới
  }
  const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches; // máy đang dùng giao diện tối?
  return { ...sampleData(), settings: { theme: prefersDark ? "dark" : "light", lang: "vi", remind: true } };
}

export const store = reactive(loadData());
export const saveInfo = reactive({ at: null }); // thời điểm lưu gần nhất (hiện ở chân trang)

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  saveInfo.at = Date.now();
}

// LƯU TỰ ĐỘNG: dữ liệu đổi ở bất kỳ trang nào → ghi lại vào localStorage
watch(store, saveData, { deep: true });
saveData(); // lưu ngay lần đầu (để dữ liệu mẫu giữ nguyên khi tải lại trang)

// Tạo id ngắn không trùng, vd "m4x8k2ab"
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// ===== TRA CỨU =====

// Môn học theo id. Không tìm thấy thì trả về môn "?" để giao diện không bị lỗi
export const findSubject = (id) => store.subjects.find((s) => s.id === id) ?? { id, name: "?", teacher: "", color: 1 };

// Các bài tập của 1 môn
export const subjectTasks = (id) => store.tasks.filter((t) => t.subjectId === id);

// ===== MÔN HỌC =====

// Có id → sửa môn đang có; chưa có id → thêm môn mới
export function saveSubject(data) {
  const old = store.subjects.find((s) => s.id === data.id);
  if (old) Object.assign(old, data);
  else store.subjects.push({ ...data, id: newId() });
}

// Xóa môn học = xóa luôn các bài tập của môn đó.
// Trả về những gì đã xóa để nút "Hoàn tác" khôi phục lại (giống todoMaster)
export function deleteSubject(id) {
  const index = store.subjects.findIndex((s) => s.id === id);
  const removed = { subject: store.subjects[index], index, tasks: subjectTasks(id) };
  store.subjects.splice(index, 1);
  store.tasks = store.tasks.filter((t) => t.subjectId !== id);
  return removed;
}

// Hoàn tác xóa môn: đưa môn về đúng vị trí cũ + trả lại các bài tập của môn
export function restoreSubject({ subject, index, tasks }) {
  store.subjects.splice(index, 0, subject);
  store.tasks.push(...tasks);
}

// ===== BÀI TẬP =====

// Có id → cập nhật (có thể chỉ gửi vài trường, vd { id, status }); chưa có id → thêm mới
export function saveTask(data) {
  const old = store.tasks.find((t) => t.id === data.id);
  if (old) Object.assign(old, data);
  else store.tasks.push({ ...data, id: newId(), createdAt: Date.now() });
}

// Xóa bài tập, trả về bài vừa xóa để hoàn tác
export function deleteTask(id) {
  const index = store.tasks.findIndex((t) => t.id === id);
  return store.tasks.splice(index, 1)[0];
}

export function restoreTask(task) {
  store.tasks.push(task); // thứ tự không quan trọng: danh sách luôn được sắp xếp khi hiển thị
}

// ===== TOÀN BỘ DỮ LIỆU =====

// Thay toàn bộ môn học + bài tập (nhập file JSON, nạp dữ liệu mẫu, hoàn tác "Xóa toàn bộ")
export function replaceData({ subjects, tasks }) {
  store.subjects = subjects;
  store.tasks = tasks;
}

// Xóa hết, trả về dữ liệu cũ để hoàn tác
export function clearAll() {
  const old = { subjects: store.subjects, tasks: store.tasks };
  replaceData({ subjects: [], tasks: [] });
  return old;
}

// ===== XUẤT / NHẬP FILE JSON =====

export function exportData() {
  return { app: "TaMa", version: 1, exportedAt: new Date().toISOString(), subjects: store.subjects, tasks: store.tasks };
}

// Đọc nội dung file JSON và kiểm tra từng môn học, bài tập. Sai cấu trúc → ném lỗi để trang Cài đặt báo cho người dùng
export function parseBackup(text) {
  const data = JSON.parse(text); // sai cú pháp JSON → tự ném lỗi
  if (!Array.isArray(data?.subjects) || !Array.isArray(data?.tasks)) throw new Error("format");

  const subjects = data.subjects.map((s) => {
    if (typeof s.id !== "string" || typeof s.name !== "string") throw new Error("subject");
    return { id: s.id, name: s.name, teacher: s.teacher ?? "", color: COLORS.includes(s.color) ? s.color : 1 };
  });

  const subjectIds = subjects.map((s) => s.id);
  const tasks = data.tasks.map((t) => {
    const ok =
      typeof t.id === "string" &&
      typeof t.title === "string" &&
      subjectIds.includes(t.subjectId) &&
      STATUSES.includes(t.status) &&
      PRIORITIES.includes(t.priority) &&
      !Number.isNaN(new Date(t.deadline).getTime());
    if (!ok) throw new Error("task");
    return {
      id: t.id, title: t.title, subjectId: t.subjectId, description: t.description ?? "",
      priority: t.priority, status: t.status, deadline: t.deadline, createdAt: t.createdAt ?? Date.now()
    };
  });

  return { subjects, tasks };
}
