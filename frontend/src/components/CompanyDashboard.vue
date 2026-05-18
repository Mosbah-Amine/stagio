<template>
  <div class="company-dashboard-page">
    <header class="top-nav">
      <div class="nav-left">
        <div class="brand">
          <img src="/logo.png" alt="Stag.io Logo" class="logo-icon" />
          <span class="logo-text">Stag.io</span>
        </div>

        <nav class="nav-links" aria-label="Dashboard navigation">
          <a href="#" class="nav-link active">Dashboard</a>
          <button
            type="button"
            class="nav-link nav-link-btn"
            @click="router.push('/company-dashboard/manage-offers')"
          >
            Manage Offers
          </button>
          <button
            type="button"
            class="nav-link nav-link-btn"
            @click="router.push('/company-dashboard/candidates')"
          >
            Candidates
          </button>
          <button
            type="button"
            class="nav-link nav-link-btn"
            @click="router.push('/company-dashboard/profile')"
          >
            Profile
          </button>
        </nav>
      </div>

      <div class="nav-right">
        <button type="button" class="post-offer-btn" @click="openCreateOfferModal">
          + Post Offer
        </button>
        <button type="button" class="icon-btn" aria-label="Toggle theme">🌙</button>
        <button type="button" class="logout-btn" @click="handleLogout">Logout</button>
        <NotificationCenter />
        <div class="user-avatar" aria-label="Company account">{{ companyHeader.initials }}</div>
      </div>
    </header>

    <main class="dashboard-main">
      <section class="page-header card">
        <div class="header-left">
          <h1>{{ companyHeader.name || 'Company Dashboard' }}</h1>
          <p>📍 {{ companyHeader.location || '-' }} · {{ companyHeader.industry || '-' }}</p>
        </div>
        <div class="header-right"></div>
      </section>

      <section class="stats-row">
        <article v-for="stat in stats" :key="stat.label" class="card stat-card">
          <span class="stat-icon" :style="{ backgroundColor: stat.iconColor }">{{
            stat.icon
          }}</span>
          <p class="stat-value">{{ stat.value }}</p>
          <p class="stat-label">{{ stat.label }}</p>
          <p class="stat-sublabel">{{ stat.sublabel }}</p>
        </article>
      </section>

      <section class="announce-banner">
        <div class="announce-left">
          <span class="announce-icon">📣</span>
          <div>
            <p class="announce-text">Post a new offer and reach matched students instantly</p>
            <p class="announce-subtext">
              Your latest offer will appear in student recommendations.
            </p>
          </div>
        </div>
        <button type="button" class="post-new-btn" @click="openCreateOfferModal">
          + Post New Offer
        </button>
      </section>

      <section class="content-grid">
        <div class="left-column">
          <article class="card panel">
            <div class="panel-head">
              <div>
                <h2>Offer Performance</h2>
                <p>{{ offerPerformanceSubtitle }}</p>
              </div>
              <a
                href="#"
                class="panel-link"
                @click.prevent="router.push('/company-dashboard/manage-offers')"
                >Manage All →</a
              >
            </div>

            <p v-if="!offers.length" class="offer-meta">No offers found yet.</p>

            <div v-for="(offer, index) in offers" :key="offer.id" class="offer-row">
              <div class="offer-top">
                <h3>{{ offer.title }}</h3>
                <span class="days-pill">{{ offer.daysLeft }} left</span>
              </div>
              <p class="offer-meta">📍 {{ offer.location }} · {{ offer.workType }}</p>
              <p class="offer-meta">👤 {{ offer.applicants }} applicants · {{ offer.status }}</p>
              <div class="progress-track">
                <span class="progress-fill" :style="{ width: offer.progress }"></span>
              </div>
              <div class="offer-bottom">
                <span>Deadline: {{ offer.deadline }}</span>
                <a
                  href="#"
                  class="panel-link"
                  @click.prevent="
                    router.push({
                      path: '/company-dashboard/candidates',
                      query: { offerId: offer.id },
                    })
                  "
                  >Review applicants →</a
                >
              </div>
              <hr v-if="index < offers.length - 1" />
            </div>
          </article>

          <article class="card panel">
            <div class="panel-head">
              <div>
                <h2>Recent Applicants</h2>
                <p>Latest {{ applicants.length }} of {{ totalApplicantsCount }} total</p>
              </div>
              <a
                href="#"
                class="panel-link"
                @click.prevent="router.push('/company-dashboard/candidates')"
                >View All →</a
              >
            </div>

            <p v-if="!applicants.length" class="offer-meta">No applicants yet.</p>

            <div v-for="(applicant, index) in applicants" :key="applicant.id" class="applicant-row">
              <div class="applicant-main">
                <div class="applicant-avatar" :style="{ backgroundColor: applicant.avatarColor }">
                  {{ applicant.initials }}
                </div>
                <div class="applicant-content">
                  <div class="applicant-name-row">
                    <p class="applicant-name">{{ applicant.name }}</p>
                    <span v-if="applicant.verified" class="verified-badge">✓ Verified</span>
                  </div>
                  <p class="applicant-meta">{{ applicant.role }} · {{ applicant.university }}</p>
                  <div class="tags-line">
                    <span
                      v-for="tag in applicant.tags.slice(0, 3)"
                      :key="`${applicant.name}-${tag}`"
                      class="tag"
                      >{{ tag }}</span
                    >
                    <span v-if="applicant.tags.length > 3" class="tag overflow"
                      >+{{ applicant.tags.length - 3 }}</span
                    >
                  </div>
                </div>
              </div>
              <div class="applicant-actions">
                <span class="status-badge" :class="applicant.statusClass">{{
                  applicant.status
                }}</span>
                <button
                  type="button"
                  class="review-btn"
                  @click="router.push('/company-dashboard/candidates')"
                >
                  Review
                </button>
              </div>
              <hr v-if="index < applicants.length - 1" />
            </div>
          </article>

          <article class="card panel">
            <div class="panel-head">
              <div>
                <h2>Candidate Pipeline</h2>
                <p>{{ pendingApplicants }} need your attention</p>
              </div>
              <a
                href="#"
                class="panel-link"
                @click.prevent="router.push('/company-dashboard/candidates')"
                >View All →</a
              >
            </div>

            <div class="filter-tabs">
              <button
                v-for="tab in pipelineTabs"
                :key="tab"
                type="button"
                class="filter-tab"
                :class="{ active: activePipelineTab === tab }"
                @click="activePipelineTab = tab"
              >
                {{ tab }}
              </button>
            </div>

            <div class="pipeline-grid">
              <article v-for="stage in pipelineStages" :key="stage.name" class="pipeline-stage">
                <p class="stage-name">{{ stage.name }}</p>
                <p class="stage-count">{{ stage.count }}</p>
                <p class="stage-percent">{{ stage.percent }}</p>
                <span class="stage-dot" :style="{ backgroundColor: stage.color }"></span>
              </article>
            </div>

            <div class="segmented-bar" aria-label="Pipeline distribution">
              <span
                v-for="stage in pipelineStages"
                :key="`segment-${stage.name}`"
                class="segment"
                :style="{ width: stage.percent, background: stage.color }"
              ></span>
            </div>

            <p class="pipeline-note">AWAITING REVIEW</p>
          </article>
        </div>

        <aside class="right-column">
          <article class="card panel">
            <div class="panel-head simple">
              <h2>Quick Actions</h2>
            </div>

            <button type="button" class="quick-main-btn" @click="openCreateOfferModal">
              + Create New Offer
            </button>

            <div class="quick-list">
              <button
                type="button"
                class="quick-row"
                @click="router.push('/company-dashboard/candidates')"
              >
                <span>👥 Browse Candidates</span>
                <span class="orange-badge">{{ pendingApplicants }}</span>
              </button>
              <button
                type="button"
                class="quick-row"
                @click="router.push('/company-dashboard/manage-offers')"
              >
                <span>📊 View Offers</span>
              </button>
              <button
                type="button"
                class="quick-row"
                @click="router.push('/company-dashboard/profile')"
              >
                <span>🏢 Update Profile</span>
              </button>
            </div>
          </article>

          <article class="card panel">
            <div class="panel-head">
              <h2>Application Volume</h2>
              <a
                href="#"
                class="panel-link"
                @click.prevent="router.push('/company-dashboard/candidates')"
                >Full report →</a
              >
            </div>

            <div v-for="row in applicationVolume" :key="row.label" class="volume-row">
              <div class="volume-top">
                <span>{{ row.label }}</span>
                <span>{{ row.value }}</span>
              </div>
              <div class="progress-track small">
                <span class="progress-fill" :style="{ width: row.progress }"></span>
              </div>
            </div>
          </article>
        </aside>
      </section>

      <CreateOfferModal v-model="isCreateModalOpen" @offer-created="loadDashboardData" />

      <VerificationNoticeModal
        v-model="showVerificationNotice"
        title="Verification required"
        :message="verificationNoticeMessage"
      />
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { authAPI, companyAPI, tokenService } from '../services/api'
import NotificationCenter from './NotificationCenter.vue'
import CreateOfferModal from './CreateOfferModal.vue'
import VerificationNoticeModal from './VerificationNoticeModal.vue'

