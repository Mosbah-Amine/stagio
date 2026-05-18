<template>
  <div class="documents-page" :class="{ 'dark-mode': isDarkMode }">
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
            <a href="#" class="nav-link active" @click.prevent="router.push('/admin-documents')"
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
          <h1 class="page-title">Documents</h1>
          <p class="page-subtitle">
            Manage and generate internship agreements for all validated placements
          </p>
        </div>
        <button class="create-btn" @click="openModal">+ Create Agreement</button>
      </header>

      <section class="stats-row">
        <div class="stat-card">
          <div class="stat-icon green">📄</div>
          <div class="stat-number">{{ stats.total }}</div>
          <div class="stat-label">Total Agreements</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon teal">✅</div>
          <div class="stat-number">{{ stats.generated }}</div>
          <div class="stat-label">Generated</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon orange">🕒</div>
          <div class="stat-number">{{ stats.pending }}</div>
          <div class="stat-label">Pending Signature</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon red">✖</div>
          <div class="stat-number">{{ stats.rejected }}</div>
          <div class="stat-label">Rejected</div>
        </div>
      </section>

      <section class="top-tab-bar">
        <button
          class="top-tab"
          :class="{ active: agreementScope === 'ALL' }"
          @click="agreementScope = 'ALL'"
        >
          📄 All Agreements
          <span class="tab-badge" :class="{ active: agreementScope === 'ALL' }">{{
            stats.total
          }}</span>
        </button>
        <button
          class="top-tab pending"
          :class="{ active: agreementScope === 'PENDING_ONLY' }"
          @click="agreementScope = 'PENDING_ONLY'"
        >
          ⏳ Pending Agreements
          <span class="tab-badge" :class="{ active: agreementScope === 'PENDING_ONLY' }">{{
            stats.pending
          }}</span>
        </button>
      </section>

      <section class="search-filter-row">
        <div class="search-box">
          <span class="search-icon">🔍</span>
          <input
            v-model="searchQuery"
            class="search-input"
            type="text"
            placeholder="Search by student, company or internship..."
          />
        </div>

        <div class="filters-group">
          <div class="status-pills">
            <button
              class="status-pill"
              :class="{ active: statusFilter === 'ALL' }"
              @click="statusFilter = 'ALL'"
            >
              All
            </button>
            <button
              class="status-pill"
              :class="{ active: statusFilter === 'GENERATED' }"
              @click="statusFilter = 'GENERATED'"
            >
              Generated
            </button>
            <button
              class="status-pill"
              :class="{ active: statusFilter === 'PENDING' }"
              @click="statusFilter = 'PENDING'"
            >
              Pending
            </button>
            <button
              class="status-pill"
              :class="{ active: statusFilter === 'REJECTED' }"
              @click="statusFilter = 'REJECTED'"
            >
              Rejected
            </button>
          </div>

          <select v-model="sortBy" class="sort-dropdown">
            <option value="MOST_RECENT">Most Recent</option>
            <option value="OLDEST">Oldest First</option>
          </select>
        </div>
      </section>

      <p class="results-count">{{ filteredAgreements.length }} agreements found</p>

      <section class="table-card">
        <div class="table-wrap">
          <table class="agreements-table">
            <thead>
              <tr>
                <th>AGREEMENT</th>
                <th>STUDENT</th>
                <th>COMPANY</th>
                <th>INTERNSHIP</th>
                <th>CREATED</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="agreement in filteredAgreements" :key="agreement.id">
                <td>
                  <div class="agreement-cell">
                    <span class="pdf-icon">📄</span>
                    <div>
                      <p class="strong">{{ agreement.id }}</p>
                      <p class="muted">Internship Agreement</p>
                    </div>
                  </div>
                </td>
                <td>
                  <div class="person-cell">
                    <div class="avatar" :style="{ backgroundColor: agreement.studentColor }">
                      {{ agreement.studentInitials }}
                    </div>
                    <div>
                      <p class="strong">{{ agreement.studentName }}</p>
                      <p class="muted">{{ agreement.university }}</p>
                    </div>
                  </div>
                </td>
                <td>
                  <div class="person-cell">
                    <div class="avatar" :style="{ backgroundColor: agreement.companyColor }">
                      {{ agreement.companyInitials }}
                    </div>
                    <div>
                      <p class="strong">{{ agreement.companyName }}</p>
                      <p class="muted">{{ agreement.industry }}</p>
                    </div>
                  </div>
                </td>
                <td>
                  <p class="strong">{{ agreement.internshipTitle }}</p>
                  <p class="muted">
                    {{ agreement.duration }}
                    <span class="dot">·</span>
                    <span class="work-pill">{{ agreement.workType }}</span>
                  </p>
                </td>
                <td>{{ agreement.created }}</td>
                <td>
                  <span class="status-badge" :class="agreement.status.toLowerCase()">{{
                    agreement.statusLabel
                  }}</span>
                </td>
                <td>
                  <div class="action-row">
                    <button class="action-btn view" @click="viewAgreement(agreement)">
                      👁 View
                    </button>
                    <button
                      v-if="agreement.status === 'GENERATED'"
                      class="action-btn download"
                      @click="downloadAgreement(agreement)"
                    >
                      ⬇ Download
                    </button>
                    <button
                      v-if="agreement.status === 'PENDING'"
                      class="action-btn send"
                      @click="sendAgreement(agreement)"
                    >
                      ✉ Send
                    </button>
                    <button
                      class="delete-btn"
                      title="Delete"
                      @click="deleteAgreement(agreement.id)"
                    >
                      🗑
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="!filteredAgreements.length">
                <td colspan="7" class="empty-row">No agreements match the selected filters.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>

    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal-card">
        <div class="modal-head">
          <h3>Create New Agreement</h3>
          <button class="close-btn" @click="closeModal">✕</button>
        </div>

        <p class="modal-text">
          Select the internship validation. The agreement will be generated automatically in PDF
          format.
        </p>

        <label class="modal-label">Choose Internship</label>
        <select v-model="selectedAgreementId" class="modal-select">
          <option disabled value="">Select internship</option>
          <option v-for="item in agreementOptions" :key="item.id" :value="item.id">
            {{ item.position }} — {{ item.student }} · {{ item.company }}
          </option>
        </select>

        <p v-if="agreementMessage" class="agreement-message">{{ agreementMessage }}</p>

        <div class="modal-actions">
          <button class="btn details" @click="closeModal">Cancel</button>
          <button class="btn validate" @click="createAgreement">Generate PDF</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import jsPDF from 'jspdf'
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { adminAPI, tokenService } from '../services/api'
import NotificationCenter from './NotificationCenter.vue'

