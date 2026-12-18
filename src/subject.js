// MÔN HỌC (giống project.js của todoMaster): bảng màu và kiểm tra hợp lệ của môn học
import { normalize } from "./task";

// 8 màu nhận diện môn học. Màu thật nằm trong style.css: biến --s1 ... --s8
export const COLORS = [1, 2, 3, 4, 5, 6, 7, 8];

// Tên môn 2–60 ký tự và không trùng tên môn khác (không phân biệt hoa thường, có dấu hay không)
export function validateSubject(subject, subjects) {
  const errors = {};
  const name = subject.name.trim();
  if (name.length < 2 || name.length > 60) errors.name = "error.nameLength";
  else if (subjects.some((s) => s.id !== subject.id && normalize(s.name) === normalize(name)))
    errors.name = "error.nameTaken";
  return errors;
}
