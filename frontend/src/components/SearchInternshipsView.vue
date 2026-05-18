<template>
  <div class="search-page" :class="{ 'dark-mode': isDarkMode }">
    <!-- Top Navbar -->
    <nav class="student-navbar">
      <div class="nav-container">
        <div class="nav-left">
          <div class="logo-section">
            <img src="/logo.png" alt="Stag.io Logo" class="logo-icon" />
            <span class="logo-text">Stag.io</span>
          </div>
          <div class="nav-links">
            <a href="#" class="nav-link" @click.prevent="router.push('/dashboard')">Dashboard</a>
            <a href="#" class="nav-link active" @click.prevent="router.push('/search-internships')"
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
          <NotificationCenter />
          <button class="logout-btn" @click="handleLogout">Logout</button>
          <div class="user-avatar">AS</div>
        </div>
      </div>
    </nav>

    <!-- Page Content -->
    <main class="search-content">
      <!-- Page Header -->
      <div class="page-header">
        <h1 class="page-title">Search Internships</h1>
        <p class="page-subtitle">
          Discover internship opportunities that match your skills and interests
        </p>
      </div>

      <!-- Tab Bar -->
      <div class="tab-bar">
        <button class="tab-btn" :class="{ active: activeTab === 'all' }" @click="activeTab = 'all'">
          🏢 All Internships
          <span class="tab-badge">{{ internships.length }}</span>
        </button>
        <button
          class="tab-btn"
          :class="{ active: activeTab === 'saved' }"
          @click="activeTab = 'saved'"
        >
          🔖 Saved
        </button>
      </div>

      <!-- Main Layout -->
      <div class="main-layout">
        <!-- LEFT SIDEBAR: Filters -->
        <aside class="sidebar">
          <h2 class="sidebar-title">Filters</h2>

          <!-- Filter 1: Location -->
          <div class="filter-group">
            <label class="filter-label">📍 Location (Wilaya)</label>
            <select v-model="filters.location" class="filter-select">
              <option value="">All Locations</option>
              <option v-for="wilaya in wilayas" :key="wilaya" :value="wilaya">
                {{ wilaya }}
              </option>
            </select>
          </div>

          <!-- Filter 2: Internship Type -->
          <div class="filter-group">
            <label class="filter-label">🏢 Internship Type</label>
            <div class="filter-pills">
              <button
                v-for="type in ['All Types', 'On-site', 'Remote', 'Hybrid']"
                :key="type"
                class="filter-pill"
                :class="{ active: isTypeSelected(type) }"
                @click="toggleType(type)"
              >
                {{ type }}
              </button>
            </div>
          </div>

          <!-- Filter 3: Duration -->
          <div class="filter-group">
            <label class="filter-label">🕐 Duration</label>
            <select v-model="filters.duration" class="filter-select">
              <option value="">All Durations</option>
              <option v-for="dur in [1, 2, 3, 4, 5, 6]" :key="dur" :value="dur">
                {{ dur }} month{{ dur > 1 ? 's' : '' }}
              </option>
            </select>
          </div>

          <!-- Filter 4: Tech Stack -->
          <div class="filter-group">
            <label class="filter-label">⚙️ Tech Stack</label>
            <div class="tech-grid">
              <button
                v-for="tech in skills"
                :key="tech"
                class="tech-pill"
                :class="{ selected: filters.skills.includes(tech) }"
                @click="toggleSkill(tech)"
              >
                {{ tech }}
              </button>
            </div>
          </div>

          <div class="filter-actions">
            <button class="clear-filters-btn" @click="clearFilters">Clear Filters</button>
          </div>
        </aside>

        <!-- RIGHT CONTENT: Search & Results -->
        <section class="content">
          <!-- Search Bar & Sort -->
          <div class="search-sort-row">
            <div class="search-container">
              <span class="search-icon">🔍</span>
              <input
                v-model="searchQuery"
                type="text"
                class="search-input"
                placeholder="Search by title, company, or keyword..."
              />
            </div>
            <select v-model="sortBy" class="sort-select">
              <option value="recent">Most Recent</option>
              <option value="applied">Most Applied</option>
            </select>
          </div>

          <!-- Loading State -->
          <div v-if="loading" class="loading-state">
            <div class="spinner"></div>
            <p>Loading internships...</p>
          </div>

          <!-- Error State -->
          <div v-else-if="error" class="error-state">
            <p>⚠️ {{ error }}</p>
            <button @click="loadOffers" class="retry-btn">Retry</button>
          </div>

          <!-- Results Count -->
          <div v-else class="results-count">
            Showing {{ filteredInternships.length }} internship{{
              filteredInternships.length !== 1 ? 's' : ''
            }}
          </div>

          <!-- Internship Cards Grid -->
          <div v-if="!loading && !error" class="cards-grid">
            <div
              v-for="internship in filteredInternships"
              :key="internship.id"
              class="internship-card"
              :class="{ featured: internship.featured }"
            >
              <!-- Top Section -->
              <div class="card-top">
                <div class="card-header">
                  <div class="company-avatar" :style="{ backgroundColor: internship.color }">
                    <img
                      v-if="internship.companyLogo"
                      :src="internship.companyLogo"
                      :alt="internship.company"
                      class="company-logo-img"
                    />
                    <span v-else>{{ internship.companyInitials }}</span>
                  </div>
                  <div class="title-section">
                    <h3 class="card-title">{{ internship.title }}</h3>
                    <p class="company-name">{{ internship.company }}</p>
                  </div>
                </div>
                <div class="card-badges">
                  <span v-if="internship.featured" class="featured-badge">⭐ Featured</span>
                  <button class="bookmark-btn" @click="toggleBookmark(internship.id)">
                    {{ internship.bookmarked ? '🔖' : '🔖' }}
                  </button>
                </div>
              </div>

              <!-- Verified Badge -->
              <span v-if="internship.verified" class="verified-badge">✅ Verified</span>

              <!-- Info Row -->
              <div class="info-row">
                <span>📍 {{ internship.city }}</span>
                <span class="work-type" :class="internship.type.toLowerCase()">{{
                  internship.type
                }}</span>
                <span v-if="internship.startDate && internship.endDate"
                  >📅 {{ internship.startDate }} – {{ internship.endDate }}</span
                >
                <span v-else>📅 {{ internship.duration }} months</span>
                <span>👤 {{ internship.applied }} applied</span>
              </div>

              <!-- Description -->
              <p class="description">{{ internship.description }}</p>

              <!-- Skills Tags -->
              <div class="skills-tags">
                <span v-for="skill in internship.skills" :key="skill" class="skill-tag">
                  {{ skill }}
                </span>
              </div>

              <!-- Bottom Section -->
              <div class="card-bottom">
                <div class="salary-info">
                  <p class="salary-range">
                    {{ internship.salaryMin }}–{{ internship.salaryMax }} DZD/mo
                  </p>
                  <p class="posted-info">
                    Posted {{ internship.postedDaysAgo }} days ago · Deadline:
                    {{ internship.deadline }}
                  </p>
                </div>
                <button
                  class="apply-btn"
                  :class="{ applied: internship.appliedByStudent }"
                  :disabled="internship.appliedByStudent"
                  @click="openApplyModal(internship)"
                >
                  {{ internship.appliedByStudent ? 'Applied' : 'Apply Now' }}
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>

    <ApplyInternshipModal
      v-model="isApplyModalOpen"
      :internship="selectedInternship"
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
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { authAPI, tokenService, offerAPI, applicationAPI } from '../services/api'
import NotificationCenter from './NotificationCenter.vue'
import ApplyInternshipModal from './ApplyInternshipModal.vue'
import VerificationNoticeModal from './VerificationNoticeModal.vue'