const router = useRouter()

const handleLogout = () => {
  tokenService.clearAuth()
  router.push('/')
}

const isCreateModalOpen = ref(false)
const currentUser = ref(tokenService.getUser())
const showVerificationNotice = ref(false)
const verificationNoticeMessage = ref('You need to be verified first to post offers.')
const companyHeader = ref({ name: '', location: '', industry: '', initials: 'CO' })

const offers = ref([])
const applicants = ref([])
const stats = ref([])
const pipelineStages = ref([])
const applicationVolume = ref([])
const pipelineTabs = ref(['All Offers'])
const activePipelineTab = ref('All Offers')
const totalApplicantsCount = ref(0)

const pendingApplicants = computed(
  () => applicants.value.filter((item) => item.status === 'Pending').length,
)

const offerPerformanceSubtitle = computed(() => {
  const active = offers.value.filter((offer) => offer.statusRaw === 'active').length
  const closed = offers.value.filter((offer) => offer.statusRaw !== 'active').length
  return `${active} active · ${closed} closed`
})

const initialsFromText = (text) =>
  String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join('') || 'CO'

const formatType = (value) => {
  const type = String(value || '').toLowerCase()
  if (type === 'onsite') return 'On-site'
  if (type === 'remote') return 'Remote'
  if (type === 'hybrid') return 'Hybrid'
  return value || '-'
}

