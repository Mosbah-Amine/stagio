<template>
  <div class="admin-page" :class="{ 'dark-mode': isDarkMode }">
    <nav class="admin-navbar">
      <div class="nav-container">
        <div class="nav-left">
          <div class="logo-section">
            <img src="/logo.png" alt="Stag.io Logo" class="logo-icon" />
            <span class="logo-text">Stag.io</span>
          </div>

          <div class="nav-links">
            <a href="#" class="nav-link" @click.prevent="router.push('/admin-dashboard')"
              >Dashboard</a
            >
            <a href="#" class="nav-link" @click.prevent="router.push('/admin-validations')"
              >Validations</a
            >
            <a href="#" class="nav-link" @click.prevent="router.push('/admin-statistics')"
              >Statistics</a
            >
            <a href="#" class="nav-link" @click.prevent="router.push('/admin-documents')"
              >Documents</a
            >
            <a href="#" class="nav-link" @click.prevent="router.push('/admin-users')">Users</a>
            <a href="#" class="nav-link">Notifications</a>
          </div>
        </div>

        <div class="nav-right">
          <button class="logout-btn" @click="handleLogout">Logout</button>
          <button class="icon-btn" @click="toggleDarkMode" title="Toggle dark/light mode">
            🌙
          </button>
          <NotificationCenter />
          <div class="user-avatar">AD</div>
        </div>
      </div>
    </nav>

    <main class="admin-content">
      <div class="page-header">
        <h1 class="page-title">Admin Dashboard</h1>
        <p class="page-subtitle">Monitor platform activity and manage internship validations</p>
      </div>

      <section class="stats-row">
        <article class="stat-card">
          <span class="growth">+12%</span>
          <div class="stat-icon blue">👤</div>
          <div class="stat-number">{{ stats.totalStudents }}</div>
          <div class="stat-label">Total Students</div>
        </article>

        <article class="stat-card">
          <span class="growth">+8%</span>
          <div class="stat-icon green">🏢</div>
          <div class="stat-number">{{ stats.activeCompanies }}</div>
          <div class="stat-label">Active Companies</div>
        </article>

        <article class="stat-card">
          <span class="growth">+5</span>
          <div class="stat-icon orange">🕐</div>
          <div class="stat-number">{{ stats.pendingValidations }}</div>
          <div class="stat-label">Pending Validations</div>
        </article>

        <article class="stat-card">
          <span class="growth">+18%</span>
          <div class="stat-icon teal">✅</div>
          <div class="stat-number">{{ stats.completedInternships }}</div>
          <div class="stat-label">Completed Internships</div>
        </article>
      </section>

      <section class="main-grid">
        <div class="left-col">
          <article class="card pending-card">
            <div class="card-head between">
              <h2>Pending Validations</h2>
              <a href="#" class="view-link">View All</a>
            </div>
            <div class="divider"></div>

            <div v-for="(item, idx) in pendingValidations" :key="item.id" class="validation-row">
              <div class="validation-top">
                <h3>{{ item.position }}</h3>
                <span class="pending-badge">Pending</span>
              </div>
              <p class="row-meta">Student: {{ item.student }}</p>
              <p class="row-meta">Company: {{ item.company }}</p>
              <p class="row-date">Submitted: {{ item.submitted }}</p>

              <div class="row-actions">
                <button class="btn validate">Validate</button>
                <button class="btn reject">Reject</button>
                <button class="btn details">Details</button>
              </div>

              <div v-if="idx !== pendingValidations.length - 1" class="row-divider"></div>
            </div>
          </article>

          <article class="card platform-card">
            <div class="card-head">
              <h2>Platform Statistics</h2>
            </div>
            <div class="divider"></div>

            <div class="stats-split">
              <section>
                <h3 class="sub-title">Students by Wilaya</h3>
                <div v-for="row in studentByWilaya" :key="row.label" class="progress-row">
                  <span class="progress-label">{{ row.label }}</span>
                  <div class="progress-track">
                    <div class="progress-fill" :style="{ width: `${row.percent}%` }"></div>
                  </div>
                  <span class="progress-value">{{ row.value }}</span>
                </div>
              </section>

              <section>
                <h3 class="sub-title">Top Skills</h3>
                <div v-for="row in topSkills" :key="row.label" class="progress-row">
                  <span class="progress-label">{{ row.label }}</span>
                  <div class="progress-track">
                    <div class="progress-fill" :style="{ width: `${row.percent}%` }"></div>
                  </div>
                  <span class="progress-value">{{ row.value }}</span>
                </div>
              </section>
            </div>
          </article>
        </div>

        <aside class="right-col">
          <article class="card quick-actions-card">
            <div class="card-head">
              <h2>Quick Actions</h2>
            </div>

            <button class="quick-primary">✅ Review Validations</button>

            <div class="quick-list">
              <button class="quick-row">
                <span>📅 Manage Interviews</span>
                <span class="pending-mini">1 pending</span>
              </button>
              <button class="quick-row">📄 Generate Documents</button>
              <button class="quick-row">📊 View Statistics</button>
              <button class="quick-row">🔔 Notifications</button>
            </div>
          </article>
        </aside>
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { tokenService } from '../services/api'
import { useAdminDashboard } from '../composables/useAdminDashboard'
import NotificationCenter from './NotificationCenter.vue'