const router = useRouter()
const isDarkMode = ref(false)
const loading = ref(false)
const error = ref(null)
const isApplyModalOpen = ref(false)
const selectedInternship = ref(null)
const applying = ref(false)
const showSuccessToast = ref(false)
const appliedOfferIds = ref(new Set())
const currentUser = ref(tokenService.getUser())
const showVerificationNotice = ref(false)
const verificationNoticeMessage = ref('You need to be verified first to apply for internships.')
const hasActiveInternship = ref(false)
const showActiveInternshipNotice = ref(false)
const activeInternshipOffer = ref(null)

const toggleDarkMode = () => {
  isDarkMode.value = !isDarkMode.value
}

const handleLogout = () => {
  tokenService.clearAuth()
  router.push('/')
}

const loadCurrentUser = async () => {
  try {
    const response = await authAPI.getMe()
    currentUser.value = response?.data?.user || currentUser.value
  } catch (error) {
    console.error('Error loading current user:', error)
  }
}

// Tab state
const activeTab = ref('all')

// Filters state
const filters = ref({
  location: '',
  type: [],
  duration: '',
  skills: [],
})

const searchQuery = ref('')
const sortBy = ref('recent')

// Wilayas list (48 Algerian wilayas)
const wilayas = [
  'Adrar',
  'Chlef',
  'Laghouat',
  'Oum El Bouaghi',
  'Batna',
  'Béjaïa',
  'Biskra',
  'Béchar',
  'Blida',
  'Bouïra',
  'Tamanghasset',
  'Tébessa',
  'Tlemcen',
  'Tiaret',
  'Tizi Ouzou',
  'Alger',
  'Djelfa',
  'Jijel',
  'Sétif',
  'Saïda',
  'Skikda',
  'Sidi Bel Abbès',
  'Annaba',
  'Guelma',
  'Constantine',
  'Médéa',
  'Mostaghanem',
  "M'Sila",
  'Mascara',
  'Ouargla',
  'Oran',
  'El Bayadh',
  'El Taref',
  'Illizi',
  'Bordj Baji Mokhtar',
  'Ouled Djellal',
  'Béni Abbès',
  'In Salah',
  'In Guezzam',
  'Touggourt',
  'Djanet',
  "El M'Ghair",
  'El Meniaâ',
  'Timimoun',
  'Aflou',
  'Aïn Oussera',
  'Barika',
]