const formatDate = (value) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return date.toISOString().slice(0, 10)
}

const daysLeftLabel = (value) => {
  if (!value) return '0d'
  const today = new Date()
  const deadline = new Date(value)
  const diffMs = deadline.getTime() - today.getTime()
  const days = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)))
  return `${days}d`
}

const toDisplayStatus = (status) => {
  const value = String(status || 'PENDING').toUpperCase()
  if (value === 'ACCEPTED') return 'Accepted'
  if (value === 'REJECTED') return 'Rejected'
  return 'Pending'
}

const resolveVerificationStatus = async () => {
  try {
    const response = await authAPI.getMe()
    const user = response?.data?.user
    if (user) {
      currentUser.value = user
      tokenService.setUser(user)
    }
    return user?.verified
  } catch (error) {
    console.error('Error resolving verification status:', error)
    return currentUser.value?.verified
  }
}

const openCreateOfferModal = async () => {
  const verified = await resolveVerificationStatus()

  if (verified === false) {
    verificationNoticeMessage.value = 'You need to be verified first to post offers.'
    showVerificationNotice.value = true
    return
  }

  isCreateModalOpen.value = true
}

const loadCurrentUser = async () => {
  try {
    const response = await authAPI.getMe()
    const user = response?.data?.user || currentUser.value
    currentUser.value = user
    if (user) tokenService.setUser(user)
  } catch (error) {
    console.error('Error loading current user:', error)
  }
}

