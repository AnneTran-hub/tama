<!-- TRANG TỔNG QUAN (/) — giống dashboardView.js của todoMaster:
     vòng tiến độ, 4 ô thống kê, phân bố trạng thái, tiến độ theo môn, các bài cần làm sớm -->
<template>
  <PageHeader :label="$t('dash.today', { date: todayText })" :title="$t('nav.dashboard')">
    <div class="stats">
      <!-- Vòng tiến độ: truyền % vào biến CSS --percent, CSS tự vẽ vòng tròn -->
      <div class="ring" :style="{ '--percent': stats.percent }">
        <div class="ring-text">
          <b>{{ stats.percent }}%</b>
          <span>{{ $t("dash.ringDone") }}</span>
        </div>
      </div>
      <div>
        <p class="label mb-1">{{ $t("dash.progress") }}</p>
        <p class="mb-1">{{ $t("stats.total") }}: <b>{{ stats.total }}</b></p>
        <p class="mb-0">{{ $t("stats.done") }}: <b>{{ stats.done }}</b></p>
      </div>
    </div>
    <button type="button" class="btn btn-primary" @click="openTaskDialog()">
      <i class="bi bi-plus-lg"></i> {{ $t("task.add") }}
    </button>
  </PageHeader>

  <!-- 4 ô thống kê: 2 ô/hàng trên điện thoại, 4 ô/hàng từ 992px. Bấm vào ô → danh sách bài tập đã lọc sẵn -->
  <div class="row g-3 mb-3">
    <div v-for="tile in tiles" :key="tile.label" class="col-6 col-lg-3">
      <router-link :to="tile.to" class="panel stat-tile h-100">
        <p class="label d-flex align-items-center gap-2 mb-2">
          <i class="bi" :class="tile.icon" :style="{ color: tile.color }"></i> {{ $t(tile.label) }}
        </p>
        <p class="stat-value mb-1">{{ tile.value }}</p>
        <p class="small text-body-secondary mb-0">{{ tile.note }}</p>
      </router-link>
    </div>
  </div>

  <div class="row g-3">
    <div class="col-lg-7 vstack gap-3">
      <!-- Phân bố trạng thái: thanh chia 3 đoạn chưa làm / đang làm / hoàn thành -->
      <section class="panel flex-grow-0">
        <h2 class="panel-title">{{ $t("dash.byStatus") }}</h2>
        <div v-if="stats.total" class="seg-bar">
          <div
            v-for="part in parts"
            v-show="part.value"
            :key="part.key"
            class="seg"
            :class="`seg-${part.key}`"
            :style="{ flexGrow: part.value }"
            :title="`${$t(`status.${part.key}`)}: ${part.value} (${part.share}%)`"
          >
            <!-- Đoạn quá hẹp thì không in số (số vẫn có ở chú thích bên dưới) -->
            <span v-if="part.share >= 12">{{ part.share }}%</span>
          </div>
        </div>
        <ul class="list-inline small text-body-secondary mt-3 mb-0">
          <li v-for="part in parts" :key="part.key" class="list-inline-item me-3">
            <span class="legend-key" :class="`seg-${part.key}`"></span> {{ $t(`status.${part.key}`) }} · {{ part.value }}
          </li>
        </ul>
      </section>

      <!-- Tiến độ theo môn: mỗi môn 1 hàng gồm tên, thanh tiến độ, số bài xong/tổng -->
      <section class="panel">
        <h2 class="panel-title">{{ $t("dash.bySubject") }}</h2>
        <div v-for="row in subjectRows" :key="row.id" class="meter-row mb-3">
          <router-link :to="`/tasks?subject=${row.id}`" class="meter-name text-truncate">
            <span class="swatch" :style="{ '--c': `var(--s${row.color})` }"></span> {{ row.name }}
          </router-link>
          <div class="meter">
            <div class="meter-fill" :style="{ width: `${row.percent}%` }"></div>
          </div>
          <span class="meter-figure small text-body-secondary">{{ row.done }}/{{ row.total }}</span>
        </div>
        <p v-if="!subjectRows.length" class="text-body-secondary mb-0">
          <router-link to="/subjects">{{ $t("dash.noSubjects") }}</router-link>
        </p>
      </section>
    </div>

    <!-- Các bài chưa xong có hạn gần nhất (bài quá hạn đứng đầu) -->
    <div class="col-lg-5">
      <section class="panel h-100 d-flex flex-column">
        <header class="column-header">
          <span class="dot dot-doing"></span>
          <h2 class="panel-title mb-0">{{ $t("dash.upcoming") }}</h2>
          <span class="count">{{ upcoming.length }}</span>
        </header>
        <ul class="list-unstyled mb-3">
          <li v-for="task in upcoming" :key="task.id" class="upcoming-item">
            <span class="swatch" :style="{ '--c': `var(--s${findSubject(task.subjectId).color})` }"></span>
            <div class="flex-grow-1 min-w-0">
              <div class="fw-semibold text-truncate">{{ task.title }}</div>
              <small class="text-body-secondary">{{ findSubject(task.subjectId).name }}</small>
            </div>
            <DeadlineBadge :task="task" />
          </li>
          <li v-if="!upcoming.length" class="text-body-secondary py-3">{{ $t("dash.nothingDue") }}</li>
        </ul>
        <router-link to="/tasks" class="btn btn-outline-secondary btn-sm align-self-start mt-auto">{{ $t("dash.viewAll") }} →</router-link>
      </section>
    </div>
  </div>
