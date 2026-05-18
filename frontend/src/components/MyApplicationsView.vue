<template>
  <div class="applications-page" :class="{ 'dark-mode': isDarkMode }">
    <nav class="student-navbar">
      <div class="nav-container">
        <div class="nav-left">
          <div class="logo-section">
            <img src="/logo.png" alt="Stag.io Logo" class="logo-icon" />
            <span class="logo-text">Stag.io</span>
          </div>

          <div class="nav-links">
            <a href="#" class="nav-link" @click.prevent="router.push('/dashboard')">Dashboard</a>
            <a href="#" class="nav-link" @click.prevent="router.push('/search-internships')"
              >Search Internships</a
            >
            <a href="#" class="nav-link active" @click.prevent="router.push('/my-applications')"
              >My Applications</a
            >
            <a href="#" class="nav-link" @click.prevent="router.push('/student-profile')"
              >Profile</a
            >
          </div>
        </div>

        <div class="nav-right">
          <button class="icon-btn" @click="toggleDarkMode" title="Toggle dark mode">
            {{ isDarkMode ? '☀️' : '🌙' }}
          </button>
          <button class="logout-btn" @click="handleLogout">Logout</button>
          <NotificationCenter />
          <div class="user-avatar">AS</div>
        </div>
      </div>
    </nav>

    <main class="page-content">
      <div class="page-header-row">
        <div>
          <h1 class="page-title">My Applications</h1>
          <p class="page-subtitle">Track and manage all your internship applications</p>
        </div>

        <div class="view-actions">
          <button
            class="view-toggle"
            :class="{ active: viewMode === 'list' }"
            @click="viewMode = 'list'"
          >
            ≡ List
          </button>
          <button
            class="view-toggle"
            :class="{ active: viewMode === 'board' }"
            @click="viewMode = 'board'"
          >
            ⊞ Board
          </button>
          <button class="apply-more-btn" @click="router.push('/search-internships')">
            + Apply to More
          </button>
        </div>
      </div>

      <section class="stats-row">
        <div class="stat-box">
          <div class="stat-icon green-tint">📋</div>
          <div class="stat-number">{{ applications.length }}</div>
          <div class="stat-label">Total Applied</div>
        </div>
        <div class="stat-box">
          <div class="stat-icon orange-tint">🕐</div>
          <div class="stat-number">{{ pendingCount }}</div>
          <div class="stat-label">Pending</div>
        </div>
        <div class="stat-box">
          <div class="stat-icon green-tint">✅</div>
          <div class="stat-number">{{ acceptedCount }}</div>
          <div class="stat-label">Accepted</div>
        </div>
        <div class="stat-box no-divider">
          <div class="stat-icon red-tint">❌</div>
          <div class="stat-number">{{ rejectedCount }}</div>
          <div class="stat-label">Rejected</div>
        </div>
      </section>

      <!-- Recommended for You Section -->
      <section v-if="recommendedOffers.length > 0" class="recommendations-section">
        <h2 class="section-title">✨ Recommended for You</h2>
        <p class="section-subtitle">Offers matching your skills</p>

        <div class="recommendations-grid">
          <article v-for="offer in recommendedOffers" :key="offer.id" class="recommendation-card">
            <div class="match-badge">{{ Math.round(offer.matchPercentage) }}% match</div>

            <div class="top-row">
              <div class="title-wrap">
                <div class="company-avatar" :style="{ backgroundColor: offer.avatarColor }">
                  {{ offer.initials }}
                </div>
                <div>
                  <h3 class="offer-title">{{ offer.title }}</h3>
                  <div class="company-row">
                    {{ offer.company }} · 📍 {{ offer.city }} · {{ offer.workType }}
                  </div>
                </div>
              </div>
            </div>

            <div class="details-row">
              <span v-if="offer.startDate && offer.endDate"
                >📅 {{ offer.startDate }} – {{ offer.endDate }}</span
              >
              <span v-else>🕐 {{ offer.duration }}</span>
              <span>💰 {{ offer.salary }}</span>
            </div>

            <div class="matched-skills">
              <div class="matched-label">Matching skills:</div>
              <div class="skills-row">
                <span v-for="skill in offer.matchedSkills" :key="skill" class="matched-skill-tag">
                  ✓ {{ skill }}
                </span>
              </div>
            </div>

            <div class="card-actions">
              <button
                class="apply-btn"
                @click="() => router.push(`/search-internships?offerId=${offer.id}`)"
              >
                🎯 Apply Now
              </button>
            </div>
          </article>
        </div>
      </section>

      <section class="controls-wrap">
        <div class="search-sort-row">
          <div class="search-box">
            <span class="search-icon">🔍</span>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search by company or position..."
              class="search-input"
            />
          </div>
          <select v-model="sortBy" class="sort-select">
            <option value="recent">Recent</option>
            <option value="deadline">Deadline</option>
            <option value="title">Position</option>
          </select>
        </div>

        <div class="filter-tabs">
          <button
            class="filter-tab"
            :class="{ active: activeFilter === 'ALL' }"
            @click="activeFilter = 'ALL'"
          >
            All {{ applications.length }}
          </button>
          <button
            class="filter-tab"
            :class="{ active: activeFilter === 'PENDING' }"
            @click="activeFilter = 'PENDING'"
          >
            Pending {{ pendingCount }}
          </button>
          <button
            class="filter-tab"
            :class="{ active: activeFilter === 'ACCEPTED' }"
            @click="activeFilter = 'ACCEPTED'"
          >
            Accepted {{ acceptedCount }}
          </button>
          <button
            class="filter-tab"
            :class="{ active: activeFilter === 'REJECTED' }"
            @click="activeFilter = 'REJECTED'"
          >
            Rejected {{ rejectedCount }}
          </button>
        </div>
      </section>

      <section class="cards-list" :class="{ 'cards-board': viewMode === 'board' }">
        <article v-for="app in filteredApplications" :key="app.id" class="application-card">
          <div class="top-row">
            <div class="title-wrap">
              <div class="company-avatar" :style="{ backgroundColor: app.avatarColor }">
                {{ app.initials }}
              </div>
              <div>
                <h3 class="offer-title">{{ app.title }}</h3>
                <div class="company-row">
                  {{ app.company }} · 📍 {{ app.city }} · {{ app.workType }}
                  <span v-if="app.verified" class="verified">✅ Verified</span>
                </div>
              </div>
            </div>
            <span class="status-badge" :class="app.status.toLowerCase()">{{
              capitalize(app.status)
            }}</span>
          </div>

          <div class="details-row">
            <span>🕐 {{ app.duration }}</span>
            <span>💰 {{ app.salary }}</span>
            <span>📅 Applied: {{ app.appliedDate }}</span>
            <span>📅 Deadline: {{ app.deadline }}</span>
          </div>

          <div class="skills-row">
            <span v-for="skill in app.tags" :key="skill" class="skill-tag">{{ skill }}</span>
          </div>

          <div class="card-actions">
            <button class="view-btn">⊙ View Details</button>
            <button
              v-if="app.status === 'ACCEPTED'"
              :class="[
                'view-btn',
                { 'rejected-btn': app.internshipValidationStatus === 'REJECTED' },
              ]"
              :disabled="!app.agreementPdfUrl || app.internshipValidationStatus === 'REJECTED'"
              @click="downloadAgreement(app)"
            >
              <template v-if="app.agreementPdfUrl">⬇ Agreement PDF</template>
              <template v-else-if="app.internshipValidationStatus === 'REJECTED'"
                ><span class="rejected-text">Not accepted by admin</span></template
              >
              <template v-else>Agreement Pending</template>
            </button>
            <button v-if="app.status === 'PENDING'" class="withdraw-btn">✕ Withdraw</button>
          </div>
        </article>
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { tokenService, applicationAPI, studentAPI, offerAPI } from '../services/api'
import NotificationCenter from './NotificationCenter.vue'