const loadDashboardData = async () => {
  try {
    const [profileResponse, offersResponse, candidatesResponse] = await Promise.all([
      companyAPI.getProfile(),
      companyAPI.getCompanyOffers(),
      companyAPI.getCandidates(),
    ])

    const profileData = profileResponse?.data || {}
    const user = profileData.user || {}
    const profile = profileData.profile || {}

    companyHeader.value = {
      name: profile.companyName || user.name || 'Company',
      location: profile.address || 'Location not set',
      industry: profile.industry || 'Industry not set',
      initials: initialsFromText(profile.companyName || user.name),
    }

    const rawOffers = offersResponse?.data?.offers || []
    const maxApplicants = Math.max(...rawOffers.map((offer) => offer?._count?.applications || 0), 1)

    offers.value = rawOffers.map((offer) => {
      const applicantsCount = offer?._count?.applications || 0
      const progress = Math.max(8, Math.round((applicantsCount / maxApplicants) * 100))
      return {
        id: offer.id,
        title: offer.jobTitle,
        location: offer.location,
        workType: formatType(offer.type),
        applicants: applicantsCount,
        status: String(offer.status || 'active').toUpperCase(),
        statusRaw: String(offer.status || 'active').toLowerCase(),
        daysLeft: daysLeftLabel(offer.applicationDeadline),
        deadline: formatDate(offer.applicationDeadline),
        progress: `${progress}%`,
      }
    })

    const rawApplications = candidatesResponse?.data?.applications || []
    applicants.value = rawApplications.slice(0, 6).map((application) => {
      const student = application.student || {}
      const studentProfile = student.studentProfile || {}
      const name = student.name || 'Unknown Student'
      return {
        id: application.id,
        initials: initialsFromText(name),
        avatarColor: '#1a9e5c',
        name,
        role: application.offer?.jobTitle || 'Internship Applicant',
        university: studentProfile.university || 'Unknown University',
        verified: Boolean(application.student?.verified),
        tags: Array.isArray(studentProfile.skills) ? studentProfile.skills : [],
        status: toDisplayStatus(application.status),
        statusClass: toDisplayStatus(application.status).toLowerCase(),
      }
    })

    const pending = rawApplications.filter(
      (item) => toDisplayStatus(item.status) === 'Pending',
    ).length
    const accepted = rawApplications.filter(
      (item) => toDisplayStatus(item.status) === 'Accepted',
    ).length
    const rejected = rawApplications.filter(
      (item) => toDisplayStatus(item.status) === 'Rejected',
    ).length
    totalApplicantsCount.value = rawApplications.length

    const activeOffers = rawOffers.filter(
      (offer) => String(offer.status || '').toLowerCase() === 'active',
    ).length
    const closedOffers = rawOffers.length - activeOffers

    stats.value = [
      {
        icon: '💼',
        iconColor: '#dcfce7',
        value: String(activeOffers),
        label: 'Active Offers',
        sublabel: `${closedOffers} closed`,
      },
      {
        icon: '👤',
        iconColor: '#dbeafe',
        value: String(rawApplications.length),
        label: 'Total Applicants',
        sublabel: `${accepted} accepted`,
      },
      {
        icon: '🕒',
        iconColor: '#ffedd5',
        value: String(pending),
        label: 'Pending Review',
        sublabel: 'Need action',
      },
      {
        icon: '❌',
        iconColor: '#fee2e2',
        value: String(rejected),
        label: 'Rejected',
        sublabel: 'Updated from applications',
      },
    ]

    const byOffer = rawApplications.reduce((acc, item) => {
      const title = item.offer?.jobTitle || 'Unknown Offer'
      acc[title] = (acc[title] || 0) + 1
      return acc
    }, {})
    pipelineTabs.value = ['All Offers', ...Object.keys(byOffer)]

    const total = rawApplications.length || 1
    pipelineStages.value = [
      {
        name: 'Pending Review',
        count: pending,
        percent: `${Math.round((pending / total) * 100)}%`,
        color: '#f59e0b',
      },
      {
        name: 'Accepted',
        count: accepted,
        percent: `${Math.round((accepted / total) * 100)}%`,
        color: '#1a9e5c',
      },
      {
        name: 'Rejected',
        count: rejected,
        percent: `${Math.round((rejected / total) * 100)}%`,
        color: '#ef4444',
      },
    ]

    const now = Date.now()
    const weekAgo = now - 7 * 24 * 60 * 60 * 1000
    const monthAgo = now - 30 * 24 * 60 * 60 * 1000
    const thisWeek = rawApplications.filter(
      (item) => new Date(item.createdAt).getTime() >= weekAgo,
    ).length
    const thisMonth = rawApplications.filter(
      (item) => new Date(item.createdAt).getTime() >= monthAgo,
    ).length
    const conversion = rawApplications.length ? `${accepted} / ${rawApplications.length}` : '0 / 0'

    applicationVolume.value = [
      {
        label: 'This Week',
        value: String(thisWeek),
        progress: `${Math.max(5, Math.round((thisWeek / Math.max(rawApplications.length, 1)) * 100))}%`,
      },
      {
        label: 'This Month',
        value: String(thisMonth),
        progress: `${Math.max(5, Math.round((thisMonth / Math.max(rawApplications.length, 1)) * 100))}%`,
      },
      {
        label: 'Conversion Rate',
        value: conversion,
        progress: `${Math.max(5, Math.round((accepted / Math.max(rawApplications.length, 1)) * 100))}%`,
      },
    ]
  } catch (error) {
    console.error('Error loading company dashboard data:', error)
    stats.value = []
    offers.value = []
    applicants.value = []
    totalApplicantsCount.value = 0
    pipelineStages.value = []
    applicationVolume.value = []
  }
}