</template>

<script>
import PageHeader from "../components/PageHeader.vue";
import DeadlineBadge from "../components/DeadlineBadge.vue";
import { store, findSubject, subjectTasks } from "../storage";
import { clock } from "../deadline";
import { openTaskDialog } from "../ui";
import { t, locale, capitalize } from "../language";
import { getStats, sortTasks, STATUSES } from "../task";

export default {
  name: "DashboardPage",
  components: { PageHeader, DeadlineBadge },

  computed: {
    stats() {
      return getStats(store.tasks, clock.now);
    },

    // vd "Thứ Sáu, 11/12/2026"
    todayText() {
      const text = new Date(clock.now).toLocaleDateString(locale(), { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" });
      return capitalize(text);
    },

    tiles() {
      const s = this.stats;
      return [
        { label: "stats.total", icon: "bi-list-check", color: "var(--accent-text)", value: s.total, note: t("stats.totalNote", s), to: "/tasks" },
        { label: "stats.done", icon: "bi-check-circle-fill", color: "var(--done)", value: s.done, note: t("stats.doneNote", s), to: "/tasks?status=done" },
        { label: "stats.soon", icon: "bi-alarm", color: "var(--doing)", value: s.soon, note: t("stats.soonNote"), to: "/tasks?due=soon" },
        { label: "stats.overdue", icon: "bi-exclamation-triangle-fill", color: "var(--danger)", value: s.overdue, note: t("stats.overdueNote"), to: "/tasks?due=overdue" }
      ];
    },

    // 3 đoạn của thanh phân bố: số bài và tỉ lệ % của từng trạng thái
    parts() {
      return STATUSES.map((key) => ({
        key,
        value: this.stats[key],
        share: this.stats.total ? Math.round((this.stats[key] / this.stats.total) * 100) : 0
      }));
    },

    subjectRows() {
      return store.subjects.map((subject) => ({ ...subject, ...getStats(subjectTasks(subject.id), clock.now) }));
    },

    // 6 bài chưa xong có hạn sớm nhất
    upcoming() {
      const pending = store.tasks.filter((task) => task.status !== "done");
      return sortTasks(pending).slice(0, 6);
    }
  },

  methods: {
    openTaskDialog,
    findSubject
  }
};
</script>

<style scoped>
.stats {
  display: flex;
  align-items: center;
  gap: 18px;
}

/* Vòng tiến độ vẽ bằng conic-gradient: phần tô màu = --percent % */
.ring {
  position: relative;
  flex-shrink: 0;
  width: 92px;
  height: 92px;
}
.ring::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: conic-gradient(var(--primary) calc(var(--percent) * 1%), var(--hover-bg) 0);
  /* Khoét rỗng phần giữa, chỉ giữ lại viền dày 8px */
  mask: radial-gradient(farthest-side, transparent calc(100% - 8px), #000 calc(100% - 7px));
}
.ring-text {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  text-align: center;
}
.ring-text b {
  font-size: 22px;
}
.ring-text span {
  color: var(--muted);
  font-size: 10px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

/* Ô thống kê: rê chuột thì nhấc lên + bóng lệch đen (giống nút) */
.stat-tile {
  display: block;
  color: inherit;
  text-decoration: none;
  transition: transform 0.15s, box-shadow 0.15s;
}
.stat-tile:hover,
.stat-tile:focus-visible {
  transform: translate(-2px, -2px);
  box-shadow: 4px 4px 0 var(--outline);
}
.stat-value {
  font-size: 2rem;
  font-weight: 700;
  line-height: 1.1;
}

.upcoming-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 0;
  border-bottom: 1px solid var(--border);
}
</style>
