<template>
  <div class="manage-offers-page">
    <header class="top-nav">
      <div class="nav-left">
        <div class="brand" @click="router.push('/')">
          <img src="/logo.png" alt="Stag.io Logo" class="logo-icon" />
          <span class="logo-text">Stag.io</span>
        </div>

        <nav class="nav-links" aria-label="Dashboard navigation">
          <button type="button" class="nav-link" @click="router.push('/company-dashboard')">
            Dashboard
          </button>
          <button type="button" class="nav-link active">Manage Offers</button>
          <button
            type="button"
            class="nav-link"
            @click="router.push('/company-dashboard/candidates')"
          >
            Candidates
          </button>
          <button type="button" class="nav-link" @click="router.push('/company-dashboard/profile')">
            Profile
          </button>
        </nav>
      </div>

      <div class="nav-right">
        <button type="button" class="post-offer-btn" @click="isCreateModalOpen = true">
          + Post Offer
        </button>
        <button type="button" class="icon-btn" aria-label="Toggle theme">🌙</button>
        <NotificationCenter />
        <button type="button" class="logout-btn" @click="handleLogout">Logout</button>
        <div class="user-avatar" aria-label="TechCorp account">TC</div>
      </div>
    </header>

    <main class="page-main">
      <section class="page-header">
        <div>
          <h1>Manage Offers</h1>
          <p>{{ offers.length }} total offers — {{ activeOffersCount }} active</p>
        </div>
        <button type="button" class="create-offer-btn" @click="isCreateModalOpen = true">
          + Create Offer
        </button>
      </section>

      <section class="search-filter-bar">
        <div class="search-box">
          <span class="search-icon">🔎</span>
          <input v-model="searchTerm" type="text" placeholder="Search offers..." />
        </div>

        <div class="filters" role="tablist" aria-label="Offer status filters">
          <button
            v-for="tab in tabs"
            :key="tab"
            type="button"
            class="filter-tab"
            :class="{ active: activeFilter === tab }"
            @click="activeFilter = tab"
          >
            {{ tab }}
          </button>
        </div>
      </section>

      <section class="offers-list" aria-label="Company offers list">
        <article v-for="offer in filteredOffers" :key="offer.id" class="offer-item">
          <div class="offer-content">
            <div class="offer-top">
              <h2>{{ offer.title }}</h2>
              <div class="badges">
                <span class="status-badge" :class="offer.status.toLowerCase()">{{
                  offer.status
                }}</span>
                <span class="work-badge" :class="workTypeClass(offer.workType)">{{
                  offer.workType
                }}</span>
              </div>
            </div>

            <p class="offer-description">{{ offer.description }}</p>

            <div class="offer-info-row">
              <span>📍 {{ offer.city }}</span>
              <span>🕐 {{ offer.duration }}</span>
              <span>💰 {{ offer.salary }} DZD/month</span>
              <span>📅 Deadline: {{ offer.deadline }}</span>
              <span>👤 {{ offer.applicants }} applicants</span>
            </div>

            <div class="tags-row">
              <span v-for="tag in offer.tags" :key="`${offer.title}-${tag}`" class="tag">{{
                tag
              }}</span>
            </div>
          </div>

          <div class="offer-actions">
            <button type="button" class="action-btn" @click="openCandidatesModal(offer)">
              <span>👤</span> Candidates
            </button>
            <button type="button" class="action-btn" @click="openEditModal(offer)">
              <span>✏️</span> Edit
            </button>
            <button type="button" class="action-btn delete" @click="openDeleteModal(offer)">
              <span>🗑️</span> Delete
            </button>
          </div>
        </article>

        <p v-if="isLoading" class="empty-state">Loading offers...</p>
        <p v-if="loadError" class="empty-state">{{ loadError }}</p>

        <p v-if="!isLoading && !loadError && filteredOffers.length === 0" class="empty-state">
          No offers match your search/filter.
        </p>
      </section>

      <Transition name="modal-fade">
        <div
          v-if="isCandidatesModalOpen"
          class="modal-overlay"
          @click="isCandidatesModalOpen = false"
        >
          <div class="modal-card" @click.stop>
            <header class="modal-header">
              <h2>Candidates — {{ selectedOffer?.title }}</h2>
              <button type="button" class="close-btn" @click="isCandidatesModalOpen = false">
                ✕
              </button>
            </header>
            <div class="modal-body">
              <p v-if="candidatesLoading" class="modal-note">Loading candidates...</p>
              <p v-else-if="offerCandidates.length === 0" class="modal-note">
                No candidates for this offer yet.
              </p>
              <div v-else class="candidates-list">
                <article
                  v-for="candidate in offerCandidates"
                  :key="candidate.id"
                  class="candidate-row"
                >
                  <div>
                    <div class="candidate-name-row">
                      <p class="candidate-name">{{ candidate.name }}</p>
                      <span v-if="candidate.verified" class="verified-badge">✓ Verified</span>
                    </div>
                    <p class="candidate-meta">{{ candidate.university }} · {{ candidate.major }}</p>
                  </div>
                  <span class="status-badge" :class="candidate.status.toLowerCase()">{{
                    candidate.status
                  }}</span>
                </article>
              </div>
            </div>
          </div>
        </div>
      </Transition>

      <Transition name="modal-fade">
        <div v-if="isEditModalOpen" class="modal-overlay" @click="closeEditModal">
          <div class="modal-card" @click.stop>
            <header class="modal-header">
              <h2>Edit Offer</h2>
              <button type="button" class="close-btn" @click="closeEditModal">✕</button>
            </header>
            <div class="modal-body">
              <div class="field-group">
                <label>Job Title</label>
                <input v-model="editForm.jobTitle" type="text" />
              </div>
              <div class="field-group">
                <label>Description</label>
                <textarea v-model="editForm.description" rows="4"></textarea>
              </div>
              <div class="two-col">
                <div class="field-group">
                  <label>Location</label>
                  <input v-model="editForm.location" type="text" />
                </div>
                <div class="field-group">
                  <label>Type</label>
                  <select v-model="editForm.type">
                    <option value="onsite">On-site</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="remote">Remote</option>
                  </select>
                </div>
              </div>
              <div class="two-col">
                <div class="field-group">
                  <label>Duration (months)</label>
                  <input v-model.number="editForm.duration" type="number" min="1" />
                </div>
                <div class="field-group">
                  <label>Salary (DZD/month)</label>
                  <input v-model.number="editForm.salary" type="number" min="0" />
                </div>
              </div>
              <div class="field-group">
                <label>Application Deadline</label>
                <input v-model="editForm.applicationDeadline" type="date" />
              </div>
              <div class="field-group">
                <label>Required Skills (comma separated)</label>
                <input v-model="editForm.skillsText" type="text" />
              </div>
              <p v-if="editError" class="empty-state">{{ editError }}</p>
            </div>
            <footer class="modal-footer">
              <button type="button" class="action-btn" @click="closeEditModal">Cancel</button>
              <button
                type="button"
                class="create-offer-btn"
                :disabled="editSubmitting"
                @click="saveEditOffer"
              >
                {{ editSubmitting ? 'Saving...' : 'Save Changes' }}
              </button>
            </footer>
          </div>
        </div>
      </Transition>

      <Transition name="modal-fade">
        <div v-if="isDeleteModalOpen" class="modal-overlay" @click="closeDeleteModal">
          <div class="confirm-card" @click.stop>
            <h3>Delete Offer</h3>
            <p>Are you sure you want to delete "{{ selectedOffer?.title }}"?</p>
            <div class="confirm-actions">
              <button type="button" class="action-btn" @click="closeDeleteModal">Cancel</button>
              <button
                type="button"
                class="action-btn delete"
                :disabled="deleting"
                @click="confirmDeleteOffer"
              >
                {{ deleting ? 'Deleting...' : 'Delete' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <CreateOfferModal v-model="isCreateModalOpen" @offer-created="loadOffers" />
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { companyAPI, tokenService } from '../services/api'
import NotificationCenter from './NotificationCenter.vue'
import CreateOfferModal from './CreateOfferModal.vue'

const router = useRouter()

const handleLogout = () => {
  tokenService.clearAuth()
  router.push('/')
}

const searchTerm = ref('')
const activeFilter = ref('All')
const tabs = ['All', 'Active', 'Draft', 'Closed']
const isCreateModalOpen = ref(false)
const offers = ref([])
const isLoading = ref(false)
const loadError = ref('')
const isCandidatesModalOpen = ref(false)
const isEditModalOpen = ref(false)
const isDeleteModalOpen = ref(false)
const selectedOffer = ref(null)
const candidatesLoading = ref(false)
const offerCandidates = ref([])
const editSubmitting = ref(false)
const editError = ref('')
const deleting = ref(false)
const editForm = ref({
  id: '',
  jobTitle: '',
  description: '',
  location: '',
  type: 'onsite',
  duration: 1,
  salary: '',
  applicationDeadline: '',
  skillsText: '',
})

const mapOffer = (offer) => {
  const status = String(offer.status || 'active')
  const normalizedStatus =
    status.toLowerCase() === 'active'
      ? 'Active'
      : status.toLowerCase() === 'draft'
        ? 'Draft'
        : 'Closed'

  const type = String(offer.type || 'onsite').toLowerCase()
  const workType = type === 'hybrid' ? 'Hybrid' : type === 'remote' ? 'Remote' : 'On-site'

  return {
    id: offer.id,
    title: offer.jobTitle,
    status: normalizedStatus,
    workType,
    description: offer.description,
    city: offer.location,
    duration: `${offer.duration} month${offer.duration > 1 ? 's' : ''}`,
    salary: offer.salary ? offer.salary.toLocaleString() : 'TBD',
    deadline: String(offer.applicationDeadline || '').split('T')[0] || '-',
    applicants: offer?._count?.applications || 0,
    tags: offer.requiredSkills || [],
    raw: offer,
  }
}

const loadOffers = async () => {
  try {
    isLoading.value = true
    loadError.value = ''
    const response = await companyAPI.getCompanyOffers()
    const list = response?.data?.offers || []
    offers.value = list.map(mapOffer)
  } catch (error) {
    console.error('Error loading company offers:', error)
    offers.value = []
    loadError.value = error?.response?.data?.message || 'Failed to load offers'
  } finally {
    isLoading.value = false
  }
}

const filteredOffers = computed(() => {
  const search = searchTerm.value.trim().toLowerCase()

  return offers.value.filter((offer) => {
    const matchesFilter = activeFilter.value === 'All' || offer.status === activeFilter.value
    const matchesSearch =
      !search ||
      offer.title.toLowerCase().includes(search) ||
      offer.description.toLowerCase().includes(search) ||
      offer.tags.some((tag) => tag.toLowerCase().includes(search))

    return matchesFilter && matchesSearch
  })
})

const activeOffersCount = computed(() => {
  return offers.value.filter((offer) => offer.status === 'Active').length
})

const normalizeCandidateStatus = (status) => {
  const value = String(status || 'PENDING').toUpperCase()
  if (value === 'ACCEPTED') return 'Accepted'
  if (value === 'REJECTED') return 'Rejected'
  return 'Pending'
}

const openCandidatesModal = async (offer) => {
  selectedOffer.value = offer
  isCandidatesModalOpen.value = true
  candidatesLoading.value = true
  offerCandidates.value = []

  try {
    const response = await companyAPI.getCandidates()
    const list = response?.data?.applications || []
    offerCandidates.value = list
      .filter((item) => item.offer?.id === offer.id)
      .map((item) => ({
        id: item.id,
        name: item.student?.name || 'Unknown Student',
        verified: Boolean(item.student?.verified),
        university: item.student?.studentProfile?.university || 'Unknown University',
        major: item.student?.studentProfile?.major || 'Student',
        status: normalizeCandidateStatus(item.status),
      }))
  } catch (error) {
    console.error('Error loading offer candidates:', error)
    offerCandidates.value = []
  } finally {
    candidatesLoading.value = false
  }
}

const openEditModal = (offer) => {
  selectedOffer.value = offer
  editError.value = ''

  editForm.value = {
    id: offer.id,
    jobTitle: offer.title,
    description: offer.description,
    location: offer.city,
    type: String(offer.raw.type || 'onsite').toLowerCase(),
    duration: Number(offer.raw.duration || 1),
    salary: offer.raw.salary || '',
    applicationDeadline: String(offer.raw.applicationDeadline || '').split('T')[0],
    skillsText: (offer.tags || []).join(', '),
  }

  isEditModalOpen.value = true
}

const closeEditModal = () => {
  isEditModalOpen.value = false
  editSubmitting.value = false
  editError.value = ''
}

const saveEditOffer = async () => {
  try {
    editSubmitting.value = true
    editError.value = ''

    await companyAPI.updateOffer(editForm.value.id, {
      jobTitle: editForm.value.jobTitle.trim(),
      description: editForm.value.description.trim(),
      location: editForm.value.location.trim(),
      type: editForm.value.type,
      duration: Number(editForm.value.duration) || 1,
      salary: editForm.value.salary === '' ? null : Number(editForm.value.salary),
      applicationDeadline: editForm.value.applicationDeadline,
      requiredSkills: editForm.value.skillsText
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      status: selectedOffer.value?.status?.toLowerCase() || 'active',
    })

    await loadOffers()
    closeEditModal()
  } catch (error) {
    console.error('Error updating offer:', error)
    editError.value = error?.response?.data?.message || 'Failed to update offer'
  } finally {
    editSubmitting.value = false
  }
}

const openDeleteModal = (offer) => {
  selectedOffer.value = offer
  isDeleteModalOpen.value = true
}

const closeDeleteModal = () => {
  isDeleteModalOpen.value = false
  deleting.value = false
}

const confirmDeleteOffer = async () => {
  if (!selectedOffer.value) return

  try {
    deleting.value = true
    await companyAPI.deleteOffer(selectedOffer.value.id)
    offers.value = offers.value.filter((item) => item.id !== selectedOffer.value.id)
    closeDeleteModal()
  } catch (error) {
    console.error('Error deleting offer:', error)
    deleting.value = false
  }
}

const workTypeClass = (type) => {
  if (type === 'Hybrid') return 'hybrid'
  if (type === 'On-site') return 'onsite'
  if (type === 'Remote') return 'remote'
  return ''
}

onMounted(() => {
  loadOffers()
})
</script>

<style scoped>
.manage-offers-page {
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
  cursor: pointer;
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
  padding: 0 0 0.35rem;
  border: none;
  background: transparent;
  border-bottom: 2px solid transparent;
  cursor: pointer;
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

.page-main {
  background: #f8f9fa;
  padding: 1.35rem;
}

.page-header {
  background: #ffffff;
  border: 1px solid #e6e9ec;
  border-radius: 14px;
  padding: 1rem 1.1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.page-header h1 {
  margin: 0;
  font-size: clamp(1.4rem, 2.4vw, 2rem);
}

.page-header p {
  margin: 0.35rem 0 0;
  color: #6b7280;
}

.create-offer-btn {
  border: none;
  border-radius: 10px;
  padding: 0.62rem 0.95rem;
  background: #1a9e5c;
  color: #ffffff;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}

.search-filter-bar {
  margin-top: 0.9rem;
  background: #ffffff;
  border: 1px solid #e6e9ec;
  border-radius: 14px;
  padding: 0.9rem;
  display: flex;
  gap: 0.8rem;
  align-items: center;
  justify-content: space-between;
}

.search-box {
  flex: 1;
  border: 1px solid #dbe1e7;
  border-radius: 10px;
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0 0.7rem;
  min-width: 220px;
}

.search-icon {
  opacity: 0.7;
}

.search-box input {
  border: none;
  outline: none;
  width: 100%;
  height: 2.35rem;
  font-size: 0.95rem;
  color: #1f2937;
}

.filters {
  display: flex;
  gap: 0.42rem;
  flex-wrap: wrap;
}

.filter-tab {
  border: none;
  background: #f3f4f6;
  color: #5f6f7a;
  border-radius: 999px;
  padding: 0.42rem 0.78rem;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
}

.filter-tab.active {
  background: #1a9e5c;
  color: #ffffff;
}

.offers-list {
  margin-top: 0.9rem;
  background: #ffffff;
  border: 1px solid #e6e9ec;
  border-radius: 14px;
  padding: 0 1rem;
}

.offer-item {
  padding: 1rem 0;
  border-bottom: 1px solid #e8edf1;
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 1rem;
}

.offer-item:last-child {
  border-bottom: none;
}

.offer-top {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.55rem;
}

.offer-top h2 {
  margin: 0;
  font-size: 1.2rem;
  font-weight: 800;
  letter-spacing: -0.01em;
}

.badges {
  display: inline-flex;
  gap: 0.45rem;
  flex-wrap: wrap;
}

.status-badge,
.work-badge {
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.24rem 0.56rem;
}

.status-badge.active {
  background: #dcfce7;
  color: #166534;
}

.status-badge.draft {
  background: #e5e7eb;
  color: #374151;
}

.status-badge.closed {
  background: #ffe4e6;
  color: #be123c;
}

.status-badge.pending {
  background: #fef3c7;
  color: #92400e;
}

.status-badge.accepted {
  background: #dcfce7;
  color: #166534;
}

.status-badge.rejected {
  background: #ffe4e6;
  color: #be123c;
}

.work-badge.hybrid {
  background: #ffedd5;
  color: #c2410c;
}

.work-badge.onsite {
  background: #dbeafe;
  color: #1d4ed8;
}

.work-badge.remote {
  background: #ccfbf1;
  color: #0f766e;
}

.offer-description {
  margin: 0.6rem 0 0;
  color: #64748b;
  line-height: 1.62;
}

.offer-info-row {
  margin-top: 0.65rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 0.95rem;
  color: #556372;
  font-size: 0.9rem;
}

.tags-row {
  margin-top: 0.7rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.42rem;
}

.tag {
  background: #f2f4f7;
  color: #526170;
  border-radius: 999px;
  padding: 0.2rem 0.55rem;
  font-size: 0.74rem;
  font-weight: 600;
}

.offer-actions {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.5rem;
  min-width: 145px;
}

.action-btn {
  border: 1px solid #d8dee5;
  background: #ffffff;
  color: #334155;
  border-radius: 8px;
  padding: 0.42rem 0.62rem;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
}

.action-btn.delete {
  border-color: #fecdd3;
  color: #be123c;
}

.empty-state {
  margin: 1.2rem 0;
  color: #6b7280;
  text-align: center;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  z-index: 1200;
}

.modal-card {
  width: min(620px, 100%);
  max-height: 92vh;
  background: #ffffff;
  border-radius: 14px;
  box-shadow: 0 20px 45px rgba(15, 23, 42, 0.22);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.modal-header {
  padding: 1rem;
  border-bottom: 1px solid #e8edf1;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.08rem;
}

.close-btn {
  border: none;
  background: transparent;
  color: #64748b;
  font-size: 1rem;
  cursor: pointer;
}

.modal-body {
  overflow-y: auto;
  padding: 1rem;
}

.modal-note {
  margin: 0;
  color: #64748b;
}

.candidates-list {
  display: grid;
  gap: 0.65rem;
}

.candidate-row {
  border: 1px solid #e8edf1;
  border-radius: 10px;
  padding: 0.7rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.candidate-name {
  margin: 0;
  font-weight: 700;
}

.candidate-name-row {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  flex-wrap: wrap;
}

.verified-badge {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  background: #dcfce7;
  color: #166534;
  font-size: 0.68rem;
  font-weight: 700;
  padding: 0.16rem 0.44rem;
  line-height: 1;
}

.candidate-meta {
  margin: 0.2rem 0 0;
  color: #64748b;
  font-size: 0.84rem;
}

.field-group {
  margin-bottom: 0.85rem;
}

.field-group label {
  display: block;
  margin-bottom: 0.35rem;
  color: #334155;
  font-weight: 700;
  font-size: 0.84rem;
}

.field-group input,
.field-group textarea,
.field-group select {
  width: 100%;
  border: 1px solid #dbe1e7;
  border-radius: 10px;
  padding: 0.62rem 0.72rem;
  font-family: inherit;
  font-size: 0.92rem;
  color: #0f172a;
  outline: none;
  background: #ffffff;
}

.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.8rem;
}

.modal-footer {
  padding: 0.8rem 1rem;
  border-top: 1px solid #e8edf1;
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  background: #ffffff;
}

.confirm-card {
  width: min(420px, 100%);
  background: #ffffff;
  border-radius: 14px;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.25);
  padding: 1rem;
}

.confirm-card h3 {
  margin: 0;
}

.confirm-card p {
  margin: 0.7rem 0 1rem;
  color: #64748b;
}

.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.2s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

@media (max-width: 1024px) {
  .search-filter-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .filters {
    justify-content: flex-start;
  }

  .offer-item {
    grid-template-columns: 1fr;
  }

  .offer-actions {
    flex-direction: row;
    flex-wrap: wrap;
    min-width: 0;
  }

  .two-col {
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
    align-items: flex-start;
  }

  .create-offer-btn {
    width: 100%;
  }
}

@media (max-width: 560px) {
  .page-main {
    padding: 0.85rem;
  }

  .offers-list {
    padding: 0 0.7rem;
  }

  .action-btn {
    flex: 1 1 calc(50% - 0.5rem);
  }
}
</style>