onMounted(() => {
  loadCurrentUser()
  loadDashboardData()
})
</script>

<style scoped>
.company-dashboard-page {
  min-height: 100vh;
  background: #ffffff;
  color: #0d1f2d;
}

.top-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  background: #ffffff;
  position: sticky;
  top: 0;
  z-index: 10;
}

.nav-left,
.nav-right {
  display: flex;
  align-items: center;
  gap: 1.2rem;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-weight: 800;
}

.logo-icon {
  height: 2rem;
  width: auto;
}

.logo-text {
  font-size: 1.3rem;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.5px;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.nav-link {
  color: #5f6f7a;
  font-weight: 600;
  padding-bottom: 0.35rem;
  border-bottom: 2px solid transparent;
}

.nav-link-btn {
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: inherit;
  font-family: inherit;
}

.nav-link.active {
  color: #0d1f2d;
  border-bottom-color: #1a9e5c;
}

.post-offer-btn {
  border: none;
  border-radius: 999px;
  padding: 0.6rem 1rem;
  background: #1a9e5c;
  color: #ffffff;
  font-weight: 700;
  cursor: pointer;
}

.icon-btn {
  border: 1px solid #d1d5db;
  background: #ffffff;
  border-radius: 999px;
  width: 2.2rem;
  height: 2.2rem;
  cursor: pointer;
}

.logout-btn {
  border: none;
  background: #fee2e2;
  color: #991b1b;
  border-radius: 999px;
  padding: 0.5rem 0.8rem;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
}

.logout-btn:hover {
  background: #fecaca;
}

.user-avatar {
  width: 2.2rem;
  height: 2.2rem;
  border-radius: 999px;
  background: #0ea5a8;
  color: #ffffff;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.dashboard-main {
  padding: 1.4rem;
  background: #f8f9fa;
}

.card {
  background: #ffffff;
  border: 1px solid #e6e9ec;
  border-radius: 14px;
}

.page-header {
  padding: 1.2rem;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.page-header h1 {
  margin: 0;
  font-size: clamp(1.4rem, 2.5vw, 2rem);
  line-height: 1.2;
}

.page-header p {
  margin: 0.4rem 0 0;
  color: #6b7280;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  font-weight: 700;
}

.stats-row {
  margin-top: 1rem;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.8rem;
}

.stat-card {
  padding: 0.95rem;
}

.stat-icon {
  width: 1.8rem;
  height: 1.8rem;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 0.55rem;
  font-size: 0.95rem;
}

.stat-value {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 800;
}

.stat-label {
  margin: 0.15rem 0 0;
  font-weight: 700;
}

.stat-sublabel {
  margin: 0.15rem 0 0;
  color: #6b7280;
  font-size: 0.88rem;
}

.announce-banner {
  margin-top: 1rem;
  background: #ecfdf3;
  border: 1px solid #bbf7d0;
  border-radius: 14px;
  padding: 0.95rem 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.announce-left {
  display: flex;
  align-items: flex-start;
  gap: 0.7rem;
}

.announce-icon {
  color: #1a9e5c;
  font-size: 1.1rem;
}

.announce-text {
  margin: 0;
  font-weight: 700;
}

.announce-text strong {
  color: #1a9e5c;
}

.announce-subtext {
  margin: 0.2rem 0 0;
  color: #64748b;
  font-size: 0.9rem;
}

.post-new-btn {
  border: none;
  border-radius: 10px;
  padding: 0.6rem 0.95rem;
  background: #1a9e5c;
  color: #ffffff;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
}

.content-grid {
  margin-top: 1rem;
  display: grid;
  grid-template-columns: 1.85fr 1fr;
  gap: 0.9rem;
}

.left-column,
.right-column {
  display: grid;
  gap: 0.9rem;
  align-content: start;
}

.panel {
  padding: 1rem;
}

.panel-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.8rem;
  margin-bottom: 0.8rem;
}

.panel-head h2 {
  margin: 0;
  font-size: 1.08rem;
}

.panel-head p {
  margin: 0.2rem 0 0;
  color: #6b7280;
  font-size: 0.9rem;
}

.panel-link {
  color: #1a9e5c;
  font-weight: 700;
  white-space: nowrap;
  font-size: 0.92rem;
}

.offer-row h3 {
  margin: 0;
  font-size: 1rem;
}

.offer-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.6rem;
}

.days-pill {
  background: #f3f4f6;
  color: #4b5563;
  border-radius: 999px;
  padding: 0.2rem 0.55rem;
  font-size: 0.74rem;
  font-weight: 700;
}

.offer-meta {
  margin: 0.35rem 0 0;
  color: #64748b;
  font-size: 0.9rem;
}

.progress-track {
  margin-top: 0.6rem;
  width: 100%;
  height: 8px;
  background: #e5e7eb;
  border-radius: 999px;
  overflow: hidden;
}

.progress-fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: #1a9e5c;
}

