<!-- HỘP THOẠI THÊM/SỬA BÀI TẬP + kiểm tra hợp lệ (giống taskModal.js của todoMaster).
     Mở bằng openTaskDialog() trong ui.js -->
<template>
  <AppModal :title="$t(isEdit ? 'task.edit' : 'task.add')" @close="closeTaskDialog">
    <!-- novalidate: tắt thông báo lỗi mặc định của trình duyệt, dùng thông báo lỗi riêng dưới từng ô -->
    <form novalidate @submit.prevent="submit">
      <div class="modal-body">
        <div class="mb-3">
          <label for="task-title" class="form-label">{{ $t("task.title") }} *</label>
          <input id="task-title" v-model="form.title" class="form-control" :class="{ 'is-invalid': showError('title') }" @blur="touched.title = true" />
          <div class="invalid-feedback">{{ errorText("title") }}</div>
        </div>

        <div class="row g-3 mb-3">
          <div class="col-sm-6">
            <label for="task-subject" class="form-label">{{ $t("task.subject") }} *</label>
            <select id="task-subject" v-model="form.subjectId" class="form-select" :class="{ 'is-invalid': showError('subjectId') }" @blur="touched.subjectId = true">
              <option value="" disabled>{{ $t("task.chooseSubject") }}</option>
              <option v-for="subject in subjects" :key="subject.id" :value="subject.id">{{ subject.name }}</option>
            </select>
            <div class="invalid-feedback">{{ errorText("subjectId") }}</div>
          </div>

          <div class="col-sm-6">
            <label for="task-deadline" class="form-label">{{ $t("task.deadline") }} *</label>
            <input id="task-deadline" v-model="form.deadline" type="datetime-local" class="form-control" :class="{ 'is-invalid': showError('deadline') }" @blur="touched.deadline = true" />
            <div class="invalid-feedback">{{ errorText("deadline") }}</div>
          </div>

          <div class="col-sm-6">
            <label for="task-priority" class="form-label">{{ $t("task.priority") }}</label>
            <select id="task-priority" v-model="form.priority" class="form-select">
              <option v-for="p in priorities" :key="p" :value="p">{{ $t(`priority.${p}`) }}</option>
            </select>
          </div>

          <div class="col-sm-6">
            <label for="task-status" class="form-label">{{ $t("task.status") }}</label>
            <select id="task-status" v-model="form.status" class="form-select">
              <option v-for="s in statuses" :key="s" :value="s">{{ $t(`status.${s}`) }}</option>
            </select>
          </div>
        </div>

        <label for="task-desc" class="form-label">{{ $t("task.description") }}</label>
        <textarea id="task-desc" v-model="form.description" class="form-control" rows="3" :placeholder="$t('task.descPlaceholder')"></textarea>

        <!-- Chưa có môn học nào thì không thêm bài tập được → hướng dẫn tạo môn trước -->
        <p v-if="!subjects.length" class="alert alert-warning mt-3 mb-0">
          {{ $t("task.noSubject") }}
          <router-link to="/subjects" @click="closeTaskDialog">{{ $t("task.createSubject") }}</router-link>
        </p>
      </div>

      <div class="modal-footer">
        <button type="button" class="btn btn-outline-secondary" @click="closeTaskDialog">{{ $t("action.cancel") }}</button>
        <button type="submit" class="btn btn-primary">{{ $t("action.save") }}</button>
      </div>
    </form>
  </AppModal>
</template>

<script>
import AppModal from "./AppModal.vue";
import { store, saveTask } from "../storage";
import { taskDialog, closeTaskDialog, showToast } from "../ui";
import { t } from "../language";
import { validateTask, PRIORITIES, STATUSES } from "../task";
import { toInputValue } from "../deadline";

// Hạn mặc định khi thêm mới: 23:59 ngày mai
function tomorrowEvening() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(23, 59, 0, 0);
  return toInputValue(date);
}

export default {
  name: "TaskForm",
  components: { AppModal },

  data() {
    const task = taskDialog.task;
    return {
      // Sao chép dữ liệu ra form → sửa trong form chưa ảnh hưởng dữ liệu thật cho tới khi bấm Lưu
      form: task
        ? { ...task }
        : { title: "", subjectId: "", description: "", priority: "medium", status: "todo", deadline: tomorrowEvening(), ...taskDialog.preset },
      touched: {},      // các ô người dùng đã rời khỏi → mới bắt đầu báo lỗi ô đó
      submitted: false, // đã bấm Lưu → báo lỗi tất cả các ô
      priorities: PRIORITIES,
      statuses: STATUSES
    };
  },

  computed: {
    isEdit() {
      return Boolean(taskDialog.task);
    },
    subjects() {
      return store.subjects;
    },
    // Lỗi của từng ô, vd { title: "error.titleLength" }. Hợp lệ hết thì là {}
    errors() {
      return validateTask(this.form, !this.isEdit);
    }
  },

  methods: {
    closeTaskDialog,

    // Chỉ báo lỗi 1 ô khi người dùng đã rời ô đó hoặc đã bấm Lưu (không báo đỏ ngay lúc vừa mở form)
    showError(field) {
      return Boolean((this.submitted || this.touched[field]) && this.errors[field]);
    },

    errorText(field) {
      return this.errors[field] ? t(this.errors[field]) : "";
    },

    submit() {
      this.submitted = true;
      if (Object.keys(this.errors).length) return; // còn lỗi → không lưu

      const title = this.form.title.trim();
      saveTask({ ...this.form, title, description: this.form.description.trim() });
      showToast(t(this.isEdit ? "toast.taskSaved" : "toast.taskAdded", { title }));
      closeTaskDialog();
    }
  }
};
</script>