const router = useRouter()

const isDarkMode = ref(false)
const showModal = ref(false)
const selectedAgreementId = ref('')
const agreementMessage = ref('')
const agreementScope = ref('ALL')
const statusFilter = ref('ALL')
const searchQuery = ref('')
const sortBy = ref('MOST_RECENT')
const validations = ref([])

const hashCode = (value) => {
  const str = String(value || '')
  let hash = 0
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash << 5) - hash + str.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}

const avatarColor = (seed) => {
  const colors = ['#0d9488', '#9333ea', '#2563eb', '#16a34a', '#dc2626', '#b45309', '#0284c7']
  return colors[hashCode(seed) % colors.length]
}

const getInitials = (name) =>
  String(name || '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'NA'

const formatDate = (value) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return date.toISOString().slice(0, 10)
}

const statusFromValidation = (validation) => {
  if (validation.status === 'REJECTED') return 'REJECTED'
  if (validation.agreementPdfUrl) return 'GENERATED'
  return 'PENDING'
}

const statusLabelFromValidation = (status) => {
  if (status === 'GENERATED') return 'Generated'
  if (status === 'REJECTED') return 'Rejected'
  return 'Pending'
}

const agreementCode = (validation) => {
  const dateValue = validation.submitted || validation.createdAt || new Date().toISOString()
  const year = new Date(dateValue).getFullYear() || new Date().getFullYear()
  const serial = String(hashCode(validation.id) % 1000).padStart(3, '0')
  return `AGR-${year}-${serial}`
}

