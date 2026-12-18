<!-- TRANG LỊCH (/calendar) — giống calendarView.js của todoMaster: xem bài tập theo tháng (lưới lịch) và theo ngày (khung bên phải) -->
<template>
  <PageHeader :label="$t('calendar.subtitle')" :title="$t('nav.calendar')">
    <div class="d-flex gap-2">
      <button type="button" class="btn btn-outline-secondary" :aria-label="$t('calendar.prev')" :title="$t('calendar.prev')" @click="moveMonth(-1)">
        <i class="bi bi-chevron-left"></i>
      </button>
      <button type="button" class="btn btn-outline-secondary" @click="goToday">{{ $t("calendar.today") }}</button>
      <button type="button" class="btn btn-outline-secondary" :aria-label="$t('calendar.next')" :title="$t('calendar.next')" @click="moveMonth(1)">
        <i class="bi bi-chevron-right"></i>
      </button>
    </div>
  </PageHeader>

  <div class="row g-3">
    <!-- XEM THEO THÁNG -->
    <div class="col-lg-8">
      <section class="panel p-0 overflow-hidden">
        <h2 class="panel-title px-4 pt-4 mb-2">{{ monthTitle }}</h2>
        <div class="cal-grid">
          <div v-for="name in weekdays" :key="name" class="cal-weekday">{{ name }}</div>
          <button
            v-for="day in days"
            :key="day.key"
            type="button"
            class="cal-day"
            :class="{ 'is-out': !day.inMonth, 'is-today': day.key === todayKey, 'is-selected': day.key === selected }"
            :aria-pressed="day.key === selected"
            @click="selected = day.key"
          >
            <!-- Trình đọc màn hình đọc ngày đầy đủ + tên các bài tập; số ngày chỉ để nhìn -->
            <span class="visually-hidden">{{ longDate(day.date) }}</span>
            <span class="cal-num" aria-hidden="true">{{ day.date.getDate() }}</span>
            <!-- Tối đa 3 bài/ô, còn lại hiện "+n". Trên điện thoại chỉ còn chấm màu (xem style.css) -->
            <span
              v-for="task in day.tasks.slice(0, 3)"
              :key="task.id"
              class="cal-chip"
              :class="{ 'is-done': task.status === 'done' }"
              :style="{ '--c': `var(--s${findSubject(task.subjectId).color})` }"
            >{{ task.title }}</span>
            <span v-if="day.tasks.length > 3" class="cal-more">+{{ day.tasks.length - 3 }}</span>
          </button>
        </div>
      </section>
    </div>

    <!-- XEM THEO NGÀY: danh sách bài tập có hạn vào ngày đang chọn -->
    <div class="col-lg-4">
      <section class="panel vstack gap-3">
        <div class="column-header">
          <button type="button" class="btn-soft" :aria-label="$t('calendar.prevDay')" :title="$t('calendar.prevDay')" @click="moveDay(-1)"><i class="bi bi-chevron-left"></i></button>
          <h2 class="panel-title mb-0 flex-grow-1 text-center">{{ capitalize(longDate(selectedDate)) }}</h2>
          <button type="button" class="btn-soft" :aria-label="$t('calendar.nextDay')" :title="$t('calendar.nextDay')" @click="moveDay(1)"><i class="bi bi-chevron-right"></i></button>
        </div>
        <TaskItem v-for="task in selectedTasks" :key="task.id" :task="task" compact />
        <p v-if="!selectedTasks.length" class="text-body-secondary mb-0">{{ $t("calendar.noTasks") }}</p>
        <button type="button" class="btn btn-outline-primary btn-sm align-self-start" @click="addOnSelected">
          <i class="bi bi-plus-lg"></i> {{ $t("calendar.add") }}
        </button>
      </section>
    </div>
  </div>
</template>

<script>
import PageHeader from "../components/PageHeader.vue";
import TaskItem from "../components/TaskItem.vue";
import { store, findSubject } from "../storage";
import { clock, monthGrid, toDateKey } from "../deadline";
import { openTaskDialog } from "../ui";
import { locale, capitalize } from "../language";
import { sortTasks } from "../task";

export default {
  name: "CalendarPage",
  components: { PageHeader, TaskItem },

  data() {
    const today = new Date();
    return {
      year: today.getFullYear(),
      month: today.getMonth(), // 0 = tháng 1
      selected: toDateKey(today) // ngày đang chọn, dạng "yyyy-mm-dd"
    };
  },

  computed: {
    todayKey() {
      return toDateKey(new Date(clock.now));
    },

    // Gom bài tập theo ngày hạn nộp: { "2026-12-07": [bài 1, bài 2], ... }
    tasksByDay() {
      const groups = {};
      for (const task of sortTasks(store.tasks)) {
        const key = task.deadline.slice(0, 10);
        (groups[key] ??= []).push(task);
      }
      return groups;
    },

    days() {
      return monthGrid(this.year, this.month).map((date) => {
        const key = toDateKey(date);
        return { key, date, inMonth: date.getMonth() === this.month, tasks: this.tasksByDay[key] ?? [] };
      });
    },

    monthTitle() {
      const text = new Date(this.year, this.month, 1).toLocaleDateString(locale(), { month: "long", year: "numeric" });
      return capitalize(text);
    },

    // Tên thứ viết tắt, bắt đầu từ thứ Hai (ngày 05/01/2026 là thứ Hai)
    weekdays() {
      return Array.from({ length: 7 }, (_, i) =>
        new Date(2026, 0, 5 + i).toLocaleDateString(locale(), { weekday: "short" })
      );
    },

    selectedDate() {
      const [y, m, d] = this.selected.split("-").map(Number);
      return new Date(y, m - 1, d);
    },

    selectedTasks() {
      return this.tasksByDay[this.selected] ?? [];
    }
  },

  methods: {
    capitalize,
    findSubject,

    longDate(date) {
      return date.toLocaleDateString(locale(), { weekday: "long", day: "numeric", month: "numeric", year: "numeric" });
    },

    moveMonth(step) {
      const date = new Date(this.year, this.month + step, 1); // Date tự xử lý qua năm mới
      this.year = date.getFullYear();
      this.month = date.getMonth();
    },

    // Chọn ngày trước/sau; sang tháng khác thì lưới tháng chuyển theo
    moveDay(step) {
      const date = new Date(this.selectedDate);
      date.setDate(date.getDate() + step);
      this.selected = toDateKey(date);
      this.year = date.getFullYear();
      this.month = date.getMonth();
    },

    goToday() {
      const today = new Date();
      this.year = today.getFullYear();
      this.month = today.getMonth();
      this.selected = toDateKey(today);
    },

    // Thêm bài tập với hạn nộp điền sẵn 23:59 của ngày đang chọn
    addOnSelected() {
      openTaskDialog(null, { deadline: `${this.selected}T23:59` });
    }
  }
};
</script>