const router = useRouter()
const isDarkMode = ref(false)

const { stats, pendingValidations } = useAdminDashboard()

const toggleDarkMode = () => {
  isDarkMode.value = !isDarkMode.value
}

const handleLogout = () => {
  tokenService.clearAuth()
  router.push('/')
}

const studentByWilaya = [
  { label: 'Algiers', value: 342, percent: 80 },
  { label: 'Oran', value: 256, percent: 60 },
  { label: 'Constantine', value: 198, percent: 46 },
]

const topSkills = [
  { label: 'React', value: 428, percent: 100 },
  { label: 'Python', value: 386, percent: 90 },
  { label: 'Node.js', value: 324, percent: 76 },
]
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.admin-page {
  font-family: 'DM Sans', sans-serif;
  background: #f8f9fa;
  min-height: 100vh;
}

.admin-navbar {
  background: white;
  border-bottom: 1px solid #e6e9ec;
  position: sticky;
  top: 0;
  z-index: 100;
}

.nav-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-left {
  display: flex;
  align-items: center;
  gap: 3rem;
  flex: 1;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-width: fit-content;
}

.logo-icon {
  height: 2rem;
  width: auto;
}

.logo-text {
  font-size: 1.25rem;
  font-weight: 700;
  color: #0f172a;
}

.nav-links {
  display: flex;
  gap: 2rem;
}

.nav-link {
  text-decoration: none;
  color: #64748b;
  font-weight: 500;
  font-size: 0.95rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid transparent;
}

.nav-link:hover {
  color: #0f172a;
}

.nav-link.active {
  color: #1a9e5c;
  border-bottom-color: #1a9e5c;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.logout-btn {
  height: 38px;
  border: 1px solid #d1d5db;
  background: #ffffff;
  color: #334155;
  border-radius: 10px;
  padding: 0 0.85rem;
  font-size: 0.84rem;
  font-weight: 700;
  cursor: pointer;
}

.logout-btn:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
}

.icon-btn {
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  width: 42px;
  height: 42px;
  border-radius: 8px;
}

.icon-btn:hover {
  background: #f3f4f6;
}

.notification-btn {
  position: relative;
}

.badge {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: #ef4444;
}

.user-avatar {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: #0f172a;
  color: white;
  display: grid;
  place-items: center;
  font-weight: 700;
}

.dark-mode {
  background: #0f172a;
}

.dark-mode .admin-navbar,
.dark-mode .card,
.dark-mode .stat-card {
  background: #1e293b;
  border-color: #334155;
}

.dark-mode .logo-text,
.dark-mode .page-title,
.dark-mode .stat-number,
.dark-mode .card-head h2,
.dark-mode .validation-top h3,
.dark-mode .sub-title {
  color: #f1f5f9;
}

.dark-mode .nav-link,
.dark-mode .page-subtitle,
.dark-mode .stat-label,
.dark-mode .row-meta,
.dark-mode .row-date,
.dark-mode .progress-label,
.dark-mode .progress-value,
.dark-mode .quick-row,
.dark-mode .view-link {
  color: #cbd5e1;
}

.dark-mode .quick-row {
  background: #1e293b;
  border-color: #334155;
}

.dark-mode .logout-btn {
  background: #334155;
  border-color: #475569;
  color: #e2e8f0;
}

.dark-mode .btn.details {
  background: #334155;
  color: #cbd5e1;
}

.admin-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 1.5rem 2rem 2rem;
}

.page-header {
  margin-bottom: 1.2rem;
}

.page-title {
  color: #0f172a;
  font-size: 2rem;
  font-weight: 700;
}

.page-subtitle {
  margin-top: 0.35rem;
  color: #64748b;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  margin-bottom: 1rem;
}