const agreements = computed(() =>
  validations.value.map((validation) => {
    const docStatus = statusFromValidation(validation)
    return {
      id: agreementCode(validation),
      validationId: validation.id,
      studentName: validation.student,
      studentInitials: getInitials(validation.student),
      studentColor: avatarColor(validation.student),
      university: validation.university || 'Not specified',
      companyName: validation.company,
      companyInitials: getInitials(validation.company),
      companyColor: avatarColor(validation.company),
      industry: validation.companyIndustry || 'Not specified',
      internshipTitle: validation.position,
      duration: validation.duration,
      workType: validation.offerType || 'Not specified',
      created: formatDate(validation.submitted),
      status: docStatus,
      statusLabel: statusLabelFromValidation(docStatus),
      agreementPdfUrl: validation.agreementPdfUrl || null,
      studentEmail: validation.studentEmail || '',
      companyEmail: validation.companyEmail || '',
    }
  }),
)

const stats = computed(() => ({
  total: agreements.value.length,
  generated: agreements.value.filter((agreement) => agreement.status === 'GENERATED').length,
  pending: agreements.value.filter((agreement) => agreement.status === 'PENDING').length,
  rejected: agreements.value.filter((agreement) => agreement.status === 'REJECTED').length,
}))

const agreementOptions = computed(() =>
  validations.value
    .filter((validation) => validation.status !== 'REJECTED' && !validation.agreementPdfUrl)
    .map((validation) => ({
      id: validation.id,
      student: validation.student,
      company: validation.company,
      position: validation.position,
      validation,
    })),
)

const filteredAgreements = computed(() => {
  const term = searchQuery.value.trim().toLowerCase()

  const scoped = agreements.value.filter((agreement) => {
    if (agreementScope.value === 'PENDING_ONLY') {
      return agreement.status === 'PENDING'
    }
    return true
  })

  const byStatus = scoped.filter((agreement) => {
    if (statusFilter.value === 'ALL') return true
    return agreement.status === statusFilter.value
  })

  const bySearch = byStatus.filter((agreement) => {
    if (!term) return true
    const target =
      `${agreement.id} ${agreement.studentName} ${agreement.companyName} ${agreement.internshipTitle}`.toLowerCase()
    return target.includes(term)
  })

  return [...bySearch].sort((a, b) => {
    if (sortBy.value === 'OLDEST') {
      return new Date(a.created) - new Date(b.created)
    }
    return new Date(b.created) - new Date(a.created)
  })
})

const toggleDarkMode = () => {
  isDarkMode.value = !isDarkMode.value
}

const loadAgreements = async () => {
  const response = await adminAPI.getAllValidations()
  if (response.success) {
    validations.value = response.data.applications || []
  }
}

const handleLogout = () => {
  tokenService.clearAuth()
  router.push('/')
}

const deleteAgreement = async (id) => {
  const agreement = agreements.value.find((item) => item.id === id)
  if (!agreement) return
  await adminAPI.clearAgreementPdf(agreement.validationId)
  await loadAgreements()
}

const openModal = () => {
  showModal.value = true
  selectedAgreementId.value = ''
  agreementMessage.value = ''
}

const closeModal = () => {
  showModal.value = false
  selectedAgreementId.value = ''
  agreementMessage.value = ''
}

const buildAgreementPdfDataUrl = (validation) => {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.text('Stag.io Internship Agreement', 15, 18)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(11)
  doc.text(`Student: ${validation.student || '-'}`, 15, 34)
  doc.text(`Company: ${validation.company || '-'}`, 15, 42)
  doc.text(`Position: ${validation.position || '-'}`, 15, 50)
  doc.text(`Duration: ${validation.duration || '-'}`, 15, 58)
  doc.text(`Type: ${validation.offerType || '-'}`, 15, 66)
  doc.text(`Date: ${formatDate(validation.submitted)}`, 15, 74)
  return doc.output('datauristring')
}

const createAgreement = async () => {
  if (!selectedAgreementId.value) {
    agreementMessage.value = 'Please select an internship first.'
    return
  }

  const selected = agreementOptions.value.find((item) => item.id === selectedAgreementId.value)
  if (!selected) return

  const pdfDataUrl = buildAgreementPdfDataUrl(selected.validation)
  await adminAPI.saveAgreementPdf(selected.id, pdfDataUrl)
  agreementMessage.value = 'Agreement generated successfully.'
  await loadAgreements()
  closeModal()
}