const skills = [
  'React',
  'TypeScript',
  'JavaScript',
  'Python',
  'Node.js',
  'PostgreSQL',
  'MongoDB',
  'Docker',
  'AWS',
  'Figma',
  'Machine Learning',
  'TensorFlow',
  'Firebase',
]

// Internships Data - will be loaded from API
const internships = ref([])

// Function to transform API offer data to internship format
const transformOfferToInternship = (offer) => {
  const now = new Date()
  const createdDate = new Date(offer.createdAt)
  const postedDaysAgo = Math.floor((now - createdDate) / (1000 * 60 * 60 * 24))

  const company = offer.company
  const companyInitials =
    company?.companyName
      ?.split(' ')
      .map((word) => word[0])
      .join('')
      .toUpperCase() || 'XX'

  const colors = ['#17a2b8', '#ff9800', '#2196F3', '#9c27b0', '#4CAF50', '#F44336']
  const color = colors[Math.abs(offer.id.charCodeAt(0)) % colors.length]

  const deadline = new Date(offer.applicationDeadline)
  const deadlineStr = deadline.toISOString().split('T')[0]

  return {
    id: offer.id,
    title: offer.jobTitle,
    company: company?.companyName || 'Unknown Company',
    companyInitials,
    companyLogo: company?.logoUrl,
    color,
    city: offer.location,
    type: offer.type.charAt(0).toUpperCase() + offer.type.slice(1),
    duration: offer.duration,
    startDate: offer.startDate ? offer.startDate.split('T')[0] : null,
    endDate: offer.endDate ? offer.endDate.split('T')[0] : null,
    applied: Math.floor(Math.random() * 50) + 5,
    verified: true,
    featured: false,
    bookmarked: false,
    description: offer.description,
    skills: offer.requiredSkills || [],
    salaryMin: offer.salary ? Math.floor(offer.salary * 0.8).toLocaleString() : 'TBD',
    salaryMax: offer.salary ? offer.salary.toLocaleString() : 'TBD',
    postedDaysAgo,
    deadline: deadlineStr,
    appliedByStudent: appliedOfferIds.value.has(offer.id),
  }
}