.stat-card {
  background: white;
  border: 1px solid #e6e9ec;
  border-radius: 12px;
  padding: 1rem;
  box-shadow: 0 4px 10px rgba(15, 23, 42, 0.03);
  position: relative;
}

.growth {
  position: absolute;
  top: 0.8rem;
  right: 0.9rem;
  color: #16a34a;
  font-size: 0.8rem;
  font-weight: 600;
}

.stat-icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  margin-bottom: 0.7rem;
}

.stat-icon.blue {
  background: rgba(37, 99, 235, 0.14);
}

.stat-icon.green {
  background: rgba(26, 158, 92, 0.14);
}

.stat-icon.orange {
  background: rgba(249, 115, 22, 0.16);
}

.stat-icon.teal {
  background: rgba(13, 148, 136, 0.15);
}

.stat-number {
  color: #0f172a;
  font-size: 1.6rem;
  font-weight: 700;
}

.stat-label {
  color: #64748b;
  font-size: 0.9rem;
}

.main-grid {
  display: grid;
  grid-template-columns: 65% 35%;
  gap: 1rem;
}

.left-col,
.right-col {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.card {
  background: white;
  border: 1px solid #e6e9ec;
  border-radius: 12px;
  box-shadow: 0 4px 10px rgba(15, 23, 42, 0.03);
  padding: 1rem;
}

.card-head {
  display: flex;
  align-items: center;
}

.card-head.between {
  justify-content: space-between;
}

.card-head h2 {
  color: #0f172a;
  font-size: 1.05rem;
}

.view-link {
  color: #1a9e5c;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.9rem;
}

.divider {
  margin-top: 0.7rem;
  border-top: 1px solid #edf0f2;
}

.validation-row {
  padding-top: 0.8rem;
}

.validation-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.7rem;
}

.validation-top h3 {
  font-size: 1rem;
  color: #0f172a;
}

.pending-badge {
  border: 1px solid #fb923c;
  color: #c2410c;
  background: rgba(251, 146, 60, 0.13);
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.25rem 0.6rem;
}

.row-meta {
  color: #64748b;
  margin-top: 0.3rem;
  font-size: 0.9rem;
}

.row-date {
  color: #94a3b8;
  margin-top: 0.3rem;
  font-size: 0.82rem;
}

.row-actions {
  margin-top: 0.7rem;
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

.btn {
  border: none;
  border-radius: 8px;
  font-weight: 600;
  padding: 0.45rem 0.75rem;
  cursor: pointer;
}

.btn.validate {
  background: #1a9e5c;
  color: white;
}

.btn.reject {
  background: #ef4444;
  color: white;
}

.btn.details {
  background: #f1f5f9;
  color: #334155;
}

.row-divider {
  margin-top: 0.9rem;
  border-top: 1px solid #edf0f2;
}

.stats-split {
  margin-top: 0.8rem;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.sub-title {
  color: #0f172a;
  font-size: 0.98rem;
  margin-bottom: 0.7rem;
}

.progress-row {
  display: grid;
  grid-template-columns: 90px 1fr auto;
  align-items: center;
  gap: 0.55rem;
  margin-bottom: 0.6rem;
}

.progress-label,
.progress-value {
  color: #334155;
  font-size: 0.88rem;
}

.progress-track {
  height: 8px;
  border-radius: 999px;
  background: #e5e7eb;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 999px;
  background: #1a9e5c;
}

.quick-primary {
  margin-top: 0.8rem;
  width: 100%;
  border: 1px solid #1a9e5c;
  background: #1a9e5c;
  color: white;
  border-radius: 10px;
  text-align: left;
  padding: 0.7rem 0.85rem;
  font-weight: 600;
  cursor: pointer;
}

.quick-list {
  margin-top: 0.8rem;
}

.quick-row {
  width: 100%;
  border: 1px solid #e6e9ec;
  border-left: none;
  border-right: none;
  border-top: none;
  background: white;
  color: #334155;
  text-align: left;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0.15rem;
  cursor: pointer;
}

.quick-row:last-child {
  border-bottom: none;
}

.pending-mini {
  font-size: 0.75rem;
  color: #c2410c;
  background: rgba(249, 115, 22, 0.12);
  border-radius: 999px;
  padding: 0.15rem 0.5rem;
}

@media (max-width: 1100px) {
  .stats-row {
    grid-template-columns: repeat(2, 1fr);
  }

  .main-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 780px) {
  .admin-content,
  .nav-container {
    padding: 1rem;
  }

  .nav-links {
    display: none;
  }

  .stats-row {
    grid-template-columns: 1fr;
  }

  .stats-split {
    grid-template-columns: 1fr;
  }
}
</style>