const viewAgreement = (agreement) => {
  if (!agreement.agreementPdfUrl) {
    agreementMessage.value = 'Agreement PDF is not generated yet.'
    return
  }

  window.open(agreement.agreementPdfUrl, '_blank')
}

const downloadAgreement = (agreement) => {
  if (!agreement.agreementPdfUrl) return
  const link = document.createElement('a')
  link.href = agreement.agreementPdfUrl
  link.download = `${agreement.id}.pdf`
  link.click()
}

const sendAgreement = async (agreement) => {
  if (!agreement.agreementPdfUrl) {
    const validation = validations.value.find((item) => item.id === agreement.validationId)
    if (!validation) return
    const pdfDataUrl = buildAgreementPdfDataUrl(validation)
    await adminAPI.saveAgreementPdf(validation.id, pdfDataUrl)
    await loadAgreements()
  }

  const recipient = agreement.companyEmail || agreement.studentEmail || ''
  const subject = encodeURIComponent(`Internship Agreement ${agreement.id}`)
  const body = encodeURIComponent('Agreement generated on Stag.io. Please review and sign.')
  window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`
}

onMounted(async () => {
  await loadAgreements()
})
</script>

<style scoped>
.documents-page {
  min-height: 100vh;
  background: #f8f9fa;
  color: #0f172a;
}

.admin-navbar {
  position: sticky;
  top: 0;
  z-index: 30;
  background: #ffffff;
  border-bottom: 1px solid #e5e7eb;
}

.nav-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0.85rem 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.nav-left {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.logo-icon {
  width: 30px;
  height: 30px;
  object-fit: contain;
}

.logo-text {
  font-size: 1.1rem;
  font-weight: 800;
  color: #1a9e5c;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.nav-link {
  padding: 0.5rem 0.8rem;
  border-radius: 9px;
  font-size: 0.9rem;
  font-weight: 600;
  color: #64748b;
  text-decoration: none;
}

.nav-link.active {
  color: #1a9e5c;
  background: rgba(26, 158, 92, 0.1);
}

.nav-link:hover {
  background: #f1f5f9;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.logout-btn {
  height: 36px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #fff;
  color: #334155;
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
  width: 36px;
  height: 36px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #fff;
  cursor: pointer;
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
  border-radius: 999px;
  background: #ef4444;
}

.user-avatar {
  width: 38px;
  height: 38px;
  border-radius: 999px;
  background: linear-gradient(135deg, #1a9e5c, #0d7f49);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.86rem;
}

.page-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 1.3rem 1.5rem 2rem;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.page-title {
  margin: 0;
  font-size: 2rem;
  line-height: 1.1;
  font-weight: 800;
}

.page-subtitle {
  margin: 0.35rem 0 0;
  color: #6b7280;
  font-size: 0.95rem;
}

.create-btn {
  border: none;
  background: #1a9e5c;
  color: #fff;
  border-radius: 10px;
  font-weight: 700;
  font-size: 0.9rem;
  padding: 0.72rem 1rem;
  cursor: pointer;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.9rem;
  margin-bottom: 1rem;
}

.stat-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 0.9rem 1rem;
}

.stat-icon {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  margin-bottom: 0.6rem;
}

.stat-icon.green {
  background: rgba(26, 158, 92, 0.14);
  color: #1a9e5c;
}

.stat-icon.teal {
  background: rgba(13, 148, 136, 0.14);
  color: #0d9488;
}

.stat-icon.orange {
  background: rgba(249, 115, 22, 0.14);
  color: #f97316;
}

.stat-icon.red {
  background: rgba(239, 68, 68, 0.14);
  color: #ef4444;
}

.stat-number {
  font-size: 1.5rem;
  font-weight: 800;
  line-height: 1;
}

.stat-label {
  margin-top: 0.3rem;
  color: #6b7280;
  font-size: 0.85rem;
}

.top-tab-bar {
  display: flex;
  gap: 0.7rem;
  margin-bottom: 1rem;
}

.top-tab {
  border: 1px solid #d1d5db;
  background: #fff;
  color: #374151;
  border-radius: 999px;
  padding: 0.58rem 0.9rem;
  font-size: 0.86rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  cursor: pointer;
}

.top-tab.active {
  background: #1a9e5c;
  border-color: #1a9e5c;
  color: #fff;
}

.top-tab.pending {
  border-color: #fb923c;
  color: #c2410c;
  background: #fff7ed;
}

.top-tab.pending.active {
  background: #f97316;
  border-color: #f97316;
  color: #fff;
}

.tab-badge {
  border-radius: 999px;
  padding: 0.1rem 0.45rem;
  background: rgba(26, 158, 92, 0.12);
  color: #1a9e5c;
  font-size: 0.75rem;
}

.tab-badge.active {
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
}

.search-filter-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.75rem;
}

.search-box {
  flex: 1;
  position: relative;
}

.search-icon {
  position: absolute;
  left: 0.8rem;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
}

.search-input {
  width: 100%;
  height: 42px;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  padding: 0 0.9rem 0 2.2rem;
  font-size: 0.9rem;
  background: #fff;
}

.filters-group {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.status-pills {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.status-pill {
  border: 1px solid #d1d5db;
  background: #fff;
  color: #374151;
  border-radius: 999px;
  padding: 0.45rem 0.75rem;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
}

.status-pill.active {
  border-color: #1a9e5c;
  background: #1a9e5c;
  color: #fff;
}

.sort-dropdown {
  height: 38px;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  background: #fff;
  color: #334155;
  font-size: 0.83rem;
  font-weight: 600;
  padding: 0 0.75rem;
}

.results-count {
  margin: 0 0 0.8rem;
  color: #64748b;
  font-size: 0.86rem;
}

.table-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
}

.table-wrap {
  overflow-x: auto;
}

.agreements-table {
  width: 100%;
  min-width: 1220px;
  border-collapse: collapse;
}

.agreements-table thead th {
  text-align: left;
  font-size: 0.72rem;
  letter-spacing: 0.06em;
  color: #94a3b8;
  padding: 0.85rem 1rem;
  border-bottom: 1px solid #e5e7eb;
  font-weight: 800;
}

.agreements-table tbody td {
  padding: 0.85rem 1rem;
  border-bottom: 1px solid #eef2f7;
  vertical-align: middle;
  font-size: 0.86rem;
  color: #1f2937;
}

.agreements-table tbody tr:hover {
  background: #f8fafc;
}

.agreement-cell,
.person-cell {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.pdf-icon {
  font-size: 1.1rem;
  color: #ef4444;
}

.avatar {
  width: 33px;
  height: 33px;
  border-radius: 999px;
  color: #fff;
  font-size: 0.76rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.strong {
  margin: 0;
  font-weight: 700;
}

.muted {
  margin: 0.1rem 0 0;
  color: #6b7280;
  font-size: 0.78rem;
}

.dot {
  margin: 0 0.35rem;
}

.work-pill {
  display: inline-block;
  border-radius: 999px;
  padding: 0.14rem 0.5rem;
  border: 1px solid #d1d5db;
  background: #f8fafc;
  font-size: 0.72rem;
  color: #475569;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  padding: 0.24rem 0.65rem;
  font-size: 0.75rem;
  font-weight: 700;
}

.status-badge.generated {
  background: rgba(26, 158, 92, 0.14);
  color: #1a9e5c;
}

.status-badge.pending {
  background: rgba(249, 115, 22, 0.15);
  color: #ea580c;
}

.status-badge.rejected {
  background: rgba(239, 68, 68, 0.14);
  color: #dc2626;
}

.action-row {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  flex-wrap: wrap;
}

.action-btn {
  height: 30px;
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0 0.65rem;
  cursor: pointer;
  border: 1px solid transparent;
  background: #fff;
}

.action-btn.view {
  border-color: #d1d5db;
  color: #374151;
}

.action-btn.download {
  border-color: #1a9e5c;
  background: #1a9e5c;
  color: #fff;
}

.action-btn.send {
  border-color: #0d9488;
  color: #0d9488;
}

.delete-btn {
  border: none;
  background: transparent;
  color: #ef4444;
  cursor: pointer;
  font-size: 1rem;
}

.empty-row {
  text-align: center;
  color: #64748b;
  padding: 2rem 1rem !important;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  z-index: 50;
}

.modal-card {
  width: 100%;
  max-width: 560px;
  background: #fff;
  border: 1px solid #e6e9ec;
  border-radius: 14px;
  padding: 1rem;
}

.modal-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.45rem;
}

.modal-head h3 {
  color: #0f172a;
}

.close-btn {
  border: none;
  background: transparent;
  color: #64748b;
  cursor: pointer;
  font-size: 1rem;
}

.modal-text {
  color: #64748b;
  margin-bottom: 0.75rem;
}

.modal-label {
  display: block;
  color: #334155;
  font-size: 0.9rem;
  margin-bottom: 0.35rem;
}

.modal-select {
  width: 100%;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  padding: 0.62rem 0.75rem;
}

.agreement-message {
  margin-top: 0.6rem;
  color: #1a9e5c;
  font-size: 0.9rem;
}

.modal-actions {
  margin-top: 0.9rem;
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

.btn {
  border-radius: 10px;
  border: 1px solid;
  padding: 0.38rem 0.82rem;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
}

.btn.details {
  background: white;
  border-color: #d1d5db;
  color: #334155;
}

.btn.validate {
  background: #1a9e5c;
  color: white;
  border-color: #1a9e5c;
}

.empty-list {
  margin: 0;
  padding: 0.7rem;
  color: #64748b;
  font-size: 0.8rem;
}

.date-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.7rem;
}

.notes-field {
  margin-top: 0.2rem;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.6rem;
  margin-top: 1rem;
}

.modal-btn {
  border-radius: 10px;
  font-weight: 700;
  font-size: 0.86rem;
  padding: 0.58rem 0.9rem;
  cursor: pointer;
}

.modal-btn.cancel {
  border: 1px solid #d1d5db;
  background: #fff;
  color: #334155;
}

.modal-btn.submit {
  border: 1px solid #1a9e5c;
  background: #1a9e5c;
  color: #fff;
}

.dark-mode {
  background: #0f172a;
  color: #f8fafc;
}

.dark-mode .admin-navbar,
.dark-mode .table-card,
.dark-mode .stat-card,
.dark-mode .modal-card,
.dark-mode .search-input,
.dark-mode .status-pill,
.dark-mode .sort-dropdown,
.dark-mode .modal-select,
.dark-mode .top-tab,
.dark-mode .icon-btn,
.dark-mode .logout-btn {
  background: #1e293b;
  border-color: #334155;
  color: #e2e8f0;
}

.dark-mode .page-subtitle,
.dark-mode .results-count,
.dark-mode .muted,
.dark-mode .modal-label,
.dark-mode .agreements-table thead th,
.dark-mode .stat-label,
.dark-mode .nav-link {
  color: #94a3b8;
}

.dark-mode .agreements-table tbody td,
.dark-mode .strong,
.dark-mode .page-title,
.dark-mode .logo-text {
  color: #f8fafc;
}

.dark-mode .agreements-table tbody tr:hover,
.dark-mode .nav-link:hover,
.dark-mode .top-tab.pending.active {
  background: #334155;
}

.dark-mode .top-tab.active,
.dark-mode .status-pill.active,
.dark-mode .create-btn,
.dark-mode .btn.validate,
.dark-mode .action-btn.download,
.dark-mode .nav-link.active {
  background: #1a9e5c;
  border-color: #1a9e5c;
  color: #fff;
}

.dark-mode .action-btn.view,
.dark-mode .btn.details,
.dark-mode .work-pill,
.dark-mode .action-btn.send {
  background: #0f172a;
  border-color: #475569;
  color: #e2e8f0;
}

@media (max-width: 1160px) {
  .nav-container {
    flex-wrap: wrap;
  }

  .nav-left {
    width: 100%;
    justify-content: space-between;
    flex-wrap: wrap;
  }

  .nav-links {
    width: 100%;
    overflow-x: auto;
    padding-bottom: 0.25rem;
  }

  .stats-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .search-filter-row {
    flex-direction: column;
    align-items: stretch;
  }

  .filters-group {
    justify-content: space-between;
    flex-wrap: wrap;
  }

  .status-pills {
    flex-wrap: wrap;
  }
}

@media (max-width: 760px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .stats-row {
    grid-template-columns: 1fr;
  }

  .date-row {
    grid-template-columns: 1fr;
  }
}
</style>
