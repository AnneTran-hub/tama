// DỮ LIỆU MẪU cho lần mở đầu tiên.
// Hạn nộp tính tương đối từ thời điểm hiện tại → lúc nào mở app cũng có bài "quá hạn", "sắp đến hạn"...
import { toInputValue, HOUR } from "./deadline";

export function sampleData(now = new Date()) {
  // Ngày cách hôm nay `days` ngày, lúc h:m
  const at = (days, h = 23, m = 59) => {
    const date = new Date(now);
    date.setDate(date.getDate() + days);
    date.setHours(h, m, 0, 0);
    return toInputValue(date);
  };
  const created = now.getTime();

  const subjects = [
    { id: "fe", name: "Chuyên đề Front-End", teacher: "Thầy Duy", color: 1 },
    { id: "csdl", name: "Cơ sở dữ liệu", teacher: "Cô Lan", color: 2 },
    { id: "java", name: "Lập trình Java", teacher: "Thầy Minh", color: 3 },
    { id: "anh", name: "Tiếng Anh chuyên ngành", teacher: "Cô Hà", color: 5 }
  ];

  const tasks = [
    ["fe", "Thực hành 3: Responsive & SEO", "Nộp file zip + báo cáo", "high", "done", at(-4)],
    ["fe", "Đồ án cuối kỳ: web app TaMa", "Code + README + test", "high", "doing", at(10)],
    ["fe", "Slide thuyết trình đồ án", "Khoảng 15 slide, có demo", "medium", "todo", at(12)],
    ["fe", "Quay video demo", "3–5 phút, giới thiệu đủ 9 chức năng", "medium", "todo", at(13)],
    ["csdl", "Bài tập chuẩn hóa 3NF", "Làm câu 1–5 trong giáo trình", "high", "todo", at(-1, 17, 0)],
    ["csdl", "Viết truy vấn SQL nâng cao", "JOIN, GROUP BY, subquery", "medium", "doing", at(2, 21, 0)],
    ["csdl", "Ôn thi giữa kỳ", "", "high", "todo", at(6, 7, 30)],
    ["java", "Lab 5: Collections", "", "medium", "done", at(-2)],
    ["java", "Quiz OOP trên LMS", "Làm trong 20 phút", "high", "todo", toInputValue(new Date(created + 2 * HOUR))],
    ["java", "Bài tập kế thừa và đa hình", "", "low", "todo", at(5)],
    ["anh", "Học từ vựng Unit 7", "", "low", "done", at(-1)],
    ["anh", "Viết bài luận 250 từ", "Chủ đề: công nghệ trong giáo dục", "medium", "todo", at(4)]
  ].map(([subjectId, title, description, priority, status, deadline], i) => ({
    id: `t${i + 1}`, subjectId, title, description, priority, status, deadline, createdAt: created
  }));

  return { subjects, tasks };
}
