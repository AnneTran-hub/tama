<!-- KHUNG HỘP THOẠI DÙNG CHUNG: dùng giao diện modal của Bootstrap, đóng/mở do Vue điều khiển (v-if ở component cha).
     Nội dung bên trong (ô nhập, nút bấm) do component cha truyền vào qua <slot />.
     <Teleport to="body">: đưa hộp thoại ra cuối thẻ <body> để không bị phần tử cha che mất -->
<template>
  <Teleport to="body">
    <div ref="modal" class="modal d-block" role="dialog" aria-modal="true" @mousedown.self="$emit('close')" @keydown.esc="$emit('close')">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h2 class="modal-title h5">{{ title }}</h2>
            <button type="button" class="btn-close" :aria-label="$t('action.close')" @click="$emit('close')"></button>
          </div>
          <slot />
        </div>
      </div>
    </div>
    <div class="modal-backdrop show"></div>
  </Teleport>
</template>

<script>
export default {
  name: "AppModal",
  props: {
    title: { type: String, required: true }
  },
  emits: ["close"], // bấm nút X, bấm ra ngoài hoặc phím Esc → báo cho cha đóng hộp thoại

  mounted() {
    document.body.classList.add("modal-open"); // khóa cuộn trang phía sau
    // Đặt con trỏ vào ô nhập đầu tiên (không có ô nhập thì vào nút đầu tiên ở cuối hộp thoại)
    this.$refs.modal.querySelector("input, select, textarea, .modal-footer button")?.focus();
  },

  unmounted() {
    document.body.classList.remove("modal-open");
  }
};
</script>