const router = useRouter()
const isDarkMode = ref(false)
const viewMode = ref('list')
const activeFilter = ref('ALL')
const searchQuery = ref('')
const sortBy = ref('recent')
const studentProfile = ref(null)
const recommendedOffers = ref([])
const loadingRecommendations = ref(true)

const applications = ref([
  {
    id: 1,
    initials: 'DM',
    avatarColor: '#7c3aed',
    title: 'AI Research Intern',
    company: 'DeepMind Algeria',
    city: 'Algiers',
    workType: 'On-site',
    verified: false,
    duration: '6 months',
    salary: '40,000–60,000 DZD/mo',
    appliedDate: '2026-03-15',
    deadline: '2026-04-30',
    tags: ['Python', 'TensorFlow', 'NLP', 'Research'],
    step: 'Step 1 of 6',
    progress: 17,
    status: 'PENDING',
  },
  {
    id: 2,
    initials: 'AV',
    avatarColor: '#f97316',
    title: 'Mobile Developer Intern',
    company: 'AppVenture Labs',
    city: 'Blida',
    workType: 'Hybrid',
    verified: false,
    duration: '5 months',
    salary: '32,000–48,000 DZD/mo',
    appliedDate: '2026-03-10',
    deadline: '2026-05-01',
    tags: ['React Native', 'JavaScript', 'Firebase', 'Redux'],
    step: 'Step 1 of 6',
    progress: 17,
    status: 'PENDING',
  },
  {
    id: 3,
    initials: 'TC',
    avatarColor: '#1a9e5c',
    title: 'Frontend Developer Intern',
    company: 'TechCorp Algeria',
    city: 'Algiers',
    workType: 'On-site',
    verified: false,
    duration: '6 months',
    salary: '30,000–45,000 DZD/mo',
    appliedDate: '2026-03-01',
    deadline: '2026-04-30',
    tags: ['React', 'TypeScript', 'Tailwind CSS', 'Git'],
    step: 'Step 4 of 6',
    progress: 67,
    status: 'ACCEPTED',
  },
  {
    id: 4,
    initials: 'DS',
    avatarColor: '#2563eb',
    title: 'Data Science Intern',
    company: 'DataSoft Solutions',
    city: 'Oran',
    workType: 'Hybrid',
    verified: false,
    duration: '4 months',
    salary: '28,000–42,000 DZD/mo',
    appliedDate: '2026-02-20',
    deadline: '2026-03-31',
    tags: ['Python', 'Pandas', 'SQL', 'Matplotlib'],
    step: 'Step 2 of 6',
    progress: 33,
    status: 'PENDING',
  },
  {
    id: 5,
    initials: 'CN',
    avatarColor: '#0f766e',
    title: 'Backend Developer Intern',
    company: 'CloudNet Systems',
    city: 'Constantine',
    workType: 'Remote',
    verified: false,
    duration: '3 months',
    salary: '25,000–40,000 DZD/mo',
    appliedDate: '2026-02-28',
    deadline: '2026-04-15',
    tags: ['Node.js', 'PostgreSQL', 'Docker', 'REST APIs'],
    step: 'Step 1 of 6',
    progress: 17,
    status: 'REJECTED',
  },
])

