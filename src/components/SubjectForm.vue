<!-- HỘP THOẠI THÊM/SỬA MÔN HỌC (giống projectModal.js của todoMaster): tên (bắt buộc, không trùng), giảng viên, màu -->
<template>
  <AppModal :title="$t(subject.id ? 'subject.edit' : 'subject.add')" @close="$emit('close')">
    <form novalidate @submit.prevent="submit">
      <div class="modal-body">
        <div class="mb-3">
          <label for="subject-name" class="form-label">{{ $t("subject.name") }} *</label>
          <input id="subject-name" v-model="form.name" class="form-control" :class="{ 'is-invalid': showError }" @blur="touched = true" />
          <div class="invalid-feedback">{{ errors.name && $t(errors.name) }}</div>
        </div>

        <div class="mb-3">
          <label for="subject-teacher" class="form-label">{{ $t("subject.teacher") }}</label>
          <input id="subject-teacher" v-model="form.teacher" class="form-control" />
        </div>

        <!-- Chọn màu: 8 nút radio ẩn, hiện ra dạng chấm tròn -->
        <fieldset>
          <legend class="form-label">{{ $t("subject.color") }}</legend>
          <div class="d-flex flex-wrap gap-2">
            <template v-for="color in colors" :key="color">
              <input :id="`color-${color}`" v-model="form.color" type="radio" class="btn-check" name="color" :value="color" />
              <label :for="`color-${color}`" class="color-option" :style="{ '--c': `var(--s${color})` }" :title="$t(`color.${color}`)"></label>
            </template>
          </div>
        </fieldset>
      </div>

      <div class="modal-footer">
        <button type="button" class="btn btn-outline-secondary" @click="$emit('close')">{{ $t("action.cancel") }}</button>
        <button type="submit" class="btn btn-primary">{{ $t("action.save") }}</button>
      </div>
    </form>
  </AppModal>
</template>

<script>
import AppModal from "./AppModal.vue";
import { store, saveSubject } from "../storage";
import { showToast } from "../ui";
import { t } from "../language";
import { validateSubject, COLORS } from "../subject";

export default {
  name: "SubjectForm",
  components: { AppModal },

  props: {
    subject: { type: Object, required: true } // môn đang sửa, hoặc {} khi thêm mới
  },

  emits: ["close"],

  data() {
    return {
      // Môn mới: tự chọn màu kế tiếp để các môn khác màu nhau
      form: { name: "", teacher: "", color: (store.subjects.length % COLORS.length) + 1, ...this.subject },
      touched: false,
      submitted: false,
      colors: COLORS
    };
  },

  computed: {
    errors() {
      return validateSubject(this.form, store.subjects);
    },
    showError() {
      return (this.touched || this.submitted) && Boolean(this.errors.name);
    }
  },

  methods: {
    submit() {
      this.submitted = true;
      if (this.errors.name) return;

      const name = this.form.name.trim();
      saveSubject({ ...this.form, name, teacher: this.form.teacher.trim() });
      showToast(t(this.subject.id ? "toast.subjectSaved" : "toast.subjectAdded", { name }));
      this.$emit("close");
    }
  }
};
</script>
