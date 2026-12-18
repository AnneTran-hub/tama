<!-- THẺ 1 BÀI TẬP: màu nền theo độ ưu tiên, đổi nhanh trạng thái, sửa, xóa (có hoàn tác) -->
<template>
  <article class="task-card" :class="[`priority-${task.priority}`, { 'is-done': task.status === 'done' }]">
    <div class="tags">
      <span class="tag" :title="$t(`priority.${task.priority}`)">#{{ $t(`prioShort.${task.priority}`) }}</span>
      <DeadlineBadge :task="task" />
    </div>

    <h2 class="task-title">{{ task.title }}</h2>
    <p class="subject">
      <span class="swatch" :style="{ '--c': `var(--s${subject.color})` }"></span> {{ subject.name }}
    </p>
    <p v-if="task.description && !compact" class="note">{{ task.description }}</p>

    <footer>
      <p class="due">{{ $t("task.deadline") }}: {{ deadlineText }}</p>
      <div class="actions">
        <select class="status-select" :value="task.status" :aria-label="$t('task.status')" @change="changeStatus($event.target.value)">
          <option v-for="s in statuses" :key="s" :value="s">{{ $t(`status.${s}`) }}</option>
        </select>
        <button type="button" class="btn-soft" @click="openTaskDialog(task)">{{ $t("action.edit") }}</button>
        <button type="button" class="btn-soft" @click="remove">{{ $t("action.delete") }}</button>
      </div>
    </footer>
  </article>
</template>

<script>
import DeadlineBadge from "./DeadlineBadge.vue";
import { findSubject, saveTask, deleteTask, restoreTask } from "../storage";
import { openTaskDialog, showToast, showUndoToast } from "../ui";
import { t, formatDateTime } from "../language";
import { STATUSES } from "../task";

export default {
  name: "TaskItem",
  components: { DeadlineBadge },

  props: {
    task: { type: Object, required: true },
    compact: { type: Boolean, default: false } // true = ẩn mô tả (dùng ở trang Lịch)
  },

  data() {
    return { statuses: STATUSES };
  },

  computed: {
    subject() {
      return findSubject(this.task.subjectId);
    },
    deadlineText() {
      return formatDateTime(this.task.deadline);
    }
  },

  methods: {
    openTaskDialog,

    changeStatus(status) {
      saveTask({ id: this.task.id, status }); // thẻ tự chuyển sang cột Kanban mới vì dữ liệu đã đổi
      if (status === "done") showToast(t("toast.taskDone", { title: this.task.title }));
    },

    // Xóa ngay, không hỏi lại: toast có nút Hoàn tác nếu lỡ tay (giống todoMaster)
    remove() {
      const task = deleteTask(this.task.id);
      showUndoToast(t("toast.taskDeleted", { title: task.title }), () => restoreTask(task));
    }
  }
};
</script>

<style scoped>
/* Mỗi độ ưu tiên gán màu cho 2 biến --card-bg (nền) và --card-fg (chữ); màu khai báo trong style.css */
.priority-high { --card-bg: var(--high-bg); --card-fg: var(--high-fg); }
.priority-medium { --card-bg: var(--medium-bg); --card-fg: var(--medium-fg); }
.priority-low { --card-bg: var(--low-bg); --card-fg: var(--low-fg); }

.task-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--card-bg);
  transition: transform 0.2s, box-shadow 0.2s;
}
.task-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow);
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.task-title {
  margin: 0;
  color: var(--card-fg);
  font-size: 16px;
  font-weight: 600;
  overflow-wrap: anywhere;
}
/* Bài đã xong: gạch ngang tên */
.is-done .task-title {
  color: var(--muted);
  text-decoration: line-through;
}

.subject {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  font-size: 13px;
  font-weight: 500;
}
.note {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
}
.due {
  margin: 0 0 8px;
  font-size: 13px;
  font-weight: 500;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
/* Ô đổi trạng thái: nền mờ, không viền */
.status-select {
  padding: 4px 8px;
  border: 0;
  border-radius: 8px;
  background: var(--tag-bg);
  color: var(--bs-body-color);
  font-size: 13px;
}
.status-select:focus-visible {
  outline: 2px solid var(--outline);
}
</style>
