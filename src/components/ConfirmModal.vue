<!-- HỘP XÁC NHẬN (giống confirmModal.js của todoMaster): dùng chung cho xóa môn, nhập JSON, dữ liệu mẫu, xóa toàn bộ.
     Mở bằng askConfirm(message, onConfirm) trong ui.js -->
<template>
  <AppModal :title="$t('confirm.title')" @close="closeConfirm">
    <div class="modal-body">
      <p class="mb-0">{{ confirmDialog.message }}</p>
    </div>
    <div class="modal-footer">
      <button type="button" class="btn btn-outline-secondary" @click="closeConfirm">{{ $t("action.cancel") }}</button>
      <button type="button" class="btn btn-primary" @click="confirm">{{ $t("action.confirm") }}</button>
    </div>
  </AppModal>
</template>

<script>
import AppModal from "./AppModal.vue";
import { confirmDialog, closeConfirm } from "../ui";

export default {
  name: "ConfirmModal",
  components: { AppModal },

  data() {
    return { confirmDialog };
  },

  methods: {
    closeConfirm,
    confirm() {
      closeConfirm();
      confirmDialog.onConfirm(); // chạy việc cần làm sau khi người dùng đồng ý
    }
  }
};
</script>
