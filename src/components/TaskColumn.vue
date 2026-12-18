<!-- 1 CỘT TRÊN BẢNG KANBAN: chấm màu + tên trạng thái + số bài, bên dưới là các thẻ bài tập -->
<template>
  <section class="panel column">
    <header class="column-header">
      <span class="dot" :class="`dot-${status}`"></span>
      <h2 class="panel-title mb-0">{{ $t(`status.${status}`) }}</h2>
      <span class="count">{{ tasks.length }}</span>
    </header>

    <TaskItem v-for="task in tasks" :key="task.id" :task="task" />
    <p v-if="!tasks.length" class="empty">{{ $t("tasks.columnEmpty") }}</p>
  </section>
</template>

<script>
import TaskItem from "./TaskItem.vue";

export default {
  name: "TaskColumn",
  components: { TaskItem },

  props: {
    status: { type: String, required: true }, // todo | doing | done
    tasks: { type: Array, required: true }
  }
};
</script>

<style scoped>
.column {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px;
}
.empty {
  margin: 0;
  padding: 24px 0;
  color: var(--muted);
  font-size: 14px;
  text-align: center;
}
</style>