const mapApplicationToCard = (application) => {
  const offer = application.offer || {}
  const company = offer.company || {}
  const words = String(company.companyName || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  const initials =
    words
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join('') || 'CO'

  const colors = ['#7c3aed', '#f97316', '#1a9e5c', '#2563eb', '#0f766e']
  const avatarColor =
    colors[Math.abs((offer.id || application.id || '0').charCodeAt(0)) % colors.length]

  const rawStatus = String(application.status || 'PENDING').toUpperCase()
  const uiStatus = rawStatus === 'VALIDATED' ? 'ACCEPTED' : rawStatus

  return {
    id: application.id,
    offerId: offer.id,
    initials,
    avatarColor,
    title: offer.jobTitle || 'Untitled Offer',
    company: company.companyName || 'Unknown Company',
    city: offer.location || '-',
    workType: offer.type ? offer.type.charAt(0).toUpperCase() + offer.type.slice(1) : '-',
    verified: Boolean(company.user?.verified),
    duration: `${offer.duration || 0} months`,
    startDate: offer.startDate ? offer.startDate.split('T')[0] : null,
    endDate: offer.endDate ? offer.endDate.split('T')[0] : null,
    salary: offer.salary
      ? `${Math.floor(offer.salary * 0.8).toLocaleString()}–${offer.salary.toLocaleString()} DZD/mo`
      : 'TBD',
    appliedDate: application.createdAt?.split('T')[0] || '-',
    deadline: offer.applicationDeadline?.split('T')[0] || '-',
    tags: offer.requiredSkills || [],
    step: 'Step 1 of 6',
    progress: 17,
    status: uiStatus,
    agreementPdfUrl: application.internshipValidation?.agreementPdfUrl || null,
    internshipValidationStatus: application.internshipValidation?.status || null,
  }
}

const loadApplications = async () => {
  try {
    const response = await applicationAPI.getStudentApplications()
    const list = response?.data?.applications || []
    applications.value = list.map(mapApplicationToCard)
  } catch (error) {
    console.error('Error loading student applications:', error)
    applications.value = []
  }
}

const calculateSkillMatch = (studentSkills, requiredSkills) => {
  if (!requiredSkills || requiredSkills.length === 0) return 0

  const matchCount = requiredSkills.filter((skill) =>
    studentSkills.some((s) => s.toLowerCase() === skill.toLowerCase()),
  ).length

  return (matchCount / requiredSkills.length) * 100
}

const loadRecommendations = async () => {
  try {
    loadingRecommendations.value = true

    // Get student profile for skills
    const profileResponse = await studentAPI.getProfile()
    studentProfile.value = profileResponse.data
    const studentSkills = profileResponse?.data?.profile?.skills || []

    // Get all available offers
    const offersResponse = await offerAPI.getAllOffers()
    const allOffers = offersResponse?.data?.offers || []

    // Get already applied offer IDs
    const appliedOfferIds = new Set(applications.value.map((app) => app.offerId))

    // Filter and score offers
    const scoredOffers = allOffers
      .filter((offer) => !appliedOfferIds.has(offer.id))
      .map((offer) => ({
        ...offer,
        matchPercentage: calculateSkillMatch(studentSkills, offer.requiredSkills || []),
      }))
      .filter((offer) => offer.matchPercentage >= 50)
      .sort((a, b) => b.matchPercentage - a.matchPercentage)
      .slice(0, 3)

    // Map to card format
    recommendedOffers.value = scoredOffers.map((offer) => {
      const company = offer.company || {}
      const words = String(company.companyName || '')
        .trim()
        .split(/\s+/)
        .filter(Boolean)
      const initials =
        words
          .slice(0, 2)
          .map((w) => w[0]?.toUpperCase())
          .join('') || 'CO'
      const colors = ['#7c3aed', '#f97316', '#1a9e5c', '#2563eb', '#0f766e']
      const avatarColor = colors[Math.abs((offer.id || '0').charCodeAt(0)) % colors.length]

      return {
        id: offer.id,
        initials,
        avatarColor,
        title: offer.jobTitle || 'Untitled Offer',
        company: company.companyName || 'Unknown Company',
        city: offer.location || '-',
        workType: offer.type ? offer.type.charAt(0).toUpperCase() + offer.type.slice(1) : '-',
        duration: `${offer.duration || 0} months`,
        startDate: offer.startDate ? offer.startDate.split('T')[0] : null,
        endDate: offer.endDate ? offer.endDate.split('T')[0] : null,
        salary: offer.salary
          ? `${Math.floor(offer.salary * 0.8).toLocaleString()}–${offer.salary.toLocaleString()} DZD/mo`
          : 'TBD',
        tags: offer.requiredSkills || [],
        matchPercentage: offer.matchPercentage,
        matchedSkills: (offer.requiredSkills || []).filter((skill) =>
          (studentSkills || []).some((s) => s.toLowerCase() === skill.toLowerCase()),
        ),
      }
    })
  } catch (error) {
    console.error('Error loading recommendations:', error)
    recommendedOffers.value = []
  } finally {
    loadingRecommendations.value = false
  }
}

onMounted(async () => {
  applications.value = []
  await loadApplications()
  await loadRecommendations()
})

const pendingCount = computed(() => applications.value.filter((a) => a.status === 'PENDING').length)
const acceptedCount = computed(
  () => applications.value.filter((a) => a.status === 'ACCEPTED').length,
)
const rejectedCount = computed(
  () => applications.value.filter((a) => a.status === 'REJECTED').length,
)

const filteredApplications = computed(() => {
  let result = [...applications.value]

  if (activeFilter.value !== 'ALL') {
    result = result.filter((item) => item.status === activeFilter.value)
  }

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter(
      (item) => item.company.toLowerCase().includes(q) || item.title.toLowerCase().includes(q),
    )
  }

  if (sortBy.value === 'deadline') {
    result.sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
  } else if (sortBy.value === 'title') {
    result.sort((a, b) => a.title.localeCompare(b.title))
  } else {
    result.sort((a, b) => new Date(b.appliedDate) - new Date(a.appliedDate))
  }

  return result
})