.offer-bottom {
  margin-top: 0.6rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.8rem;
  color: #6b7280;
  font-size: 0.88rem;
}

.offer-row hr,
.applicant-row hr {
  border: none;
  border-top: 1px solid #e8edf1;
  margin: 0.9rem 0;
}

.applicant-row {
  margin-top: 0.2rem;
}

.applicant-main {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.8rem;
}

.applicant-avatar {
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 999px;
  color: #ffffff;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.applicant-content {
  flex: 1;
}

.applicant-name {
  margin: 0;
  font-weight: 700;
}

.applicant-name span {
  color: #6b7280;
  font-weight: 500;
}

.applicant-meta {
  margin: 0.25rem 0 0;
  color: #64748b;
  font-size: 0.9rem;
}

.tags-line {
  margin-top: 0.45rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.tag {
  background: #f2f4f7;
  color: #526170;
  border-radius: 999px;
  padding: 0.2rem 0.5rem;
  font-size: 0.74rem;
  font-weight: 600;
}

.tag.overflow {
  color: #6b7280;
}

.applicant-actions {
  min-width: 110px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.4rem;
}

.status-badge {
  font-size: 0.72rem;
  font-weight: 700;
  border-radius: 999px;
  padding: 0.2rem 0.5rem;
}

.status-badge.pending {
  background: #ffedd5;
  color: #c2410c;
}

.status-badge.accepted {
  background: #dcfce7;
  color: #166534;
}

.status-badge.rejected {
  background: #ffe4e6;
  color: #be123c;
}

.review-btn {
  border: none;
  background: transparent;
  color: #1a9e5c;
  font-weight: 700;
  cursor: pointer;
}

.filter-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-bottom: 0.8rem;
}

