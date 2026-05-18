<template>
  <div class="statistics-page" :class="{ 'dark-mode': isDarkMode }">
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
            <a href="#" class="nav-link active" @click.prevent="router.push('/admin-statistics')"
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

    <main class="page-content">
      <header class="page-header">
        <div>
          <h1 class="page-title">Platform Statistics</h1>
          <p class="page-subtitle">Comprehensive analytics and insights for Stag.io</p>
        </div>
      </header>

      <section class="stats-row">
        <article class="stat-card">
          <span class="growth">{{ formatGrowth(summary.studentGrowth) }}</span>
          <div class="stat-icon teal">👤</div>
          <div class="stat-number">{{ summary.totalStudents }}</div>
          <div class="stat-label">Total Students</div>
        </article>
        <article class="stat-card">
          <span class="growth">{{ formatGrowth(summary.companyGrowth) }}</span>
          <div class="stat-icon green">🏢</div>
          <div class="stat-number">{{ summary.activeCompanies }}</div>
          <div class="stat-label">Active Companies</div>
        </article>
        <article class="stat-card">
          <span class="growth">{{ formatGrowth(summary.offerGrowth) }}</span>
          <div class="stat-icon orange">💼</div>
          <div class="stat-number">{{ summary.activeOffers }}</div>
          <div class="stat-label">Active Offers</div>
        </article>
        <article class="stat-card">
          <span class="growth">{{ formatGrowth(summary.placementGrowth) }}</span>
          <div class="stat-icon pink">🕐</div>
          <div class="stat-number">{{ summary.placementRate }}%</div>
          <div class="stat-label">Placement Rate</div>
        </article>
      </section>

      <section class="charts-grid">
        <article class="chart-card">
          <h3>Applications & Acceptances</h3>
          <p>Monthly trend for 2025</p>
          <canvas ref="applicationsCanvas"></canvas>
        </article>

        <article class="chart-card">
          <h3>Student Placement</h3>
          <p>Distribution for 2025</p>
          <canvas ref="placementCanvas"></canvas>
          <div class="legend-row">
            <span><i class="dot gray"></i> Not Yet Placed</span>
            <span><i class="dot teal"></i> Placed</span>
            <span><i class="dot orange"></i> In Process</span>
          </div>
        </article>
      </section>

      <section class="charts-grid">
        <article class="chart-card">
          <h3>Students by Wilaya</h3>
          <p>Top 8 wilayas by student count</p>
          <canvas ref="wilayaCanvas"></canvas>
        </article>

        <article class="chart-card">
          <h3>Top Skills in Demand</h3>
          <p>Most listed skills across all offers</p>
          <canvas ref="skillsCanvas"></canvas>
        </article>
      </section>

      <section class="charts-grid">
        <article class="chart-card">
          <h3>Platform Growth</h3>
          <p>Year-over-year growth across all metrics</p>
          <canvas ref="growthCanvas"></canvas>
          <div class="legend-row">
            <span><i class="dot green"></i> Companies</span>
            <span><i class="dot orange"></i> Offers</span>
            <span><i class="dot teal"></i> Students</span>
          </div>
        </article>

        <article class="chart-card">
          <h3>Top Companies by Internships</h3>
          <p>Companies with most validated internships</p>
          <canvas ref="companiesCanvas"></canvas>
        </article>
      </section>
    </main>
  </div>
</template>

<script setup>
import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  DoughnutController,
  Filler,
  Legend,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js'
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import NotificationCenter from './NotificationCenter.vue'
import { useRouter } from 'vue-router'
import { adminAPI, tokenService } from '../services/api'

Chart.register(
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  DoughnutController,
  Filler,
  Legend,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
)

const router = useRouter()
const isDarkMode = ref(false)

const summary = ref({
  totalStudents: 0,
  activeCompanies: 0,
  activeOffers: 0,
  placementRate: 0,
  studentGrowth: 0,
  companyGrowth: 0,
  offerGrowth: 0,
  placementGrowth: 0,
})

const chartData = ref({
  applicationsTrend: { labels: [], applications: [], acceptances: [] },
  placementDistribution: { labels: [], values: [] },
  wilayaDistribution: [],
  skillsDemand: [],
  growthByYear: [],
  topCompanies: [],
})

