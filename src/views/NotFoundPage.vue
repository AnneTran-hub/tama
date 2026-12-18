<!-- TRANG 404: mọi đường dẫn không khớp trang nào -->
<template>
  <section class="panel narrow text-center py-5">
    <p class="big-404">404</p>
    <h1 class="h3">{{ $t("notFound.title") }}</h1>
    <p class="text-body-secondary">{{ $t("notFound.text") }}</p>
    <router-link to="/" class="btn btn-primary">{{ $t("notFound.back") }}</router-link>
  </section>
</template>

<script>
export default {
  name: "NotFoundPage"
};
</script>

<style scoped>
/* Khung hẹp ở giữa trang */
.narrow {
  max-width: 640px;
  margin: 0 auto;
}
/* Số 404 chữ hồng viền đen, giống logo */
.big-404 {
  margin: 0;
  color: var(--primary);
  font-size: 6rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  -webkit-text-stroke: 2px var(--outline);
}
</style>
