<!-- KHU VỰC HIỆN TOAST ở góc dưới bên phải. Thêm toast bằng showToast() trong ui.js -->
<template>
  <div class="toast-container position-fixed bottom-0 end-0 p-3" aria-live="polite">
    <div v-for="toast in toasts" :key="toast.id" class="toast show" :class="`toast-${toast.type}`" role="status">
      <div class="d-flex align-items-center gap-2 px-3 py-2">
        <i class="bi toast-icon" :class="icons[toast.type]"></i>
        <span class="flex-grow-1">{{ toast.text }}</span>
        <button v-if="toast.action" type="button" class="btn btn-sm btn-primary" @click="runAction(toast)">
          {{ $t(toast.action.label) }}
        </button>
        <button type="button" class="btn-close" :aria-label="$t('action.close')" @click="closeToast(toast.id)"></button>
      </div>
    </div>
  </div>
</template>

<script>
import { toasts, closeToast } from "../ui";

export default {
  name: "ToastHost",

  data() {
    return {
      toasts,
      // Icon theo loại thông báo
      icons: {
        success: "bi-check-circle-fill",
        danger: "bi-exclamation-triangle-fill",
        warning: "bi-alarm",
        dark: "bi-info-circle-fill"
      }
    };
  },

  methods: {
    closeToast,
    runAction(toast) {
      closeToast(toast.id);
      toast.action.run();
    }
  }
};
</script>

<style scoped>
.toast {
  border-left-width: 6px;
  border-left-color: var(--toast-color);
}
/* Nút trong toast (vd "Hoàn tác") không bị xuống dòng */
.toast .btn {
  white-space: nowrap;
}
.toast-icon {
  color: var(--toast-color);
  font-size: 1.1rem;
}
/* Màu theo loại thông báo */
.toast-success { --toast-color: var(--done); }
.toast-danger { --toast-color: var(--danger); }
.toast-warning { --toast-color: var(--doing); }
.toast-dark { --toast-color: var(--accent-text); }
</style>
