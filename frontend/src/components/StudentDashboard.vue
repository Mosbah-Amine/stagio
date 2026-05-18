<template>
  <div class="dashboard" :class="{ 'dark-mode': isDarkMode }">
    <!-- Top Navbar -->
    <nav class="student-navbar">
      <div class="nav-container">
        <div class="nav-left">
          <div class="logo-section">
            <img src="/logo.png" alt="Stag.io Logo" class="logo-icon" />
            <span class="logo-text">Stag.io</span>
          </div>

          <div class="nav-links">
            <a href="#" class="nav-link active" @click.prevent="router.push('/dashboard')"
              >Dashboard</a
            >
            <a href="#" class="nav-link" @click.prevent="router.push('/search-internships')"
              >Search Internships</a
            >
            <a href="#" class="nav-link" @click.prevent="router.push('/my-applications')"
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
          <div class="user-avatar">{{ userInitials }}</div>
        </div>
      </div>
    </nav>

    <!-- Main Content -->
    <div class="dashboard-content">
      <!-- Page Header -->
      <div class="page-header">
        <h1 class="page-title">Welcome back, {{ userName }}!</h1>
        <p class="page-subtitle">
          Track your internship applications and discover new opportunities
        </p>
      </div>

      <!-- Stats Cards Row -->
      <div class="stats-row">
        <div v-for="stat in stats" :key="stat.id" class="stat-card">
          <div class="stat-icon" :style="{ backgroundColor: stat.bgColor }">
            {{ stat.icon }}
          </div>
          <div class="stat-content">
            <div class="stat-number">{{ stat.number }}</div>
            <div class="stat-label">{{ stat.label }}</div>
          </div>
        </div>
      </div>

      <!-- Main Content Row: Recent Applications + Notifications -->
      <div class="content-row">
        <!-- SECTION 3: Recent Applications -->
        <div class="applications-section-new">
          <div class="section-header">
            <div class="header-left-recent">
              <h2 class="section-title">Recent Applications</h2>
              <span class="total-badge">{{ applications.length }} total</span>
            </div>
            <a href="#" class="view-all-link" @click.prevent="router.push('/my-applications')"
              >View All →</a
            >
          </div>

          <div class="applications-list-new">
            <div v-for="app in recentApplications" :key="app.id" class="application-row">
              <div class="app-avatar" :style="{ backgroundColor: app.color }">
                {{ app.initials }}
              </div>
              <div class="app-info">
                <p class="app-title">
                  {{ app.title }} ·
                  <span class="app-company">{{ app.company }} · 📍 {{ app.city }}</span>
                </p>
                <p class="app-dates">
                  📅 Applied: {{ app.appliedDate }} · 🕐 Deadline: {{ app.deadline }}
                </p>
              </div>
              <span class="app-status-badge" :class="`status-${app.status.toLowerCase()}`">
                {{ app.status }}
              </span>
            </div>
          </div>
        </div>

        <!-- Notifications -->
        <div class="notifications-section">
          <div class="section-header">
            <h2 class="section-title">Notifications</h2>
          </div>
          <div class="section-divider"></div>

          <div class="notifications-list">
            <div
              v-for="notification in notificationsList"
              :key="notification.id"
              class="notification-item"
            >
              <div class="notification-dot" :class="{ unread: notification.unread }"></div>
              <div class="notification-content">
                <p class="notification-text">{{ notification.text }}</p>
                <span class="notification-time">{{ notification.time }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- SECTION 1: Recommended for You -->
      <section class="recommended-section">
        <div class="section-header">
          <div class="header-left">
            <span class="sparkle-icon">✨</span>
            <div>
              <h2 class="section-title">Recommended for You</h2>
              <p class="section-subtitle">Based on live offers: {{ topSkillsSummary }}</p>
            </div>
          </div>
          <a href="#" class="browse-all-link" @click.prevent="router.push('/search-internships')"
            >Browse all →</a
          >
        </div>
        <div class="offers-list">
          <div v-for="offer in visibleRecommendedOffers" :key="offer.id" class="offer-row">
            <div class="offer-left">
              <div class="company-avatar" :style="{ backgroundColor: offer.companyColor }">
                {{ offer.companyInitials }}
              </div>
              <div class="offer-info">
                <div class="offer-title-line">
                  <h3 class="offer-title">{{ offer.title }}</h3>
                  <span v-if="offer.verified" class="verified-badge">✅ Verified</span>
                </div>
                <p class="company-location">{{ offer.company }} · 📍 {{ offer.city }}</p>
                <div class="offer-meta">
                  <span class="work-type" :class="offer.type.toLowerCase()">{{ offer.type }}</span>
                  <span class="meta-dot">·</span>
                  <span v-if="offer.startDate && offer.endDate"
                    >{{ offer.startDate }} – {{ offer.endDate }}</span
                  >
                  <span v-else>{{ offer.duration }} months</span>
                  <span class="meta-dot">·</span>
                  <span>{{ offer.salaryMin }}–{{ offer.salaryMax }} DZD/mo</span>
                </div>
                <div class="skills-matched">
                  <span class="skills-label">Matched skills:</span>
                  <span
                    v-for="skill in offer.matchedSkills"
                    :key="skill"
                    class="skill-pill"
                    :class="{ matched: true }"
                  >
                    <span class="checkmark">✓</span>
                    {{ skill }}
                  </span>
                </div>
              </div>
            </div>
            <div class="offer-right">
              <div class="match-badge" :class="offer.matchLevel.toLowerCase().replace(' ', '-')">
                {{ offer.matchLevel }} · {{ offer.matchPercent }}%
              </div>
              <div class="applied-count">{{ offer.applied }} applied</div>
              <button
                class="apply-btn"
                :class="{ applied: appliedOfferIds.has(offer.id) }"
                :disabled="appliedOfferIds.has(offer.id)"
                @click="openApplyModal(offer)"
              >
                {{ appliedOfferIds.has(offer.id) ? 'Applied' : 'Apply →' }}
              </button>
            </div>
          </div>
          <button
            v-if="!showMoreOffers && showMoreLabel"
            class="show-more-btn"
            @click="showMoreOffers = true"
          >
            {{ showMoreLabel }}
          </button>
          <template v-if="showMoreOffers">
            <div v-for="offer in moreOffers" :key="offer.id" class="offer-row">
              <div class="offer-left">
                <div class="company-avatar" :style="{ backgroundColor: offer.companyColor }">
                  {{ offer.companyInitials }}
                </div>
                <div class="offer-info">
                  <div class="offer-title-line">
                    <h3 class="offer-title">{{ offer.title }}</h3>
                    <span v-if="offer.verified" class="verified-badge">✅ Verified</span>
                  </div>
                  <p class="company-location">{{ offer.company }} · 📍 {{ offer.city }}</p>
                  <div class="offer-meta">
                    <span class="work-type" :class="offer.type.toLowerCase()">{{
                      offer.type
                    }}</span>
                    <span class="meta-dot">·</span>
                    <span v-if="offer.startDate && offer.endDate"
                      >{{ offer.startDate }} – {{ offer.endDate }}</span
                    >
                    <span v-else>{{ offer.duration }} months</span>
                    <span class="meta-dot">·</span>
                    <span>{{ offer.salaryMin }}–{{ offer.salaryMax }} DZD/mo</span>
                  </div>
                  <div class="skills-matched">
                    <span class="skills-label">Matched skills:</span>
                    <span
                      v-for="skill in offer.matchedSkills"
                      :key="skill"
                      class="skill-pill"
                      :class="{ matched: true }"
                    >
                      <span class="checkmark">✓</span>
                      {{ skill }}
                    </span>
                  </div>
                </div>
              </div>
              <div class="offer-right">
                <div class="match-badge" :class="offer.matchLevel.toLowerCase().replace(' ', '-')">
                  {{ offer.matchLevel }} · {{ offer.matchPercent }}%
                </div>
                <div class="applied-count">{{ offer.applied }} applied</div>
                <button
                  class="apply-btn"
                  :class="{ applied: appliedOfferIds.has(offer.id) }"
                  :disabled="appliedOfferIds.has(offer.id)"
                  @click="openApplyModal(offer)"
                >
                  {{ appliedOfferIds.has(offer.id) ? 'Applied' : 'Apply →' }}
                </button>
              </div>
            </div>
          </template>
        </div>
      </section>

      <ApplyInternshipModal
        v-model="isApplyModalOpen"
        :internship="selectedOffer"
        :loading="applying"
        @confirm="confirmApplication"
      />

      <VerificationNoticeModal
        v-model="showVerificationNotice"
        title="Verification required"
        :message="verificationNoticeMessage"
      />

      <VerificationNoticeModal
        v-model="showActiveInternshipNotice"
        title="Active Internship"
        :message="`You cannot apply to a new internship while you have an active one. Please finish your current internship at ${activeInternshipOffer?.company?.companyName || 'your current company'} before applying to another one.`"
      />

      <Transition name="toast-fade">
        <div v-if="showSuccessToast" class="success-toast">Application submitted successfully!</div>
      </Transition>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  authAPI,
  applicationAPI,
  offerAPI,
  studentAPI,
  tokenService,
  notificationAPI,
} from '../services/api'
import ApplyInternshipModal from './ApplyInternshipModal.vue'
import VerificationNoticeModal from './VerificationNoticeModal.vue'
import NotificationCenter from './NotificationCenter.vue'