const applicationsCanvas = ref(null)
const placementCanvas = ref(null)
const wilayaCanvas = ref(null)
const skillsCanvas = ref(null)
const growthCanvas = ref(null)
const companiesCanvas = ref(null)

const chartInstances = []

const formatGrowth = (value) => {
  const numeric = Number(value || 0)
  const sign = numeric > 0 ? '+' : ''
  return `${sign}${numeric}%`
}

const loadStatistics = async () => {
  const response = await adminAPI.getDashboardStats()
  if (!response.success) return

  summary.value = response.data.summary || summary.value
  chartData.value = {
    applicationsTrend: response.data.applicationsTrend || chartData.value.applicationsTrend,
    placementDistribution:
      response.data.placementDistribution || chartData.value.placementDistribution,
    wilayaDistribution: response.data.wilayaDistribution || chartData.value.wilayaDistribution,
    skillsDemand: response.data.skillsDemand || chartData.value.skillsDemand,
    growthByYear: response.data.growthByYear || chartData.value.growthByYear,
    topCompanies: response.data.topCompanies || chartData.value.topCompanies,
  }
}

const createCharts = () => {
  const applicationsTrend = chartData.value.applicationsTrend || {
    labels: [],
    applications: [],
    acceptances: [],
  }
  const placementDistribution = chartData.value.placementDistribution || { labels: [], values: [] }
  const wilayaDistribution = chartData.value.wilayaDistribution || []
  const skillsDemand = chartData.value.skillsDemand || []
  const growthByYear = chartData.value.growthByYear || []
  const topCompanies = chartData.value.topCompanies || []

  chartInstances.push(
    new Chart(applicationsCanvas.value, {
      type: 'line',
      data: {
        labels: applicationsTrend.labels,
        datasets: [
          {
            label: 'Applications',
            data: applicationsTrend.applications,
            borderColor: '#166534',
            backgroundColor: 'rgba(22, 101, 52, 0.12)',
            tension: 0.42,
            fill: true,
            pointRadius: 0,
          },
          {
            label: 'Acceptances',
            data: applicationsTrend.acceptances,
            borderColor: '#2ecc8f',
            backgroundColor: 'rgba(46, 204, 143, 0.08)',
            tension: 0.42,
            fill: true,
            pointRadius: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { min: 0, max: 160, ticks: { stepSize: 40 }, grid: { color: '#eef2f7' } },
          x: { grid: { display: false } },
        },
      },
    }),
  )

  chartInstances.push(
    new Chart(placementCanvas.value, {
      type: 'doughnut',
      data: {
        labels: placementDistribution.labels,
        datasets: [
          {
            data: placementDistribution.values,
            backgroundColor: ['#d1d5db', '#1a9e5c', '#fb923c'],
            borderWidth: 0,
            cutout: '68%',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
      },
    }),
  )

  chartInstances.push(
    new Chart(wilayaCanvas.value, {
      type: 'bar',
      data: {
        labels: wilayaDistribution.map((item) => item[0]),
        datasets: [
          {
            data: wilayaDistribution.map((item) => item[1]),
            backgroundColor: '#1a9e5c',
            borderRadius: 8,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { min: 0, max: 360, ticks: { stepSize: 90 }, grid: { color: '#eef2f7' } },
          y: { grid: { display: false } },
        },
      },
    }),
  )

  chartInstances.push(
    new Chart(skillsCanvas.value, {
      type: 'bar',
      data: {
        labels: skillsDemand.map((item) => item[0]),
        datasets: [
          {
            data: skillsDemand.map((item) => item[1]),
            backgroundColor: '#1a9e5c',
            borderRadius: 8,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { min: 0, max: 600, ticks: { stepSize: 150 }, grid: { color: '#eef2f7' } },
          y: { grid: { display: false } },
        },
      },
    }),
  )

  chartInstances.push(
    new Chart(growthCanvas.value, {
      type: 'line',
      data: {
        labels: growthByYear.map((item) => String(item.year)),
        datasets: [
          {
            label: 'Companies',
            data: growthByYear.map((item) => item.companies),
            borderColor: '#1a9e5c',
            tension: 0.35,
            pointBackgroundColor: '#1a9e5c',
          },
          {
            label: 'Offers',
            data: growthByYear.map((item) => item.offers),
            borderColor: '#f59e0b',
            tension: 0.35,
            pointBackgroundColor: '#f59e0b',
          },
          {
            label: 'Students',
            data: growthByYear.map((item) => item.students),
            borderColor: '#0d9488',
            tension: 0.35,
            pointBackgroundColor: '#0d9488',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { min: 0, max: 1400, ticks: { stepSize: 350 }, grid: { color: '#eef2f7' } },
          x: { grid: { display: false } },
        },
      },
    }),
  )

  chartInstances.push(
    new Chart(companiesCanvas.value, {
      type: 'bar',
      data: {
        labels: topCompanies.map((item) => item[0]),
        datasets: [
          {
            data: topCompanies.map((item) => item[1]),
            backgroundColor: '#f59e0b',
            borderRadius: 8,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { min: 0, max: 20, ticks: { stepSize: 5 }, grid: { color: '#eef2f7' } },
          x: { grid: { display: false } },
        },
      },
    }),
  )
}

const destroyCharts = () => {
  chartInstances.forEach((chart) => chart.destroy())
  chartInstances.length = 0
}

onMounted(async () => {
  await loadStatistics()
  await nextTick()
  createCharts()
})

onBeforeUnmount(() => {
  destroyCharts()
})

const toggleDarkMode = () => {
  isDarkMode.value = !isDarkMode.value
}

const handleLogout = () => {
  tokenService.clearAuth()
  router.push('/')
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.statistics-page {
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

.page-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 1.5rem 2rem 2rem;
}
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1rem;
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
.stat-icon.teal {
  background: rgba(13, 148, 136, 0.16);
}
.stat-icon.green {
  background: rgba(26, 158, 92, 0.16);
}
.stat-icon.orange {
  background: rgba(249, 115, 22, 0.17);
}
.stat-icon.pink {
  background: rgba(244, 114, 182, 0.16);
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

.charts-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1rem;
}

.chart-card {
  background: white;
  border: 1px solid #e6e9ec;
  border-radius: 12px;
  box-shadow: 0 4px 10px rgba(15, 23, 42, 0.03);
  padding: 1rem;
  min-height: 320px;
}
.chart-card h3 {
  color: #0f172a;
  font-size: 1.05rem;
}
.chart-card p {
  color: #64748b;
  margin-top: 0.2rem;
  margin-bottom: 0.65rem;
  font-size: 0.9rem;
}
.chart-card canvas {
  width: 100%;
  height: 240px !important;
}

.legend-row {
  margin-top: 0.4rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
  color: #64748b;
  font-size: 0.82rem;
}
.legend-row .dot {
  position: static;
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 0.2rem;
}
.legend-row .dot.gray {
  background: #d1d5db;
}
.legend-row .dot.teal {
  background: #0d9488;
}
.legend-row .dot.orange {
  background: #fb923c;
}
.legend-row .dot.green {
  background: #1a9e5c;
}

.dark-mode {
  background: #0f172a;
}
.dark-mode .admin-navbar,
.dark-mode .stat-card,
.dark-mode .chart-card {
  background: #1e293b;
  border-color: #334155;
}
.dark-mode .logo-text,
.dark-mode .page-title,
.dark-mode .stat-number,
.dark-mode .chart-card h3 {
  color: #f1f5f9;
}
.dark-mode .nav-link,
.dark-mode .page-subtitle,
.dark-mode .stat-label,
.dark-mode .chart-card p,
.dark-mode .legend-row {
  color: #cbd5e1;
}

.dark-mode .logout-btn {
  background: #334155;
  border-color: #475569;
  color: #e2e8f0;
}

@media (max-width: 1180px) {
  .stats-row {
    grid-template-columns: repeat(2, 1fr);
  }
  .interview-stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 900px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }
  .page-header {
    flex-direction: column;
  }
  .company-row {
    grid-template-columns: 1fr;
    gap: 0.3rem;
  }
}

@media (max-width: 780px) {
  .nav-links {
    display: none;
  }
  .nav-container,
  .page-content {
    padding: 1rem;
  }
}

@media (max-width: 560px) {
  .stats-row,
  .interview-stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
