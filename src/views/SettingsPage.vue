<!-- TRANG CÀI ĐẶT (/settings) — giống settingsView.js của todoMaster:
     sáng/tối, ngôn ngữ, nhắc hạn, quản lý dữ liệu (xuất/nhập JSON, dữ liệu mẫu, xóa toàn bộ) -->
<template>
  <PageHeader :label="savedAt ? $t('app.saved', { time: savedAt }) : ''" :title="$t('nav.settings')" />

  <div class="row g-3">
    <div class="col-lg-6 vstack gap-3">
      <!-- GIAO DIỆN -->
      <section class="panel">
        <h2 class="panel-title">{{ $t("settings.appearance") }}</h2>

        <!-- Chọn sáng/tối và ngôn ngữ: radio ẩn (class btn-check) + label hiện ra dạng tab.
             v-model ghi thẳng vào store.settings → tự lưu như mọi dữ liệu khác -->
        <p class="form-label">{{ $t("settings.theme") }}</p>
        <div class="tabs mb-3">
          <input id="theme-light" v-model="settings.theme" type="radio" name="theme" class="btn-check" value="light" />
          <label for="theme-light" class="tab"><i class="bi bi-sun"></i> {{ $t("theme.light") }}</label>
          <input id="theme-dark" v-model="settings.theme" type="radio" name="theme" class="btn-check" value="dark" />
          <label for="theme-dark" class="tab"><i class="bi bi-moon-stars"></i> {{ $t("theme.dark") }}</label>
        </div>

        <p class="form-label">{{ $t("settings.language") }}</p>
        <div class="tabs">
          <input id="lang-vi" v-model="settings.lang" type="radio" name="lang" class="btn-check" value="vi" />
          <label for="lang-vi" class="tab">Tiếng Việt</label>
          <input id="lang-en" v-model="settings.lang" type="radio" name="lang" class="btn-check" value="en" />
          <label for="lang-en" class="tab">English</label>
        </div>
      </section>

      <!-- NHẮC HẠN -->
      <section class="panel">
        <h2 class="panel-title">{{ $t("settings.reminders") }}</h2>
        <div class="form-check form-switch mb-3">
          <input id="remind" v-model="settings.remind" class="form-check-input" type="checkbox" role="switch" />
          <label for="remind" class="form-check-label">{{ $t("settings.remindToggle") }}</label>
        </div>

        <p class="mb-2">
          <i class="bi bi-bell"></i> {{ $t("settings.browserNotify") }}:
          <strong>{{ $t(`notify.${permission}`) }}</strong>
        </p>
        <button v-if="permission === 'default'" type="button" class="btn btn-outline-primary btn-sm" @click="askPermission">
          {{ $t("notify.request") }}
        </button>
      </section>
    </div>

    <!-- DỮ LIỆU -->
    <div class="col-lg-6">
      <section class="panel h-100">
        <h2 class="panel-title"><i class="bi bi-database"></i> {{ $t("settings.data") }}</h2>
        <p class="mb-3">{{ $t("data.autosave") }}</p>

        <div class="d-flex flex-wrap gap-2 mb-3">
          <button type="button" class="btn btn-primary" @click="exportJson">
            <i class="bi bi-download"></i> {{ $t("data.export") }}
          </button>
          <!-- Nút Nhập thực chất là <label> của ô chọn file đang bị ẩn -->
          <label for="import-file" class="btn btn-outline-primary mb-0">
            <i class="bi bi-upload"></i> {{ $t("data.import") }}
          </label>
          <input id="import-file" type="file" accept=".json,application/json" class="visually-hidden" @change="importJson" />
        </div>

        <div class="d-flex flex-wrap gap-2">
          <button type="button" class="btn btn-outline-secondary" @click="loadSample">{{ $t("data.sample") }}</button>
          <button type="button" class="btn btn-outline-danger" @click="clearData"><i class="bi bi-trash3"></i> {{ $t("data.clear") }}</button>
        </div>
      </section>
    </div>
  </div>
</template>

<script>
import PageHeader from "../components/PageHeader.vue";
import { store, saveInfo, exportData, parseBackup, replaceData, clearAll } from "../storage";
import { showToast, showUndoToast, askConfirm } from "../ui";
import { notifyBrowser } from "../reminders";
import { sampleData } from "../sample";
import { t, locale } from "../language";
import { toDateKey } from "../deadline";

export default {
  name: "SettingsPage",
  components: { PageHeader },

  data() {
    return {
      // Quyền hiện thông báo của trình duyệt: granted | denied | default | unsupported
      permission: typeof Notification === "undefined" ? "unsupported" : Notification.permission
    };
  },

  computed: {
    settings() {
      return store.settings;
    },
    savedAt() {
      return saveInfo.at && new Date(saveInfo.at).toLocaleString(locale());
    }
  },

  methods: {
    async askPermission() {
      this.permission = await Notification.requestPermission();
      notifyBrowser(t("notify.test")); // cho phép xong thì gửi thử 1 thông báo
    },

    // XUẤT: đổi dữ liệu thành file .json rồi cho trình duyệt tải về
    exportJson() {
      const file = `tama-${toDateKey(new Date())}.json`;
      const blob = new Blob([JSON.stringify(exportData(), null, 2)], { type: "application/json" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = file;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href)); // dọn link tạm sau khi trình duyệt bắt đầu tải
      showToast(t("toast.exported", { file }));
    },

    // NHẬP: đọc file → kiểm tra cấu trúc → hỏi lại → thay dữ liệu
    async importJson(event) {
      const file = event.target.files[0];
      event.target.value = ""; // cho phép chọn lại đúng file đó lần sau
      if (!file) return;

      let data;
      try {
        data = parseBackup(await file.text());
      } catch {
        showToast(t("toast.importError"), { type: "danger" });
        return;
      }

      const counts = { s: data.subjects.length, n: data.tasks.length };
      askConfirm(t("data.confirmImport", counts), () => {
        replaceData(data);
        showToast(t("toast.imported", counts));
      });
    },

    loadSample() {
      askConfirm(t("data.confirmSample"), () => {
        replaceData(sampleData());
        showToast(t("toast.sampleLoaded"));
      });
    },

    // Xóa toàn bộ: hỏi lại trước, xóa xong vẫn có nút Hoàn tác trong toast
    clearData() {
      askConfirm(t("data.confirmClear"), () => {
        const old = clearAll();
        showUndoToast(t("toast.cleared"), () => replaceData(old));
      });
    }
  }
};
</script>
