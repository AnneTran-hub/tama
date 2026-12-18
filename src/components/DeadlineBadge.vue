<!-- NHÃN HẠN NỘP: đếm ngược từng giây, đổi màu khi sắp đến hạn / quá hạn (màu nằm trong style.css: .tag-soon, .tag-overdue...) -->
<template>
  <span class="tag" :class="`tag-${state}`">
    <i class="bi" :class="icons[state]"></i> {{ text }}
  </span>
</template>

<script>
import { clock, deadlineState } from "../deadline";
import { t, countdownText } from "../language";

export default {
  name: "DeadlineBadge",
  props: {
    task: { type: Object, required: true }
  },

  data() {
    return {
      icons: {
        done: "bi-check-circle-fill",
        overdue: "bi-exclamation-triangle-fill",
        soon: "bi-alarm",
        normal: "bi-hourglass-split"
      }
    };
  },

  computed: {
    // clock.now đổi mỗi giây → 2 giá trị dưới tự tính lại → chữ đếm ngược tự chạy
    state() {
      return deadlineState(this.task, clock.now);
    },
    text() {
      return this.state === "done" ? t("status.done") : countdownText(this.task.deadline, clock.now);
    }
  }
};
</script>