const loadStudentApplications = async () => {
  try {
    const response = await applicationAPI.getStudentApplications()
    const applications = response?.data?.applications || []

    // Track applied offers
    const ids = new Set(applications.map((app) => app.offerId).filter(Boolean))
    appliedOfferIds.value = ids

    // Check for active (VALIDATED) internship
    const activeInternship = applications.find(
      (app) => app.internshipValidation && app.internshipValidation.status === 'VALIDATED',
    )

    if (activeInternship) {
      hasActiveInternship.value = true
      activeInternshipOffer.value = activeInternship.offer
    } else {
      hasActiveInternship.value = false
      activeInternshipOffer.value = null
    }
  } catch (err) {
    console.error('Error loading student applications:', err)
  }
}

// Load offers from API
const loadOffers = async () => {
  try {
    loading.value = true
    error.value = null
    await loadStudentApplications()
    const response = await offerAPI.getAllOffers()

    if (response.success && response.data?.offers) {
      internships.value = response.data.offers.map(transformOfferToInternship)
    } else {
      error.value = 'Failed to load internships'
    }
  } catch (err) {
    console.error('Error loading offers:', err)
    error.value = err.message || 'Error loading internships'
  } finally {
    loading.value = false
  }
}

// Load offers on component mount
onMounted(() => {
  loadCurrentUser()
  loadOffers()
})

// Methods
const isTypeSelected = (type) => {
  if (type === 'All Types') return filters.value.type.length === 0
  return filters.value.type.includes(type)
}

const toggleType = (type) => {
  if (type === 'All Types') {
    filters.value.type = []
  } else {
    const index = filters.value.type.indexOf(type)
    if (index > -1) {
      filters.value.type.splice(index, 1)
    } else {
      filters.value.type.push(type)
    }
  }
}

const toggleSkill = (skill) => {
  const index = filters.value.skills.indexOf(skill)
  if (index > -1) {
    filters.value.skills.splice(index, 1)
  } else {
    filters.value.skills.push(skill)
  }
}

const toggleBookmark = (id) => {
  const internship = internships.value.find((i) => i.id === id)
  if (internship) {
    internship.bookmarked = !internship.bookmarked
  }
}

const clearFilters = () => {
  filters.value = {
    location: '',
    type: [],
    duration: '',
    skills: [],
  }
}

const openApplyModal = (internship) => {
  if (internship.appliedByStudent) return
  if (currentUser.value?.verified === false) {
    verificationNoticeMessage.value = 'You need to be verified first to apply for internships.'
    showVerificationNotice.value = true
    return
  }
  if (hasActiveInternship.value) {
    showActiveInternshipNotice.value = true
    return
  }
  selectedInternship.value = internship
  isApplyModalOpen.value = true
}

const confirmApplication = async () => {
  if (!selectedInternship.value) return

  try {
    applying.value = true
    await applicationAPI.applyToOffer(selectedInternship.value.id)

    const match = internships.value.find((item) => item.id === selectedInternship.value.id)
    if (match) match.appliedByStudent = true
    appliedOfferIds.value.add(selectedInternship.value.id)

    isApplyModalOpen.value = false
    selectedInternship.value = null

    showSuccessToast.value = true
    setTimeout(() => {
      showSuccessToast.value = false
    }, 2400)
  } catch (err) {
    console.error('Error applying to offer:', err)
    const message = err?.response?.data?.message || 'Failed to submit application'

    if (err?.response?.status === 403 && /verified/i.test(message)) {
      verificationNoticeMessage.value = message
      showVerificationNotice.value = true
      isApplyModalOpen.value = false
      selectedInternship.value = null
      return
    }

    error.value = message
  } finally {
    applying.value = false
  }
}

