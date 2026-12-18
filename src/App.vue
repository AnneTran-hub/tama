<!-- KHUNG CHUNG CỦA APP (giống dashboard.html của todoMaster):
     sidebar bên trái + nội dung trang bên phải + các hộp thoại/toast dùng chung -->
<template>
  <div class="app-shell">
    <AppSidebar />

    <div class="app-main">
      <main>
        <!-- router-view: chỗ hiển thị trang ứng với đường dẫn hiện tại (giống #viewContainer của todoMaster) -->
        <router-view />
      </main>

      <footer class="app-footer">
        <span>© 2026 TaMa · {{ $t("app.tagline") }}</span>
        <span v-if="savedAt"><i class="bi bi-check-circle-fill"></i> {{ $t("app.saved", { time: savedAt }) }}</span>
      </footer>
    </div>
  </div>

  <!-- Hộp thoại + toast dùng chung cho mọi trang (mở bằng các hàm trong ui.js) -->
  <TaskForm v-if="taskDialog.open" />
  <ConfirmModal v-if="confirmDialog.open" />
  <ToastHost />
</template>

<script>
import AppSidebar from "./components/AppSidebar.vue";
import TaskForm from "./components/TaskForm.vue";
import ConfirmModal from "./components/ConfirmModal.vue";
import ToastHost from "./components/ToastHost.vue";
import { store, saveInfo } from "./storage";
import { taskDialog, confirmDialog } from "./ui";
import { t, locale } from "./language";

export default {
  name: "App",
  components: { AppSidebar, TaskForm, ConfirmModal, ToastHost },

  data() {
    return { taskDialog, confirmDialog };
  },

  computed: {
    settings() {
      return store.settings;
    },
    savedAt() {
      return saveInfo.at && new Date(saveInfo.at).toLocaleTimeString(locale());
    }
  },

  watch: {
    // Sáng/tối: Bootstrap 5.3 tự đổi màu theo thuộc tính data-bs-theme của thẻ <html>
    "settings.theme": {
      immediate: true, // chạy luôn 1 lần lúc mở app
      handler(theme) {
        document.documentElement.dataset.bsTheme = theme;
      }
    },
    // Đổi ngôn ngữ hoặc đổi trang → cập nhật <html lang> và tiêu đề tab
    "settings.lang": { immediate: true, handler: "updateTitle" },
    $route: "updateTitle"
  },

  methods: {
    updateTitle() {
      document.documentElement.lang = this.settings.lang;
      document.title = `${t(this.$route.meta.title ?? "nav.dashboard")} · TaMa`;
    }
  }
};
</script>

<style scoped>
.app-shell {
  display: flex;
  min-height: 100vh;
}
.app-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0; /* cho phép nội dung co lại, không tràn ngang */
  padding: 28px 32px 0;
}
main {
  flex-grow: 1;
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
}
.app-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
  margin-top: 32px;
  padding: 16px 0;
  border-top: 1px solid var(--border);
  color: var(--muted);
  font-size: 13px;
}

/* Màn hình hẹp: sidebar lên trên, nội dung xuống dưới */
@media (max-width: 991.98px) {
  .app-shell {
    flex-direction: column;
  }
  .app-main {
    padding: 16px 16px 0;
  }
}
</style>
