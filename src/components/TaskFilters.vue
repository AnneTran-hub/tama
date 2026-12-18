<!-- THANH TÌM KIẾM + LỌC + SẮP XẾP (giống thanh toolbar trong tasksView.js của todoMaster).
     Nhận bộ lọc từ trang cha qua v-model; người dùng đổi ô nào → gửi bộ lọc mới lên cha (emit) -->
<template>
  <section class="filters">
    <!-- Hàng 1: ô tìm kiếm + tab trạng thái -->
    <div class="filters-row">
      <div class="search">
        <i class="bi bi-search search-icon"></i>
        <input type="search" class="form-control" :value="modelValue.q" :placeholder="$t('filter.searchPlaceholder')" :aria-label="$t('filter.search')" @input="update('q', $event.target.value)" />
      </div>

      <div class="tabs">
        <button
          v-for="s in statusTabs"
          :key="s"
          type="button"
          class="tab"
          :class="{ active: modelValue.status === s }"
          @click="update('status', s)"
        >
          {{ s ? $t(`status.${s}`) : $t("filter.all") }}
        </button>
      </div>
    </div>

    <!-- Hàng 2: lọc theo môn / độ ưu tiên / hạn nộp, rồi sắp xếp -->
    <div class="filters-row">
      <select class="form-select w-auto" :value="modelValue.subject" :aria-label="$t('task.subject')" @change="update('subject', $event.target.value)">
        <option value="">{{ $t("filter.allSubjects") }}</option>
        <option v-for="subject in subjects" :key="subject.id" :value="subject.id">{{ subject.name }}</option>
      </select>

      <select class="form-select w-auto" :value="modelValue.priority" :aria-label="$t('task.priority')" @change="update('priority', $event.target.value)">
        <option value="">{{ $t("filter.allPriorities") }}</option>
        <option v-for="p in priorities" :key="p" :value="p">{{ $t(`priority.${p}`) }}</option>
      </select>

      <select class="form-select w-auto" :value="modelValue.due" :aria-label="$t('task.deadline')" @change="update('due', $event.target.value)">
        <option value="">{{ $t("filter.anyDeadline") }}</option>
        <option v-for="d in dueOptions" :key="d" :value="d">{{ $t(`due.${d}`) }}</option>
      </select>

      <div class="d-flex align-items-center gap-1">
        <label for="filter-sort" class="label text-nowrap me-1">{{ $t("filter.sortBy") }}</label>
        <select id="filter-sort" class="form-select w-auto" :value="modelValue.sort" @change="update('sort', $event.target.value)">
          <option v-for="key in sortKeys" :key="key" :value="key">{{ $t(`sort.${key}`) }}</option>
        </select>
        <!-- Nút đổi chiều sắp xếp: tăng dần ↔ giảm dần -->
        <button type="button" class="btn-soft sort-dir" :title="$t(asc ? 'filter.asc' : 'filter.desc')" @click="update('dir', asc ? 'desc' : 'asc')">
          <i class="bi" :class="asc ? 'bi-sort-up' : 'bi-sort-down'"></i>
        </button>
      </div>

      <button v-if="hasFilter" type="button" class="btn btn-link btn-sm" @click="reset">{{ $t("filter.reset") }}</button>
    </div>
  </section>
</template>

<script>
import { STATUSES, PRIORITIES } from "../task";

export default {
  name: "TaskFilters",

  props: {
    modelValue: { type: Object, required: true }, // { q, subject, status, priority, due, sort, dir }
    subjects: { type: Array, required: true }
  },

  emits: ["update:modelValue"],

  data() {
    return {
      statusTabs: ["", ...STATUSES], // "" = Tất cả
      priorities: PRIORITIES,
      dueOptions: ["overdue", "today", "soon", "week"],
      sortKeys: ["deadline", "priority", "title", "subject", "status"]
    };
  },

  computed: {
    asc() {
      return this.modelValue.dir === "asc";
    },
    // Đang có ô lọc nào được chọn không? (để hiện nút "Xóa bộ lọc")
    hasFilter() {
      const { q, subject, status, priority, due } = this.modelValue;
      return Boolean(q || subject || status || priority || due);
    }
  },

  methods: {
    // Gửi lên cha 1 bộ lọc mới, chỉ khác ở ô vừa đổi
    update(key, value) {
      this.$emit("update:modelValue", { ...this.modelValue, [key]: value });
    },
    // Xóa các ô lọc, giữ nguyên cách sắp xếp
    reset() {
      this.$emit("update:modelValue", { ...this.modelValue, q: "", subject: "", status: "", priority: "", due: "" });
    }
  }
};
</script>

<style scoped>
.filters {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}
.filters-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

/* Ô tìm kiếm hình viên thuốc, icon kính lúp nằm bên trong */
.search {
  position: relative;
  flex: 1;
  min-width: 220px;
}
.search input {
  padding-left: 2.5rem;
  border-radius: 999px;
}
.search-icon {
  position: absolute;
  top: 50%;
  left: 1rem;
  transform: translateY(-50%);
  color: var(--muted);
}

/* Nút đổi chiều sắp xếp: cùng kiểu khung với ô chọn bên cạnh */
.sort-dir {
  align-self: stretch;
  padding: 0 0.85rem;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
}

/* Điện thoại: mỗi ô lọc chiếm trọn 1 hàng cho dễ bấm */
@media (max-width: 575.98px) {
  .filters-row > select,
  .filters-row > div {
    flex: 1 1 100%;
  }
  .filters-row select {
    width: 100% !important;
  }
}
</style>
