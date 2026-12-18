<!-- KHUNG ĐẦU TRANG DÙNG CHUNG: nhãn nhỏ + tiêu đề lớn bên trái, nút/thống kê bên phải (truyền vào qua slot) -->
<template>
  <section class="panel page-header">
    <div>
      <p class="label mb-0">{{ label }}</p>
      <h1>{{ title }}</h1>
    </div>
    <slot />
  </section>
</template>

<script>
export default {
  name: "PageHeader",
  props: {
    label: { type: String, default: "" },
    title: { type: String, required: true }
  }
};
</script>

<style scoped>
.page-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px 32px;
  margin-bottom: 20px;
}
h1 {
  margin: 6px 0 0;
  font-size: 30px;
  letter-spacing: 0.02em;
}
@media (max-width: 575.98px) {
  h1 {
    font-size: 24px;
  }
}
</style>
