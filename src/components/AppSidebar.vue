<!-- THANH MENU BÊN TRÁI (sidebar): logo, các trang, nút đổi ngôn ngữ và sáng/tối ở cuối.
     Màn hình < 992px: sidebar thành thanh ngang trên cùng, menu thu gọn sau nút ☰ -->
<template>
  <aside class="sidebar" :class="{ open }">
    <div class="sidebar-head">
      <router-link to="/" class="logo">TaMa</router-link>
      <button type="button" class="menu-btn btn-soft" :aria-label="$t('nav.toggle')" @click="open = !open">
        <i class="bi bi-list"></i>
      </button>
    </div>

    <div class="sidebar-body">
      <p class="section-title">{{ $t("nav.menu") }}</p>
      <nav>
        <router-link v-for="link in links" :key="link.to" :to="link.to" class="side-link" active-class="active">
          <i class="bi" :class="link.icon"></i> {{ $t(link.label) }}
          <!-- Số bài quá hạn hiện ngay trên menu để luôn được cảnh báo -->
          <span v-if="link.to === '/tasks' && overdue" class="badge rounded-pill text-bg-danger ms-auto">{{ overdue }}</span>
        </router-link>
      </nav>

      <!-- margin-top: auto → đẩy nhóm nút xuống cuối sidebar -->
      <div class="tools">
        <button type="button" class="btn btn-outline-secondary" @click="toggleLang">
          <i class="bi bi-translate"></i> {{ settings.lang === "vi" ? "English" : "Tiếng Việt" }}
        </button>
        <button type="button" class="btn btn-outline-secondary" @click="toggleTheme">
          <i class="bi" :class="settings.theme === 'dark' ? 'bi-sun' : 'bi-moon-stars'"></i>
          {{ $t(settings.theme === "dark" ? "nav.toLight" : "nav.toDark") }}
        </button>
      </div>
    </div>
  </aside>
</template>

<script>
import { store } from "../storage";
import { clock } from "../deadline";
import { getStats } from "../task";

export default {
  name: "AppSidebar",

  data() {
    return {
      open: false, // menu trên điện thoại đang mở?
      links: [
        { to: "/", label: "nav.dashboard", icon: "bi-speedometer2" },
        { to: "/tasks", label: "nav.tasks", icon: "bi-list-check" },
        { to: "/subjects", label: "nav.subjects", icon: "bi-journal-bookmark" },
        { to: "/calendar", label: "nav.calendar", icon: "bi-calendar3" },
        { to: "/settings", label: "nav.settings", icon: "bi-gear" }
      ]
    };
  },

  computed: {
    settings() {
      return store.settings;
    },
    overdue() {
      return getStats(store.tasks, clock.now).overdue;
    }
  },

  watch: {
    // Chọn trang xong thì đóng menu trên điện thoại
    $route() {
      this.open = false;
    }
  },

  methods: {
    toggleLang() {
      this.settings.lang = this.settings.lang === "vi" ? "en" : "vi";
    },
    toggleTheme() {
      this.settings.theme = this.settings.theme === "dark" ? "light" : "dark";
    }
  }
};
</script>


<style scoped>
.sidebar {
  position: sticky; /* sidebar đứng yên khi cuộn trang */
  top: 0;
  z-index: 1020;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  width: 250px;
  height: 100vh;
  padding: 24px 16px;
  border-right: 1px solid var(--border);
  background: var(--surface);
  backdrop-filter: blur(16px);
}
.sidebar-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

/* Logo chữ hồng viền đen, giãn chữ */
.logo {
  margin: 0 12px 24px;
  color: var(--primary);
  font-size: 22px;
  font-weight: 800;
  letter-spacing: 0.25em;
  text-transform: uppercase;
  text-decoration: none;
  -webkit-text-stroke: 1px var(--outline);
}
.menu-btn {
  display: none; /* chỉ hiện trên màn hình hẹp */
  font-size: 1.25rem;
}

.sidebar-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
}
.section-title {
  margin: 0 12px 4px;
  color: var(--muted);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.side-link {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 14px;
  border-radius: 12px;
  color: var(--bs-body-color);
  font-weight: 500;
  text-decoration: none;
}
.side-link:hover {
  background: var(--hover-bg);
}
/* Mục của trang đang mở: nền hồng + viền đen vẽ bên trong (không làm lệch chữ) */
.side-link.active {
  background: var(--primary);
  color: var(--on-primary);
  box-shadow: inset 0 0 0 1.5px var(--outline);
}

.tools {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: auto;
  padding-top: 16px;
}

/* Màn hình hẹp: sidebar thành thanh ngang trên cùng, bấm ☰ mới hiện menu */
@media (max-width: 991.98px) {
  .sidebar {
    width: 100%;
    height: auto;
    padding: 12px 16px;
    border-right: 0;
    border-bottom: 1px solid var(--border);
  }
  .logo {
    margin: 0 4px;
  }
  .menu-btn {
    display: inline-flex;
  }
  .sidebar-body {
    display: none;
    padding-top: 12px;
  }
  .sidebar.open .sidebar-body {
    display: flex;
  }
}
</style>