// Computed
const filteredInternships = computed(() => {
  let results = internships.value

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    results = results.filter(
      (i) =>
        i.title.toLowerCase().includes(query) ||
        i.company.toLowerCase().includes(query) ||
        i.skills.some((s) => s.toLowerCase().includes(query)),
    )
  }

  // Filter by location
  if (filters.value.location) {
    results = results.filter((i) => i.city === filters.value.location)
  }

  // Filter by type
  if (filters.value.type.length > 0) {
    results = results.filter((i) => filters.value.type.includes(i.type))
  }

  // Filter by duration
  if (filters.value.duration) {
    results = results.filter((i) => i.duration === parseInt(filters.value.duration))
  }

  // Filter by skills
  if (filters.value.skills.length > 0) {
    results = results.filter((i) => filters.value.skills.some((skill) => i.skills.includes(skill)))
  }

  // Sort
  if (sortBy.value === 'applied') {
    results.sort((a, b) => b.applied - a.applied)
  } else {
    results.sort((a, b) => a.postedDaysAgo - b.postedDaysAgo)
  }

  return results
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.search-page {
  font-family: 'DM Sans', sans-serif;
  background: #f8f9fa;
  min-height: 100vh;
}

/* ============= NAVBAR ============= */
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
  font-size: 1.3rem;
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
  cursor: pointer;
  flex-shrink: 0;
}

/* ============= CONTENT ============= */
.search-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
}

.page-header {
  margin-bottom: 2rem;
}

.page-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 0.5rem;
}

.page-subtitle {
  font-size: 1rem;
  color: #64748b;
}

/* ============= TAB BAR ============= */
.tab-bar {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
}

.tab-btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 50px;
  background: #e5e7eb;
  color: #374151;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.95rem;
}

.tab-btn.active {
  background: #1a9e5c;
  color: white;
}

.tab-btn:hover {
  background: #1a9e5c;
  color: white;
}

.tab-badge {
  background: rgba(255, 255, 255, 0.3);
  padding: 0.1rem 0.5rem;
  border-radius: 12px;
  font-size: 0.8rem;
}

/* ============= MAIN LAYOUT ============= */
.main-layout {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 2rem;
  align-items: start;
}

/* ============= SIDEBAR ============= */
.sidebar {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e6e9ec;
  height: fit-content;
  max-height: calc(100vh - 120px);
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  position: sticky;
  top: 100px;
}

.sidebar-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 1.5rem;
}

.filter-group {
  margin-bottom: 1.75rem;
}

.filter-label {
  display: block;
  font-size: 0.9rem;
  font-weight: 600;
  color: #0f172a;
  margin-bottom: 0.75rem;
}

.filter-select {
  width: 100%;
  padding: 0.625rem 0.75rem;
  border: 1px solid #e6e9ec;
  border-radius: 8px;
  font-size: 0.9rem;
  color: #0f172a;
  background: white;
  cursor: pointer;
  transition: border-color 0.3s ease;
}

.filter-select:focus {
  outline: none;
  border-color: #1a9e5c;
}

.filter-pills {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.filter-pill {
  padding: 0.5rem 1rem;
  border: 1px solid #cbd5e1;
  border-radius: 50px;
  background: white;
  color: #374151;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.9rem;
}

.filter-pill:hover {
  border-color: #1a9e5c;
}

.filter-pill.active {
  background: #1a9e5c;
  color: white;
  border-color: #1a9e5c;
}

.tech-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.6rem;
}

.tech-pill {
  padding: 0.5rem 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: white;
  color: #374151;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.85rem;
}