const router = useRouter()

// Dark Mode State
const isDarkMode = ref(false)

const toggleDarkMode = () => {
  isDarkMode.value = !isDarkMode.value
}

const handleLogout = () => {
  tokenService.clearAuth()
  router.push('/')
}

// Show More Offers Toggle
const showMoreOffers = ref(false)
const isApplyModalOpen = ref(false)
const selectedOffer = ref(null)
const applying = ref(false)
const showSuccessToast = ref(false)
const appliedOfferIds = ref(new Set())
const currentUser = ref(tokenService.getUser())
const showVerificationNotice = ref(false)
const verificationNoticeMessage = ref('You need to be verified first to apply for internships.')
const allOffers = ref([])
const applications = ref([])
const studentProfile = ref(null)
const recommendedOffers = ref([])
const hasActiveInternship = ref(false)
const showActiveInternshipNotice = ref(false)
const activeInternshipOffer = ref(null)

const userName = computed(() => {
  const name = String(currentUser.value?.name || '').trim()
  return name ? name.split(/\s+/)[0] : 'Student'
})

const userInitials = computed(() => {
  const words = String(currentUser.value?.name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  return (
    words
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase())
      .join('') || 'ST'
  )
})

const loadCurrentUser = async () => {
  try {
    const response = await authAPI.getMe()
    currentUser.value = response?.data?.user || currentUser.value
  } catch (error) {
    console.error('Error loading current user:', error)
  }
}