.filter-tab {
  border: 1px solid #dce2e8;
  background: #ffffff;
  color: #5f6f7a;
  border-radius: 999px;
  font-size: 0.77rem;
  font-weight: 700;
  padding: 0.34rem 0.62rem;
  cursor: pointer;
}

.filter-tab.active {
  border-color: #1a9e5c;
  color: #ffffff;
  background: #1a9e5c;
}

.pipeline-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.6rem;
}

.pipeline-stage {
  border: 1px solid #e6eaef;
  border-radius: 12px;
  padding: 0.65rem;
  text-align: center;
}

.stage-name {
  margin: 0;
  color: #64748b;
  font-size: 0.77rem;
}

.stage-count {
  margin: 0.2rem 0 0;
  font-size: 1.2rem;
  font-weight: 800;
}

.stage-percent {
  margin: 0.1rem 0 0;
  font-size: 0.8rem;
  color: #64748b;
}

.stage-dot {
  display: inline-block;
  width: 0.42rem;
  height: 0.42rem;
  border-radius: 999px;
  margin-top: 0.35rem;
}

.segmented-bar {
  margin-top: 0.8rem;
  width: 100%;
  height: 10px;
  border-radius: 999px;
  overflow: hidden;
  display: flex;
  background: #edf2f5;
}

.segment {
  height: 100%;
}

.pipeline-note {
  margin: 0.6rem 0 0;
  text-align: center;
  color: #8b96a3;
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  font-weight: 700;
}

.panel-head.simple {
  margin-bottom: 0.75rem;
}

.quick-main-btn {
  width: 100%;
  border: none;
  border-radius: 10px;
  background: #1a9e5c;
  color: #ffffff;
  font-weight: 700;
  padding: 0.7rem 0.9rem;
  cursor: pointer;
}

.quick-list {
  margin-top: 0.65rem;
}

.quick-row {
  width: 100%;
  border: none;
  border-bottom: 1px solid #e8edf1;
  background: transparent;
  padding: 0.72rem 0.1rem;
  text-align: left;
  font-weight: 600;
  color: #334155;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
}

.orange-badge {
  background: #ffedd5;
  color: #c2410c;
  border-radius: 999px;
  padding: 0.15rem 0.42rem;
  font-size: 0.72rem;
  font-weight: 700;
}

.volume-row + .volume-row {
  margin-top: 0.75rem;
}

.volume-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #475569;
  font-size: 0.9rem;
}

.progress-track.small {
  margin-top: 0.38rem;
  height: 7px;
}

@media (max-width: 1100px) {
  .stats-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .content-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 780px) {
  .top-nav {
    flex-wrap: wrap;
  }

  .nav-left {
    width: 100%;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.7rem;
  }

  .nav-links {
    width: 100%;
    overflow-x: auto;
    padding-bottom: 0.15rem;
  }

  .nav-right {
    width: 100%;
    justify-content: flex-end;
  }

  .page-header {
    flex-direction: column;
  }

  .header-right {
    width: 100%;
    justify-content: flex-start;
  }

  .announce-banner {
    flex-direction: column;
    align-items: flex-start;
  }

  .post-new-btn {
    width: 100%;
  }

  .applicant-main {
    flex-direction: column;
  }

  .applicant-actions {
    align-items: flex-start;
  }

  .pipeline-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .dashboard-main {
    padding: 0.85rem;
  }

  .stats-row {
    grid-template-columns: 1fr;
  }
}
</style>