.tech-pill:hover {
  border-color: #1a9e5c;
}

.tech-pill.selected {
  background: #1a9e5c;
  color: white;
  border-color: #1a9e5c;
}

.filter-actions {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  margin-top: 0.5rem;
}

.clear-filters-btn {
  width: 100%;
  border-radius: 8px;
  padding: 0.7rem 0.85rem;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.clear-filters-btn {
  border: 1px solid #cbd5e1;
  background: white;
  color: #334155;
}

.clear-filters-btn:hover {
  border-color: #1a9e5c;
  color: #1a9e5c;
}

/* ============= CONTENT AREA ============= */
.content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.search-sort-row {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.search-container {
  flex: 1;
  display: flex;
  align-items: center;
  background: white;
  border: 1px solid #e6e9ec;
  border-radius: 10px;
  padding: 0 1rem;
  gap: 0.75rem;
}

.search-icon {
  font-size: 1.2rem;
  color: #64748b;
}

.search-input {
  flex: 1;
  border: none;
  padding: 0.875rem;
  font-size: 0.95rem;
  outline: none;
  background: transparent;
}

.search-input::placeholder {
  color: #cbd5e1;
}

.sort-select {
  padding: 0.75rem 1rem;
  border: 1px solid #e6e9ec;
  border-radius: 8px;
  font-size: 0.9rem;
  background: white;
  cursor: pointer;
  min-width: 150px;
}

.results-count {
  font-size: 0.9rem;
  color: #64748b;
  font-weight: 500;
}

/* ============= CARDS GRID ============= */
.cards-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
}

.internship-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #e6e9ec;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  transition: all 0.3s ease;
}

.internship-card:hover {
  box-shadow: 0 8px 16px rgba(26, 158, 92, 0.1);
  border-color: #1a9e5c;
}

.internship-card.featured {
  border-left: 3px solid #1a9e5c;
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.card-header {
  display: flex;
  gap: 1rem;
  flex: 1;
}

.company-avatar {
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
  overflow: hidden;
}

.company-logo-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
}

.title-section {
  flex: 1;
}

.card-title {
  font-size: 1rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
}

.company-name {
  font-size: 0.85rem;
  color: #64748b;
  margin: 0.25rem 0 0 0;
}