const openApplyModal = (offer) => {
  if (appliedOfferIds.value.has(offer.id)) return
  if (currentUser.value?.verified === false) {
    verificationNoticeMessage.value = 'You need to be verified first to apply for internships.'
    showVerificationNotice.value = true
    return
  }
  if (hasActiveInternship.value) {
    showActiveInternshipNotice.value = true
    return
  }
  selectedOffer.value = offer
  isApplyModalOpen.value = true
}

const colorFromId = (id) => {
  const palette = ['#17a2b8', '#ff9800', '#2196f3', '#9c27b0', '#4caf50', '#f44336']
  const source = String(id || '0')
  return palette[Math.abs(source.charCodeAt(0)) % palette.length]
}

const initialsFromName = (name) => {
  const words = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  return (
    words
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase())
      .join('') || 'CO'
  )
}

const formatDate = (value) => {
  if (!value) return '-'
  return String(value).split('T')[0]
}

const toDisplayStatus = (status) => {
  const value = String(status || 'PENDING').toUpperCase()
  if (value === 'ACCEPTED' || value === 'VALIDATED') return 'Accepted'
  if (value === 'REJECTED') return 'Rejected'
  return 'Pending'
}

const toUiType = (type) => {
  const value = String(type || '').toLowerCase()
  if (value === 'onsite') return 'On-site'
  if (value === 'hybrid') return 'Hybrid'
  if (value === 'remote') return 'Remote'
  return '-'
}

const calculateSkillMatch = (studentSkills, requiredSkills) => {
  if (!requiredSkills || requiredSkills.length === 0) return 0

  const matchCount = requiredSkills.filter((skill) =>
    studentSkills.some((s) => s.toLowerCase() === skill.toLowerCase()),
  ).length

  return (matchCount / requiredSkills.length) * 100
}

