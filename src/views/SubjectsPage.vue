<!-- TRANG MÔN HỌC (/subjects) — giống projectsView.js của todoMaster:
     thẻ môn học có thanh tiến độ; thêm, sửa, xóa (có hoàn tác) -->
<template>
  <PageHeader :label="$t('subjects.count', { n: cards.length, t: taskCount })" :title="$t('nav.subjects')">
    <button type="button" class="btn btn-primary" @click="editing = {}">
      <i class="bi bi-plus-lg"></i> {{ $t("subject.add") }}
    </button>
  </PageHeader>

  <!-- 1 thẻ/hàng trên điện thoại, 2 thẻ từ 768px, 3 thẻ từ 1200px -->
  <div v-if="cards.length" class="row g-3">
    <div v-for="{ subject, stats } in cards" :key="subject.id" class="col-12 col-md-6 col-xl-4">
      <article class="panel h-100 d-flex flex-column" :style="{ '--c': `var(--s${subject.color})` }">
        <div class="d-flex align-items-start gap-2 mb-3">
          <span class="swatch swatch-lg mt-1"></span>
          <div class="flex-grow-1 min-w-0">
            <h2 class="h5 mb-0 text-break">{{ subject.name }}</h2>
            <p class="small text-body-secondary mb-0">{{ subject.teacher || $t("subject.noTeacher") }}</p>
          </div>
          <button type="button" class="btn-soft" @click="editing = subject">{{ $t("action.edit") }}</button>
          <button type="button" class="btn-soft" @click="remove(subject, stats.total)">{{ $t("action.delete") }}</button>
        </div>

        <!-- Thanh tiến độ: phần tô màu = % bài đã hoàn thành -->
        <div class="d-flex justify-content-between small mb-2">
          <span class="label">{{ $t("subject.progress") }}</span>
          <strong>{{ stats.percent }}%</strong>
        </div>
        <div class="meter">
          <div class="meter-fill" :style="{ width: `${stats.percent}%` }"></div>
        </div>

        <p class="small text-body-secondary mt-2 mb-3 d-flex flex-wrap align-items-center gap-2">
          {{ $t("subject.summary", stats) }}
          <span v-if="stats.overdue" class="tag tag-overdue">
            <i class="bi bi-exclamation-triangle-fill"></i> {{ $t("stats.overdueN", { n: stats.overdue }) }}
          </span>
        </p>

        <router-link :to="`/tasks?subject=${subject.id}`" class="btn btn-sm btn-outline-primary mt-auto align-self-start">
          {{ $t("subject.viewTasks") }} →
        </router-link>
      </article>
    </div>
  </div>
  <p v-else class="panel text-center text-body-secondary py-5">{{ $t("subjects.empty") }}</p>

  <SubjectForm v-if="editing" :subject="editing" @close="editing = null" />
</template>

<script>
import PageHeader from "../components/PageHeader.vue";
import SubjectForm from "../components/SubjectForm.vue";
import { store, subjectTasks, deleteSubject, restoreSubject } from "../storage";
import { clock } from "../deadline";
import { askConfirm, showUndoToast } from "../ui";
import { t } from "../language";
import { getStats } from "../task";

export default {
  name: "SubjectsPage",
  components: { PageHeader, SubjectForm },

  data() {
    return {
      editing: null // môn đang mở hộp thoại: null = đóng, {} = thêm mới, object môn học = sửa
    };
  },

  computed: {
    // Mỗi môn kèm thống kê bài tập của môn đó
    cards() {
      return store.subjects.map((subject) => ({
        subject,
        stats: getStats(subjectTasks(subject.id), clock.now)
      }));
    },
    taskCount() {
      return store.tasks.length;
    }
  },

  methods: {
    // Môn còn bài tập thì hỏi lại trước (vì sẽ xóa luôn các bài đó); môn trống thì xóa ngay
    remove(subject, taskCount) {
      const doDelete = () => {
        const removed = deleteSubject(subject.id);
        showUndoToast(t("toast.subjectDeleted", { name: subject.name }), () => restoreSubject(removed));
      };
      if (taskCount) askConfirm(t("subject.confirmDelete", { name: subject.name, n: taskCount }), doDelete);
      else doDelete();
    }
  }
};
</script>
