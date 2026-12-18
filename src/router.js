// ĐƯỜNG DẪN → TRANG (giống bảng `views` + parseHash() trong app.js của todoMaster)
// meta.title = khóa ngôn ngữ của tiêu đề tab trình duyệt (App.vue dùng để đổi document.title)
import { createRouter, createWebHistory } from "vue-router";
import DashboardPage from "./views/DashboardPage.vue";
import TasksPage from "./views/TasksPage.vue";
import SubjectsPage from "./views/SubjectsPage.vue";
import CalendarPage from "./views/CalendarPage.vue";
import SettingsPage from "./views/SettingsPage.vue";
import NotFoundPage from "./views/NotFoundPage.vue";

const routes = [
  { path: "/", component: DashboardPage, meta: { title: "nav.dashboard" } },
  { path: "/tasks", component: TasksPage, meta: { title: "nav.tasks" } },
  { path: "/subjects", component: SubjectsPage, meta: { title: "nav.subjects" } },
  { path: "/calendar", component: CalendarPage, meta: { title: "nav.calendar" } },
  { path: "/settings", component: SettingsPage, meta: { title: "nav.settings" } },
  { path: "/:pathMatch(.*)*", component: NotFoundPage, meta: { title: "notFound.title" } } // đường dẫn sai → trang 404
];

export default createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }) // sang trang mới thì cuộn lên đầu
});