const timeAgo = (value) => {
  if (!value) return 'recently'
  const diffMs = Date.now() - new Date(value).getTime()
  const diffHours = Math.max(1, Math.floor(diffMs / (1000 * 60 * 60)))
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`
  const diffDays = Math.floor(diffHours / 24)
  return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`
}

const mapOfferToCard = (offer) => {
  const company = offer?.company || {}
  const salary = Number(offer?.salary || 0)
  const requiredSkills = Array.isArray(offer?.requiredSkills) ? offer.requiredSkills : []

  return {
    id: offer.id,
    title: offer.jobTitle || 'Internship Offer',
    company: company.companyName || 'Unknown Company',
    companyInitials: initialsFromName(company.companyName),
    companyColor: colorFromId(offer.id),
    city: offer.location || '-',
    verified: Boolean(company.user?.verified),
    type: toUiType(offer.type),
    duration: Number(offer.duration || 0),
    startDate: offer.startDate ? offer.startDate.split('T')[0] : null,
    endDate: offer.endDate ? offer.endDate.split('T')[0] : null,
    salaryMin: salary ? Math.floor(salary * 0.8).toLocaleString() : 'TBD',
    salaryMax: salary ? salary.toLocaleString() : 'TBD',
    skills: requiredSkills.slice(0, 5).map((name) => ({ name, matched: false })),
    matchLevel: appliedOfferIds.value.has(offer.id) ? 'Applied' : 'Open',
    matchPercent: appliedOfferIds.value.has(offer.id) ? 100 : 0,
    applied: Number(offer?._count?.applications || 0),
  }
}

const mapApplicationToCard = (application) => {
  const offer = application.offer || {}
  const companyName = offer.company?.companyName || 'Unknown Company'

  return {
    id: application.id,
    title: offer.jobTitle || 'Internship Application',
    company: companyName,
    initials: initialsFromName(companyName),
    color: colorFromId(application.id),
    city: offer.location || '-',
    appliedDate: formatDate(application.createdAt),
    deadline: formatDate(offer.applicationDeadline),
    status: toDisplayStatus(application.status),
    createdAt: application.createdAt,
  }
}

const loadOffers = async () => {
  try {
    const response = await offerAPI.getAllOffers({ status: 'active' })
    const list = response?.data?.offers || []
    allOffers.value = list.map(mapOfferToCard)
  } catch (error) {
    console.error('Error loading dashboard offers:', error)
    allOffers.value = []
  }
}

const loadRecommendations = async () => {
  try {
    // Get student profile for skills
    const profileResponse = await studentAPI.getProfile()
    studentProfile.value = profileResponse.data
    const studentSkills = profileResponse?.data?.profile?.skills || []

    // Get all available offers
    const offersResponse = await offerAPI.getAllOffers({ status: 'active' })
    const allOffersData = offersResponse?.data?.offers || []

    // Use appliedOfferIds set populated by loadStudentApplications()
    const appliedIds = appliedOfferIds.value || new Set()

    // Filter and score offers
    const scoredOffers = allOffersData
      .filter((offer) => !appliedIds.has(offer.id))
      .map((offer) => {
        const company = offer.company || {}
        const requiredSkills = offer.requiredSkills || []
        const matchPercentage = calculateSkillMatch(studentSkills, requiredSkills)

        return {
          id: offer.id,
          title: offer.jobTitle || 'Internship Offer',
          company: company.companyName || 'Unknown Company',
          companyInitials: initialsFromName(company.companyName),
          companyColor: colorFromId(offer.id),
          city: offer.location || '-',
          verified: Boolean(company.user?.verified),
          type: toUiType(offer.type),
          duration: Number(offer.duration || 0),
          salaryMin: offer.salary ? Math.floor(offer.salary * 0.8).toLocaleString() : 'TBD',
          salaryMax: offer.salary ? offer.salary.toLocaleString() : 'TBD',
          matchPercentage: matchPercentage,
          matchedSkills: requiredSkills.filter((skill) =>
            studentSkills.some((s) => s.toLowerCase() === skill.toLowerCase()),
          ),
          skills: requiredSkills.slice(0, 5).map((name) => ({ name, matched: true })),
          matchLevel:
            matchPercentage >= 50
              ? 'Strong Match'
              : matchPercentage >= 25
                ? 'Good Match'
                : 'Fair Match',
          matchPercent: Math.round(matchPercentage),
          applied: Number(offer?._count?.applications || 0),
        }
      })
      .filter((offer) => offer.matchPercentage >= 50)
      .sort((a, b) => b.matchPercentage - a.matchPercentage)
      .slice(0, 4)

    recommendedOffers.value = scoredOffers
  } catch (error) {
    console.error('Error loading recommendations:', error)
    recommendedOffers.value = []
  }
}