const capitalize = (value) => value.charAt(0) + value.slice(1).toLowerCase()

const toggleDarkMode = () => {
  isDarkMode.value = !isDarkMode.value
}

const handleLogout = () => {
  tokenService.clearAuth()
  router.push('/')
}

const downloadAgreement = (application) => {
  if (!application?.agreementPdfUrl) return
  const link = document.createElement('a')
  link.href = application.agreementPdfUrl
  link.download = `${application.company || 'agreement'}_${application.id}.pdf`
  link.click()
}

const badgeClass = (app) => {
  if (app.internshipValidationStatus === 'REJECTED') return 'rejected'
  if (app.internshipValidationStatus === 'VALIDATED') return 'accepted'
  return String(app.status || 'PENDING').toLowerCase()
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.applications-page {
  font-family: 'DM Sans', sans-serif;
  background: #f8f9fa;
  min-height: 100vh;
}

.student-navbar {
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
  gap: 2.5rem;
}

.nav-link {
  text-decoration: none;
  color: #64748b;
  font-weight: 500;
  font-size: 0.95rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid transparent;
  transition: all 0.2s ease;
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

.icon-btn {
  background: none;
  border: none;
  font-size: 1.25rem;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 8px;
  min-width: 44px;
  height: 44px;
}

.icon-btn:hover {
  background: #f3f4f6;
}

.logout-btn {
  border: none;
  background: #fee2e2;
  color: #991b1b;
  border-radius: 8px;
  font-weight: 700;
  font-size: 0.82rem;
  padding: 0.45rem 0.7rem;
  cursor: pointer;
}

.logout-btn:hover {
  background: #fecaca;
}

.notification-btn {
  position: relative;
}

.badge {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 8px;
  height: 8px;
  background: #ef4444;
  border-radius: 50%;
}

.user-avatar {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: #1a9e5c;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.875rem;
}

.page-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
}

.page-header-row {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: center;
  margin-bottom: 1.5rem;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: #0f172a;
}

.page-subtitle {
  margin-top: 0.35rem;
  color: #64748b;
}

.view-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.view-toggle {
  border: 1px solid #d1d5db;
  background: white;
  color: #475569;
  border-radius: 8px;
  padding: 0.6rem 1rem;
  font-weight: 600;
  cursor: pointer;
}

.view-toggle.active {
  background: #1a9e5c;
  border-color: #1a9e5c;
  color: white;
}

.apply-more-btn {
  border: 1px solid #1a9e5c;
  background: #1a9e5c;
  color: white;
  border-radius: 8px;
  padding: 0.6rem 1rem;
  font-weight: 700;
  cursor: pointer;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  background: white;
  border: 1px solid #e6e9ec;
  border-radius: 12px;
  margin-bottom: 1.5rem;
  overflow: hidden;
}

.stat-box {
  padding: 1rem 1.25rem;
  position: relative;
}

.stat-box::after {
  content: '';
  position: absolute;
  top: 18%;
  right: 0;
  width: 1px;
  height: 64%;
  background: #e6e9ec;
}

.stat-box.no-divider::after {
  display: none;
}

.stat-icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 0.7rem;
}