.card-badges {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.featured-badge {
  background: #fef9c3;
  color: #a16207;
  padding: 0.375rem 0.75rem;
  border-radius: 6px;
  font-size: 0.8rem;
  font-weight: 600;
  white-space: nowrap;
}

.bookmark-btn {
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.verified-badge {
  display: inline-block;
  font-size: 0.8rem;
  font-weight: 600;
  color: #166534;
}

.info-row {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
  font-size: 0.85rem;
  color: #64748b;
}

.work-type {
  display: inline-block;
  padding: 0.25rem 0.6rem;
  border-radius: 6px;
  font-weight: 600;
  font-size: 0.8rem;
  white-space: nowrap;
}

.work-type.on-site {
  background: #e5e7eb;
  color: #374151;
}

.work-type.remote {
  background: #a5f3fc;
  color: #0c4a6e;
}

.work-type.hybrid {
  background: #fed7aa;
  color: #92400e;
}

.description {
  font-size: 0.9rem;
  color: #64748b;
  line-height: 1.5;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-clamp: 2;
  overflow: hidden;
}

.skills-tags {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.skill-tag {
  background: white;
  border: 1px solid #1a9e5c;
  color: #1a9e5c;
  padding: 0.25rem 0.6rem;
  border-radius: 6px;
  font-size: 0.8rem;
  font-weight: 500;
}

.card-bottom {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  border-top: 1px solid #e6e9ec;
  padding-top: 1rem;
}

.salary-info {
  flex: 1;
}

.salary-range {
  font-size: 0.95rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
}

.posted-info {
  font-size: 0.8rem;
  color: #64748b;
  margin: 0.25rem 0 0 0;
}

.apply-btn {
  background: #1a9e5c;
  color: white;
  border: none;
  padding: 0.625rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.9rem;
}

.apply-btn:hover {
  background: #158347;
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

/* ============= RESPONSIVE ============= */
@media (max-width: 1200px) {
  .main-layout {
    grid-template-columns: 240px 1fr;
  }

  .cards-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 900px) {
  .main-layout {
    grid-template-columns: 1fr;
  }

  .sidebar {
    position: static;
    max-height: 55vh;
  }
}

@media (max-width: 768px) {
  .search-content {
    padding: 1rem;
  }

  .page-title {
    font-size: 1.75rem;
  }

  .search-sort-row {
    flex-direction: column;
  }

  .sort-select {
    width: 100%;
  }

  .tech-grid {
    grid-template-columns: repeat(3, 1fr);
  }

  .nav-links {
    display: none;
  }
}

@media (max-width: 560px) {
  .page-title {
    font-size: 1.5rem;
  }

  .tab-bar {
    flex-wrap: wrap;
  }

  .sidebar {
    padding: 1rem;
  }

  .cards-grid {
    gap: 1rem;
  }

  .internship-card {
    padding: 1rem;
  }

  .tech-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .info-row {
    font-size: 0.8rem;
  }

  .apply-btn {
    padding: 0.5rem 1rem;
    font-size: 0.85rem;
  }
}

/* Dark Mode */
.dark-mode {
  background: #0f172a;
}

.dark-mode .student-navbar {
  background: #1e293b;
  border-bottom-color: #334155;
}

.dark-mode .page-title {
  color: #f1f5f9;
}

.dark-mode .sidebar {
  background: #1e293b;
  border-color: #334155;
}

.dark-mode .sidebar-title {
  color: #f1f5f9;
}

.dark-mode .filter-select,
.dark-mode .filter-pill,
.dark-mode .tech-pill {
  background: #334155;
  color: #cbd5e1;
  border-color: #475569;
}

.dark-mode .clear-filters-btn {
  background: #334155;
  color: #cbd5e1;
  border-color: #475569;
}

.dark-mode .clear-filters-btn:hover {
  border-color: #1a9e5c;
  color: #86efac;
}

.dark-mode .search-container {
  background: #1e293b;
  border-color: #334155;
}

.dark-mode .search-input {
  color: #f1f5f9;
}

.dark-mode .sort-select {
  background: #1e293b;
  color: #f1f5f9;
  border-color: #334155;
}

.dark-mode .logout-btn {
  background: rgba(239, 68, 68, 0.2);
  color: #fecaca;
}

.dark-mode .logout-btn:hover {
  background: rgba(239, 68, 68, 0.3);
}

.dark-mode .internship-card {
  background: #1e293b;
  border-color: #334155;
}

.dark-mode .card-title,
.dark-mode .salary-range {
  color: #f1f5f9;
}

/* Loading and Error States */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 2rem;
  text-align: center;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #e5e7eb;
  border-top: 4px solid #10b981;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.loading-state p {
  color: #6b7280;
  font-size: 1rem;
}

.error-state {
  padding: 2rem;
  text-align: center;
  background: #fee2e2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  margin: 2rem 0;
}

.error-state p {
  color: #dc2626;
  margin-bottom: 1rem;
}

.retry-btn {
  background: #ef4444;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: background 0.3s;
}

.retry-btn:hover {
  background: #dc2626;
}

.dark-mode .spinner {
  border-color: #334155;
  border-top-color: #10b981;
}

.dark-mode .loading-state p {
  color: #cbd5e1;
}

.dark-mode .error-state {
  background: rgba(127, 29, 29, 0.2);
  border-color: rgba(239, 68, 68, 0.3);
}

.dark-mode .error-state p {
  color: #fecaca;
}

.dark-mode .success-toast {
  box-shadow: 0 10px 24px rgba(2, 6, 23, 0.5);
}
</style>