const loadStudentApplications = async () => {
  try {
    const response = await applicationAPI.getStudentApplications()
    const list = response?.data?.applications || []
    applications.value = list.map(mapApplicationToCard)
    appliedOfferIds.value = new Set(list.map((application) => application.offerId).filter(Boolean))

    // Check for active (VALIDATED) internship
    const activeInternship = list.find(
      (app) => app.internshipValidation && app.internshipValidation.status === 'VALIDATED',
    )

    if (activeInternship) {
      hasActiveInternship.value = true
      activeInternshipOffer.value = activeInternship.offer
    } else {
      hasActiveInternship.value = false
      activeInternshipOffer.value = null
    }
  } catch (error) {
    console.error('Error loading student applications:', error)
    applications.value = []
    appliedOfferIds.value = new Set()
  }
}

const confirmApplication = async () => {
  if (!selectedOffer.value) return

  try {
    applying.value = true
    await applicationAPI.applyToOffer(selectedOffer.value.id)
    appliedOfferIds.value.add(selectedOffer.value.id)
    isApplyModalOpen.value = false
    selectedOffer.value = null

    await loadStudentApplications()
    await loadOffers()

    showSuccessToast.value = true
    setTimeout(() => {
      showSuccessToast.value = false
    }, 2400)
  } catch (error) {
    console.error('Error applying from dashboard:', error)
    const message = error?.response?.data?.message || 'Unable to submit your application right now.'
    if (error?.response?.status === 403 && /verified/i.test(message)) {
      verificationNoticeMessage.value = message
      showVerificationNotice.value = true
      isApplyModalOpen.value = false
      selectedOffer.value = null
      return
    }
  } finally {
    applying.value = false
  }
}

onMounted(async () => {
  loadCurrentUser()
  await loadStudentApplications()
  await loadOffers()
  await loadRecommendations()
  await loadNotifications()
})

const visibleRecommendedOffers = computed(() => recommendedOffers.value.slice(0, 4))
const moreOffers = computed(() => allOffers.value.slice(4))
const showMoreLabel = computed(() => {
  const remaining = moreOffers.value.length
  return remaining > 0 ? `∨ Show ${remaining} more match${remaining === 1 ? '' : 'es'}` : ''
})

const recentApplications = computed(() => applications.value.slice(0, 4))

const topSkillsSummary = computed(() => {
  if (recommendedOffers.value.length === 0) {
    return 'latest internship requirements'
  }

  const counter = new Map()
  recommendedOffers.value.forEach((offer) => {
    ;(offer.matchedSkills || []).forEach((skill) => {
      const name = String(skill || '').trim()
      if (!name) return
      counter.set(name, (counter.get(name) || 0) + 1)
    })
  })

  const top = [...counter.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([name]) => name)

  return top.length ? top.join(', ') : 'latest internship requirements'
})

const stats = computed(() => {
  const pending = applications.value.filter((item) => item.status === 'Pending').length
  const accepted = applications.value.filter((item) => item.status === 'Accepted').length

  return [
    {
      id: 1,
      icon: '📄',
      number: applications.value.length,
      label: 'Applications Sent',
      bgColor: '#3B82F6',
    },
    {
      id: 2,
      icon: '🕐',
      number: pending,
      label: 'Pending Review',
      bgColor: '#F59E0B',
    },
    {
      id: 3,
      icon: '✓',
      number: accepted,
      label: 'Accepted',
      bgColor: '#10B981',
    },
    {
      id: 4,
      icon: '💼',
      number: allOffers.value.length,
      label: 'Active Offers',
      bgColor: '#8B5CF6',
    },
  ]
})