.green-tint {
  background: rgba(26, 158, 92, 0.14);
}

.orange-tint {
  background: rgba(249, 115, 22, 0.16);
}

.red-tint {
  background: rgba(239, 68, 68, 0.15);
}

.stat-number {
  font-size: 1.8rem;
  font-weight: 700;
  color: #0f172a;
}

.stat-label {
  color: #64748b;
  font-size: 0.92rem;
}

.controls-wrap {
  background: white;
  border: 1px solid #e6e9ec;
  border-radius: 12px;
  padding: 1rem;
  margin-bottom: 1rem;
}

.search-sort-row {
  display: flex;
  gap: 0.9rem;
  margin-bottom: 1rem;
}

.search-box {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 0.55rem;
  border: 1px solid #e6e9ec;
  border-radius: 10px;
  padding: 0 0.9rem;
}

.search-input {
  border: none;
  outline: none;
  width: 100%;
  padding: 0.8rem 0;
  font-size: 0.95rem;
  background: transparent;
}

.search-icon {
  color: #64748b;
}

.sort-select {
  border: 1px solid #e6e9ec;
  border-radius: 10px;
  padding: 0.7rem 0.9rem;
  min-width: 130px;
  background: white;
  color: #334155;
}

.filter-tabs {
  display: flex;
  gap: 0.7rem;
  flex-wrap: wrap;
}

