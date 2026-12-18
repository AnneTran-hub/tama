// ĐIỂM KHỞI ĐỘNG (giống init() trong app.js của todoMaster)
import { createApp } from "vue";
import "bootstrap/dist/css/bootstrap.min.css";            // CSS của Bootstrap (phần tương tác do Vue làm)
import "bootstrap-icons/font/bootstrap-icons.css";         // icon: <i class="bi bi-plus-lg"></i>
import "./style.css";
import App from "./App.vue";
import router from "./router";
import { t } from "./language";
import { startClock } from "./deadline";
import { startReminders } from "./reminders";

const app = createApp(App);
app.config.globalProperties.$t = t; // để gọi {{ $t("khóa") }} trong mọi template
app.use(router);
app.mount("#app");

startClock();     // đồng hồ chạy mỗi giây → chữ đếm ngược tự chạy
startReminders(); // kiểm tra nhắc hạn