const notificationsList = ref([])

const loadNotifications = async () => {
  try {
    const res = await notificationAPI.getNotifications()
    const list = (res.notifications || []).map((n) => ({
      id: n.id,
      text: n.message || n.title || '',
      time: timeAgo(n.createdAt),
      unread: n.read === false,
      raw: n,
    }))
    // show most recent first
    notificationsList.value = list.slice(0, 10)
  } catch (e) {
    console.error('Failed to load notifications for dashboard', e)
    notificationsList.value = []
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.dashboard {
  font-family: 'DM Sans', sans-serif;
  background: #f8f9fa;
  min-height: 100vh;
}

/* Navbar */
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
  letter-spacing: -0.5px;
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
  transition: all 0.3s ease;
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
  gap: 1.5rem;
}

.icon-btn {
  background: none;
  border: none;
  font-size: 1.25rem;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 8px;
  transition: background 0.3s ease;
  display: flex;
  align-items: center;
  min-width: 44px;
  height: 44px;
  justify-content: center;
}

.icon-btn:hover {
  background: #f3f4f6;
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
  border: 2px solid white;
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
  cursor: pointer;
  flex-shrink: 0;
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

/* Dashboard Content */
.dashboard-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
}

/* Page Header */
.page-header {
  margin-bottom: 2rem;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 0.5rem;
}

.page-subtitle {
  font-size: 1rem;
  color: #64748b;
}

/* Stats Row */
.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: white;
  border-radius: 14px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  display: flex;
  align-items: center;
  gap: 1rem;
}

.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.stat-content {
  flex: 1;
}

.stat-number {
  font-size: 1.75rem;
  font-weight: 700;
  color: #0f172a;
  line-height: 1;
  margin-bottom: 0.25rem;
}

.stat-label {
  font-size: 0.875rem;
  color: #64748b;
  font-weight: 500;
}

/* Content Row */
.content-row {
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 1.5rem;
}

/* Section Styles */
.applications-section,
.notifications-section {
  background: white;
  border-radius: 14px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  padding: 1.5rem;
  margin-bottom: 2rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.section-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #0f172a;
}

.view-all-link {
  color: #0ea5a0;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.9rem;
}

.view-all-link:hover {
  text-decoration: underline;
}

.section-divider {
  height: 1px;
  background: #e5e7eb;
  margin-bottom: 1.5rem;
}

/* Applications List */
.applications-list {
  display: flex;
  flex-direction: column;
}

.application-card {
  padding: 1rem 0;
}