.filter-tab {
  border: 1px solid #d1d5db;
  background: white;
  color: #475569;
  border-radius: 999px;
  padding: 0.5rem 1rem;
  font-weight: 600;
  cursor: pointer;
}

.filter-tab.active {
  background: #1a9e5c;
  border-color: #1a9e5c;
  color: white;
}

.cards-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.cards-list.cards-board {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.application-card {
  background: white;
  border: 1px solid #e6e9ec;
  border-radius: 14px;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.04);
  padding: 1.1rem;
}

.application-card + .application-card {
  border-top: 1px solid #e6e9ec;
}

.cards-list.cards-board .application-card + .application-card {
  border-top: 1px solid #e6e9ec;
}

.top-row {
  display: flex;
  justify-content: space-between;
  gap: 0.8rem;
  align-items: flex-start;
}

.title-wrap {
  display: flex;
  gap: 0.9rem;
  align-items: flex-start;
}

.company-avatar {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  color: white;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.offer-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: #0f172a;
}

.company-row {
  margin-top: 0.3rem;
  color: #64748b;
  font-size: 0.92rem;
}

.verified {
  color: #1a9e5c;
  font-weight: 600;
  margin-left: 0.3rem;
}

.status-badge {
  border-radius: 999px;
  padding: 0.35rem 0.75rem;
  font-size: 0.8rem;
  font-weight: 700;
  white-space: nowrap;
}

.status-badge.pending {
  background: rgba(249, 115, 22, 0.16);
  color: #9a3412;
}

.status-badge.accepted {
  background: rgba(26, 158, 92, 0.16);
  color: #166534;
}

.status-badge.rejected {
  background: rgba(239, 68, 68, 0.15);
  color: #991b1b;
}

.details-row {
  margin-top: 0.85rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.9rem;
  color: #64748b;
  font-size: 0.9rem;
}

.skills-row {
  margin-top: 0.85rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
}

.skill-tag {
  border: 1px solid #d1d5db;
  background: white;
  color: #334155;
  border-radius: 999px;
  padding: 0.25rem 0.65rem;
  font-size: 0.82rem;
}

.card-actions {
  margin-top: 1rem;
  display: flex;
  gap: 0.7rem;
}

.cards-list.cards-board .card-actions {
  flex-wrap: wrap;
}

.view-btn {
  border: 1px solid #1a9e5c;
  background: #1a9e5c;
  color: white;
  border-radius: 8px;
  padding: 0.55rem 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 160ms ease-in-out;
}

.view-btn:hover {
  transform: translateY(-1px);
}

.rejected-btn {
  background: transparent;
  border: 1px solid rgba(239, 68, 68, 0.18);
  color: #991b1b;
  box-shadow: inset 0 0 0 1px rgba(239, 68, 68, 0.04);
}

.rejected-btn:hover {
  background: rgba(239, 68, 68, 0.06);
}

.rejected-btn:disabled {
  opacity: 0.85;
  cursor: not-allowed;
  background: rgba(239, 68, 68, 0.02);
}

.rejected-text {
  display: inline-block;
  background: #fff1f2;
  color: #9f1239;
  padding: 0.25rem 0.5rem;
  border-radius: 999px;
  font-weight: 700;
  font-size: 0.85rem;
}

.withdraw-btn {
  border: 1px solid #d1d5db;
  background: white;
  color: #64748b;
  border-radius: 8px;
  padding: 0.55rem 1rem;
  font-weight: 600;
  cursor: pointer;
}

@media (max-width: 1000px) {
  .page-header-row {
    flex-direction: column;
    align-items: flex-start;
  }

  .stats-row {
    grid-template-columns: repeat(2, 1fr);
  }

  .stat-box:nth-child(2)::after {
    display: none;
  }
}

