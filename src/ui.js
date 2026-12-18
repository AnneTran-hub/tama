// GIAO DIỆN DÙNG CHUNG (giống ui.js + components/ của todoMaster):
//  - Toast: thông báo nhỏ ở góc màn hình (có thể kèm nút Hoàn tác)
//  - Hộp xác nhận (thay cho confirm() của trình duyệt)
//  - Hộp thoại Thêm/Sửa bài tập (mở được từ trang Tổng quan, Bài tập, Lịch)
// Các hộp thoại chỉ khai báo 1 lần trong App.vue; trang nào cần thì gọi hàm open...() ở đây.
import { reactive } from "vue";
import { t } from "./language";

// ===== TOAST =====
export const toasts = reactive([]);
let lastId = 0;

// type: success | danger | warning | dark
// action = { label, run }: thêm 1 nút trong toast (vd nút Hoàn tác)
export function showToast(text, { type = "success", action = null, timeout = 5000 } = {}) {
  const id = ++lastId;
  toasts.push({ id, text, type, action });
  if (toasts.length > 4) toasts.shift(); // tối đa 4 toast cùng lúc, bỏ cái cũ nhất
  setTimeout(() => closeToast(id), timeout);
}

export function closeToast(id) {
  const index = toasts.findIndex((toast) => toast.id === id);
  if (index !== -1) toasts.splice(index, 1);
}

// Toast "Đã xóa ..." kèm nút Hoàn tác (giống todoMaster). Bấm nút → chạy onUndo để khôi phục
export function showUndoToast(text, onUndo) {
  showToast(text, {
    type: "dark",
    timeout: 8000, // để lâu hơn bình thường cho kịp bấm
    action: {
      label: "action.undo",
      run() {
        onUndo();
        showToast(t("toast.restored"));
      }
    }
  });
}

// ===== HỘP XÁC NHẬN =====
export const confirmDialog = reactive({ open: false, message: "", onConfirm: null });

// Hỏi lại trước khi làm việc quan trọng. Người dùng bấm "Đồng ý" thì mới chạy onConfirm
export function askConfirm(message, onConfirm) {
  Object.assign(confirmDialog, { open: true, message, onConfirm });
}

export function closeConfirm() {
  confirmDialog.open = false;
}

// ===== HỘP THOẠI BÀI TẬP =====
// task = bài đang sửa (null = thêm mới); preset = giá trị điền sẵn khi thêm, vd { deadline, subjectId }
export const taskDialog = reactive({ open: false, task: null, preset: {} });

export function openTaskDialog(task = null, preset = {}) {
  Object.assign(taskDialog, { open: true, task, preset });
}

export function closeTaskDialog() {
  taskDialog.open = false;
}