.application-content {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.application-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.job-title {
  font-size: 1rem;
  font-weight: 600;
  color: #0f172a;
  margin-bottom: 0.25rem;
}

.company-name {
  font-size: 0.875rem;
  color: #64748b;
}

.status-badge {
  padding: 0.375rem 0.875rem;
  border-radius: 50px;
  font-size: 0.8rem;
  font-weight: 600;
  white-space: nowrap;
}

.status-pending {
  background: #fef9c3;
  color: #a16207;
}

.status-accepted {
  background: #dcfce7;
  color: #166534;
}

.status-refused {
  background: #fee2e2;
  color: #991b1b;
}

.application-footer {
  display: flex;
  gap: 1.5rem;
}

.date-info {
  font-size: 0.85rem;
  color: #64748b;
}

.application-divider {
  height: 1px;
  background: #f3f4f6;
  margin-top: 1rem;
}

/* Notifications List */
.notifications-list {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.notification-item {
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;
}

.notification-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #94a3b8;
  margin-top: 0.25rem;
  flex-shrink: 0;
}

.notification-dot.unread {
  background: #3b82f6;
}

.notification-content {
  flex: 1;
}

.notification-text {
  font-size: 0.9rem;
  color: #0f172a;
  font-weight: 500;
  margin-bottom: 0.25rem;
  line-height: 1.4;
}

.notification-time {
  font-size: 0.8rem;
  color: #94a3b8;
}

/* SECTION 1: Recommended Offers */
.recommended-section {
  background: white;
  border-radius: 14px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  padding: 2rem;
  margin-bottom: 2rem;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.sparkle-icon {
  font-size: 1.5rem;
}

.section-subtitle {
  font-size: 0.85rem;
  color: #64748b;
  font-weight: 500;
  margin-top: 0.25rem;
}

.browse-all-link {
  color: #1a9e5c;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.95rem;
  transition: color 0.3s ease;
}

.browse-all-link:hover {
  color: #158347;
  text-decoration: underline;
}

.offers-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.offer-row {
  display: flex;
  justify-content: space-between;
  align-items: stretch;
  padding: 1.5rem;
  background: #f8f9fa;
  border-radius: 10px;
  border: 1px solid #e6e9ec;
  transition: all 0.3s ease;
}

.offer-row:hover {
  background: white;
  border-color: #1a9e5c;
}

.offer-left {
  display: flex;
  gap: 1.5rem;
  flex: 1;
}

.company-avatar {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 1.1rem;
  flex-shrink: 0;
}

.offer-info {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
}

.offer-title-line {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.offer-title {
  font-size: 1rem;
  font-weight: 700;
  color: #0f172a;
}

.verified-badge {
  font-size: 0.8rem;
  font-weight: 600;
}

.company-location {
  font-size: 0.9rem;
  color: #64748b;
  margin: 0;
}

.offer-meta {
  font-size: 0.85rem;
  color: #64748b;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.work-type {
  display: inline-block;
  padding: 0.25rem 0.7rem;
  border-radius: 6px;
  font-weight: 600;
  font-size: 0.8rem;
  white-space: nowrap;
}

.work-type.on-site {
  background: #e5e7eb;
  color: #374151;
}

.work-type.hybrid {
  background: #fed7aa;
  color: #92400e;
}

.work-type.remote {
  background: #a5f3fc;
  color: #0c4a6e;
}

.meta-dot {
  color: #cbd5e1;
}

.skills-matched {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex-wrap: wrap;
  margin-top: 0.25rem;
}

.skills-label {
  font-size: 0.85rem;
  color: #64748b;
  font-weight: 500;
}

.skill-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.3rem 0.7rem;
  border-radius: 20px;
  font-size: 0.8rem;
  background: #e5e7eb;
  color: #374151;
  white-space: nowrap;
}

.skill-pill.matched {
  background: #dcfce7;
  color: #166534;
}

.checkmark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  font-size: 0.75rem;
}

.offer-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.75rem;
  min-width: 140px;
}

.match-badge {
  padding: 0.375rem 0.875rem;
  border-radius: 50px;
  font-size: 0.8rem;
  font-weight: 600;
  white-space: nowrap;
}

.match-badge.strong-match {
  background: #dcfce7;
  color: #166534;
}

.match-badge.partial-match {
  background: #fed7aa;
  color: #92400e;
}

.applied-count {
  font-size: 0.8rem;
  color: #64748b;
  white-space: nowrap;
}

.apply-btn {
  background: #1a1f2e;
  color: white;
  border: none;
  padding: 0.5rem 1.2rem;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.apply-btn:hover {
  background: #0f172a;
  transform: translateY(-2px);
}

.apply-btn.applied,
.apply-btn:disabled {
  background: #cbd5e1;
  color: #475569;
  cursor: not-allowed;
  transform: none;
}

.success-toast {
  position: fixed;
  top: 1.2rem;
  right: 1.2rem;
  background: #1a9e5c;
  color: #ffffff;
  padding: 0.75rem 1rem;
  border-radius: 10px;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.25);
  z-index: 2100;
  font-weight: 600;
  font-size: 0.88rem;
}

.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: opacity 0.2s ease;
}

.toast-fade-enter-from,
.toast-fade-leave-to {
  opacity: 0;
}

.show-more-btn {
  width: 100%;
  padding: 1rem;
  border: 2px dashed #cbd5e1;
  background: white;
  border-radius: 10px;
  color: #64748b;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.95rem;
}

.show-more-btn:hover {
  border-color: #1a9e5c;
  color: #1a9e5c;
}

/* SECTION 3: Recent Applications (New Layout) */
.applications-section-new {
  background: white;
  border-radius: 14px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  padding: 1.5rem;
  margin-bottom: 2rem;
}