@media (max-width: 768px) {
  .page-content {
    padding: 1rem;
  }

  .search-sort-row {
    flex-direction: column;
  }

  .sort-select {
    width: 100%;
  }

  .nav-links {
    display: none;
  }

  .cards-list.cards-board {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .stats-row {
    grid-template-columns: 1fr;
  }

  .stat-box::after {
    display: none;
  }

  .view-actions {
    width: 100%;
    flex-wrap: wrap;
  }

  .apply-more-btn,
  .view-toggle {
    flex: 1;
  }

  .top-row {
    flex-direction: column;
    align-items: flex-start;
  }

  .card-actions {
    width: 100%;
  }
}

.dark-mode {
  background: #0f172a;
}

.dark-mode .student-navbar,
.dark-mode .application-card,
.dark-mode .controls-wrap,
.dark-mode .stats-row {
  background: #1e293b;
  border-color: #334155;
}

.dark-mode .logo-text,
.dark-mode .page-title,
.dark-mode .offer-title,
.dark-mode .stat-number {
  color: #f1f5f9;
}

.dark-mode .nav-link,
.dark-mode .page-subtitle,
.dark-mode .stat-label,
.dark-mode .company-row,
.dark-mode .details-row,
.dark-mode .search-icon {
  color: #cbd5e1;
}

.dark-mode .nav-link.active {
  color: #1a9e5c;
}

.dark-mode .icon-btn:hover {
  background: #334155;
}

.dark-mode .view-toggle,
.dark-mode .filter-tab,
.dark-mode .sort-select,
.dark-mode .search-box,
.dark-mode .withdraw-btn,
.dark-mode .skill-tag {
  background: #334155;
  border-color: #475569;
  color: #cbd5e1;
}

.dark-mode .search-input {
  color: #f1f5f9;
}

.dark-mode .logout-btn {
  background: rgba(239, 68, 68, 0.2);
  color: #fecaca;
}

.recommendations-section {
  margin-bottom: 2rem;
  background: white;
  border: 2px solid #1a9e5c;
  border-radius: 14px;
  padding: 1.5rem;
}

.section-title {
  font-size: 1.4rem;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 0.2rem;
}

.section-subtitle {
  color: #64748b;
  margin-bottom: 1rem;
  font-size: 0.92rem;
}

.recommendations-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}

.recommendation-card {
  background: linear-gradient(135deg, #f8f9fa 0%, #f0f9f7 100%);
  border: 1px solid #d1f0e6;
  border-radius: 12px;
  padding: 1rem;
  position: relative;
}

.match-badge {
  position: absolute;
  top: 0.7rem;
  right: 0.7rem;
  background: #1a9e5c;
  color: white;
  padding: 0.35rem 0.6rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
}

.matched-skills {
  margin-top: 0.7rem;
  padding-top: 0.7rem;
  border-top: 1px solid #d1f0e6;
}

.matched-label {
  font-size: 0.8rem;
  color: #64748b;
  font-weight: 600;
  margin-bottom: 0.4rem;
}

.matched-skill-tag {
  display: inline-block;
  background: #d1f0e6;
  color: #166534;
  border-radius: 999px;
  padding: 0.2rem 0.5rem;
  font-size: 0.75rem;
  font-weight: 600;
  margin-right: 0.3rem;
  margin-bottom: 0.3rem;
}

.apply-btn {
  width: 100%;
  border: none;
  background: #1a9e5c;
  color: white;
  border-radius: 8px;
  padding: 0.6rem;
  font-weight: 700;
  cursor: pointer;
  margin-top: 0.8rem;
  transition: all 160ms ease-in-out;
}

.apply-btn:hover {
  transform: translateY(-2px);
  background: #15833a;
}

@media (max-width: 1000px) {
  .recommendations-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .recommendations-grid {
    grid-template-columns: 1fr;
  }
}

.dark-mode .recommendations-section {
  background: #1e293b;
  border-color: #1a9e5c;
}

.dark-mode .section-title {
  color: #f1f5f9;
}

.dark-mode .recommendation-card {
  background: #334155;
  border-color: #475569;
}

.dark-mode .matched-label {
  color: #cbd5e1;
}

.dark-mode .matched-skill-tag {
  background: #1a5e3f;
  color: #86efac;
}
</style>
