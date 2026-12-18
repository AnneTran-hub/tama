<!-- TRANG BÀI TẬP (/tasks) — giống tasksView.js của todoMaster:
     tìm kiếm, lọc, sắp xếp; xem dạng Bảng Kanban hoặc Danh sách -->
<template>
  <PageHeader :label="$t('tasks.count', { n: list.length, total })" :title="$t('nav.tasks')">
    <div class="d-flex flex-wrap align-items-center gap-3">
      <!-- Chọn kiểu xem: Bảng Kanban hoặc Danh sách -->
      <div class="tabs">
        <button type="button" class="tab" :class="{ active: view === 'board' }" @click="view = 'board'">
          <i class="bi bi-kanban"></i> {{ $t("view.board") }}
        </button>
        <button type="button" class="tab" :class="{ active: view === 'list' }" @click="view = 'list'">
          <i class="bi bi-view-stacked"></i> {{ $t("view.list") }}
        </button>
      </div>
      <button type="button" class="btn btn-primary" @click="openTaskDialog(null, { subjectId: filters.subject })">
        <i class="bi bi-plus-lg"></i> {{ $t("task.add") }}
      </button>
    </div>
  </PageHeader>

  <TaskFilters v-model="filters" :subjects="subjects" />

  <!-- Không có bài nào để hiện → báo rõ lý do (chưa có bài, hay do bộ lọc không khớp) -->
  <p v-if="!list.length" class="panel text-center text-body-secondary py-5">
    {{ $t(total ? "tasks.noMatch" : "tasks.empty") }}
  </p>

  <!-- Bảng Kanban: mỗi trạng thái 1 cột -->
  <div v-else-if="view === 'board'" class="board">
    <TaskColumn v-for="column in columns" :key="column.status" :status="column.status" :tasks="column.tasks" />
  </div>

  <!-- Danh sách: các thẻ xếp dọc -->
  <div v-else class="vstack gap-3">
    <TaskItem v-for="task in list" :key="task.id" :task="task" />
  </div>
</template>

<script>
import PageHeader from "../components/PageHeader.vue";
import TaskFilters from "../components/TaskFilters.vue";
import TaskColumn from "../components/TaskColumn.vue";
import TaskItem from "../components/TaskItem.vue";
import { store, findSubject } from "../storage";
import { clock } from "../deadline";
import { openTaskDialog } from "../ui";
import { filterTasks, sortTasks, STATUSES } from "../task";

export default {
  name: "TasksPage",
  components: { PageHeader, TaskFilters, TaskColumn, TaskItem },

  data() {
    // Mở trang từ link có sẵn bộ lọc (vd ô "Quá hạn" ở trang Tổng quan → /tasks?due=overdue)
    // thì lấy giá trị đó làm bộ lọc ban đầu
    const query = this.$route.query;
    return {
      view: "board", // board = Bảng Kanban, list = Danh sách
      filters: {
        q: "",
        subject: query.subject ?? "",
        status: query.status ?? "",
        priority: "",
        due: query.due ?? "",
        sort: "deadline",
        dir: "asc"
      }
    };
  },

  computed: {
    subjects() {
      return store.subjects;
    },
    total() {
      return store.tasks.length;
    },
    // Danh sách hiển thị = lọc rồi sắp xếp.
    // computed: Vue tự tính lại khi dữ liệu hoặc bộ lọc đổi (không cần gọi render() như todoMaster)
    list() {
      const filtered = filterTasks(store.tasks, this.filters, clock.now);
      const subjectName = (id) => findSubject(id).name;
      return sortTasks(filtered, this.filters.sort, this.filters.dir, subjectName);
    },
    // Chia danh sách thành 3 cột theo trạng thái. Đang lọc 1 trạng thái thì chỉ hiện cột đó
    columns() {
      return STATUSES
        .filter((status) => !this.filters.status || this.filters.status === status)
        .map((status) => ({ status, tasks: this.list.filter((task) => task.status === status) }));
    }
  },

  methods: {
    openTaskDialog
  }
};
</script>

<style scoped>
/* Lưới các cột Kanban: tự xuống hàng khi màn hình hẹp */
.board {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(270px, 1fr));
  gap: 20px;
  align-items: start;
}
</style>