.header-left-recent {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.total-badge {
  color: #64748b;
  font-size: 0.85rem;
  font-weight: 500;
}

.applications-list-new {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.application-row {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.25rem;
  background: #f8f9fa;
  border-radius: 10px;
  border: 1px solid #e6e9ec;
  transition: all 0.3s ease;
}

.application-row:hover {
  background: white;
  border-color: #1a9e5c;
}

.app-avatar {
  width: 50px;
  height: 50px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 0.95rem;
  flex-shrink: 0;
}

.app-info {
  flex: 1;
}

.app-title {
  font-size: 0.95rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
}

.app-company {
  color: #64748b;
  font-weight: 500;
}

.app-dates {
  font-size: 0.8rem;
  color: #64748b;
  margin: 0.25rem 0 0 0;
}

.app-status-badge {
  padding: 0.375rem 0.875rem;
  border-radius: 50px;
  font-size: 0.8rem;
  font-weight: 600;
  white-space: nowrap;
}

.status-pending {
  background: #fef9c3;
  color: #a16207;
}

.status-accepted {
  background: #dcfce7;
  color: #166534;
}

.status-rejected {
  background: #fee2e2;
  color: #991b1b;
}

/* Responsive */
@media (max-width: 1024px) {
  .content-row {
    grid-template-columns: 1fr;
  }

  .stats-row {
    grid-template-columns: repeat(2, 1fr);
  }

  .nav-links {
    display: none;
  }
}

/* Responsive */
@media (max-width: 1024px) {
  .content-row {
    grid-template-columns: 1fr;
  }

  .stats-row {
    grid-template-columns: repeat(2, 1fr);
  }

  .nav-links {
    display: none;
  }
}

@media (max-width: 640px) {
  .stats-row {
    grid-template-columns: 1fr;
  }

  .dashboard-content {
    padding: 1rem;
  }

  .page-title {
    font-size: 1.5rem;
  }

  .nav-container {
    padding: 1rem;
  }

  .application-header {
    flex-direction: column;
  }

  .status-badge {
    align-self: flex-start;
  }
}

/* Dark Mode Styles */
.dashboard.dark-mode {
  background: #0f172a;
}

.dark-mode .student-navbar {
  background: #1e293b;
  border-bottom-color: #334155;
}

.dark-mode .logo-text {
  color: #f1f5f9;
}

.dark-mode .nav-link {
  color: #cbd5e1;
}

.dark-mode .nav-link.active,
.dark-mode .nav-link:hover {
  color: #1a9e5c;
  background: rgba(26, 158, 92, 0.1);
}

.dark-mode .icon-btn {
  color: #cbd5e1;
  background: #334155;
}

.dark-mode .icon-btn:hover {
  background: #475569;
}

.dark-mode .user-avatar {
  background: #0ea5a0;
}

.dark-mode .dashboard-content {
  background: #0f172a;
}

.dark-mode .page-title {
  color: #f1f5f9;
}

.dark-mode .page-subtitle {
  color: #94a3b8;
}

.dark-mode .stat-card {
  background: #1e293b;
  border-color: #334155;
}

.dark-mode .stat-number {
  color: #f1f5f9;
}

.dark-mode .stat-label {
  color: #94a3b8;
}

.dark-mode .applications-section,
.dark-mode .notifications-section {
  background: #1e293b;
  border-color: #334155;
}

.dark-mode .section-title {
  color: #f1f5f9;
}

.dark-mode .view-all {
  color: #0ea5a0;
}

.dark-mode .application-card {
  background: #0f172a;
  border-color: #334155;
}

.dark-mode .application-card:hover {
  border-color: #0ea5a0;
}

.dark-mode .job-title {
  color: #f1f5f9;
}

.dark-mode .company-name {
  color: #94a3b8;
}

.dark-mode .application-dates {
  color: #64748b;
}

.dark-mode .notification-card {
  background: #0f172a;
  border-color: #334155;
}

.dark-mode .notification-card.unread {
  background: rgba(14, 165, 160, 0.05);
  border-color: #0ea5a0;
}

.dark-mode .notification-text {
  color: #cbd5e1;
}

.dark-mode .notification-time {
  color: #64748b;
}
</style>
