<template>
  <div class="validations-page" :class="{ 'dark-mode': isDarkMode }">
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
            <a href="#" class="nav-link active" @click.prevent="router.push('/admin-validations')"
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

    <main class="page-content">
      <div class="top-actions">
        <button class="generate-btn" @click="showAgreementModal = true">
          + Generate Internship Agreement
        </button>
      </div>

      <header class="page-header">
        <h1 class="page-title">Internship Validations</h1>
        <p class="page-subtitle">Review and validate student-company internship agreements</p>
      </header>

      <section class="stats-row">
        <div class="stat-box">
          <div class="stat-number">{{ allCount }}</div>
          <div class="stat-label">All</div>
        </div>
        <div class="stat-box">
          <div class="stat-number">{{ pendingCount }}</div>
          <div class="stat-label">Pending</div>
        </div>
        <div class="stat-box">
          <div class="stat-number">{{ validatedCount }}</div>
          <div class="stat-label">Validated</div>
        </div>
        <div class="stat-box no-divider">
          <div class="stat-number">{{ rejectedCount }}</div>
          <div class="stat-label">Rejected</div>
        </div>
      </section>

      <section class="search-filter-row">
        <div class="search-box">
          <span class="search-icon">🔍</span>
          <input
            v-model="searchQuery"
            class="search-input"
            placeholder="Search student, company or position..."
            type="text"
          />
        </div>

        <div class="filter-tabs">
          <button
            class="tab-btn"
            :class="{ active: activeTab === 'ALL' }"
            @click="activeTab = 'ALL'"
          >
            All
          </button>
          <button
            class="tab-btn"
            :class="{ active: activeTab === 'PENDING' }"
            @click="activeTab = 'PENDING'"
          >
            Pending
          </button>
          <button
            class="tab-btn"
            :class="{ active: activeTab === 'VALIDATED' }"
            @click="activeTab = 'VALIDATED'"
          >
            Validated
          </button>
          <button
            class="tab-btn"
            :class="{ active: activeTab === 'REJECTED' }"
            @click="activeTab = 'REJECTED'"
          >
            Rejected
          </button>
        </div>
      </section>

      <section class="table-card">
        <div class="table-wrap">
          <table class="validations-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Company</th>
                <th>Position</th>
                <th>Location</th>
                <th>Duration</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in filteredRows" :key="row.id">
                <td>
                  <p class="student-name">{{ row.student }}</p>
                  <p class="student-university">{{ row.university }}</p>
                </td>
                <td>{{ row.company }}</td>
                <td>{{ row.position }}</td>
                <td>{{ row.location }}</td>
                <td>{{ row.duration }}</td>
                <td>{{ row.submitted }}</td>
                <td>
                  <span class="status-pill" :class="row.status.toLowerCase()">{{
                    formatStatus(row.status)
                  }}</span>
                </td>
                <td>
                  <div class="actions">
                    <button class="btn details" @click="openDetailsModal(row)">Details</button>
                    <template v-if="row.status === 'PENDING'">
                      <button class="btn validate" @click="setStatus(row.id, 'VALIDATED')">
                        Validate
                      </button>
                      <button class="btn reject" @click="setStatus(row.id, 'REJECTED')">
                        Reject
                      </button>
                    </template>
                  </div>
                </td>
              </tr>
              <tr v-if="!filteredRows.length">
                <td colspan="8" class="empty-row">No validations found.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <div v-if="showAgreementModal" class="modal-overlay" @click.self="closeAgreementModal">
        <div class="modal-card">
          <div class="modal-head">
            <h3>Generate Internship Agreement</h3>
            <button class="close-btn" @click="closeAgreementModal">✕</button>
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
            <button class="btn details" @click="closeAgreementModal">Cancel</button>
            <button class="btn validate" @click="generateAgreementPdf">Generate PDF</button>
          </div>
        </div>
      </div>

      <div v-if="showDetailsModal" class="details-overlay" @click.self="closeDetailsModal">
        <div class="details-sheet">
          <div class="details-head">
            <div>
              <h3>Internship Details</h3>
              <p>{{ selectedValidation?.student }} · {{ selectedValidation?.company }}</p>
            </div>
            <button class="close-btn" @click="closeDetailsModal">✕</button>
          </div>

          <div class="details-tabs">
            <button
              class="details-tab"
              :class="{ active: detailsTab === 'STUDENT' }"
              @click="detailsTab = 'STUDENT'"
            >
              Student
            </button>
            <button
              class="details-tab"
              :class="{ active: detailsTab === 'COMPANY' }"
              @click="detailsTab = 'COMPANY'"
            >
              Company
            </button>
            <button
              class="details-tab"
              :class="{ active: detailsTab === 'OFFER' }"
              @click="detailsTab = 'OFFER'"
            >
              Offer
            </button>
          </div>

          <div class="details-body">
            <template v-if="detailsTab === 'STUDENT'">
              <div class="detail-grid">
                <div>
                  <span class="detail-label">Name</span>
                  <p>{{ selectedValidation?.student || '-' }}</p>
                </div>
                <div>
                  <span class="detail-label">Email</span>
                  <p>{{ selectedValidation?.studentEmail || '-' }}</p>
                </div>
                <div>
                  <span class="detail-label">University</span>
                  <p>{{ selectedValidation?.university || '-' }}</p>
                </div>
                <div>
                  <span class="detail-label">Major</span>
                  <p>{{ selectedValidation?.major || '-' }}</p>
                </div>
                <div>
                  <span class="detail-label">Year</span>
                  <p>{{ selectedValidation?.year || '-' }}</p>
                </div>
                <div>
                  <span class="detail-label">Location</span>
                  <p>{{ selectedValidation?.studentLocation || '-' }}</p>
                </div>
                <div>
                  <span class="detail-label">Bio</span>
                  <p>{{ selectedValidation?.studentBio || '-' }}</p>
                </div>
                <div>
                  <span class="detail-label">Skills</span>
                  <p>{{ (selectedValidation?.studentSkills || []).join(', ') || '-' }}</p>
                </div>
              </div>
            </template>

            <template v-else-if="detailsTab === 'COMPANY'">
              <div class="detail-grid">
                <div>
                  <span class="detail-label">Company</span>
                  <p>{{ selectedValidation?.company || '-' }}</p>
                </div>
                <div>
                  <span class="detail-label">Industry</span>
                  <p>{{ selectedValidation?.companyIndustry || '-' }}</p>
                </div>
                <div>
                  <span class="detail-label">Size</span>
                  <p>{{ selectedValidation?.companySize || '-' }}</p>
                </div>
                <div>
                  <span class="detail-label">Website</span>
                  <p>{{ selectedValidation?.companyWebsite || '-' }}</p>
                </div>
                <div>
                  <span class="detail-label">Phone</span>
                  <p>{{ selectedValidation?.companyPhone || '-' }}</p>
                </div>
                <div>
                  <span class="detail-label">Address</span>
                  <p>{{ selectedValidation?.companyAddress || '-' }}</p>
                </div>
                <div>
                  <span class="detail-label">Mission</span>
                  <p>{{ selectedValidation?.companyMission || '-' }}</p>
                </div>
                <div>
                  <span class="detail-label">Description</span>
                  <p>{{ selectedValidation?.companyDescription || '-' }}</p>
                </div>
              </div>
            </template>

            <template v-else>
              <div class="detail-grid">
                <div>
                  <span class="detail-label">Position</span>
                  <p>{{ selectedValidation?.position || '-' }}</p>
                </div>
                <div>
                  <span class="detail-label">Location</span>
                  <p>{{ selectedValidation?.location || '-' }}</p>
                </div>
                <div>
                  <span class="detail-label">Duration</span>
                  <p>{{ selectedValidation?.duration || '-' }}</p>
                </div>
                <div>
                  <span class="detail-label">Type</span>
                  <p>{{ selectedValidation?.offerType || '-' }}</p>
                </div>
                <div>
                  <span class="detail-label">Salary</span>
                  <p>{{ selectedValidation?.offerSalary ?? '-' }}</p>
                </div>
                <div>
                  <span class="detail-label">Deadline</span>
                  <p>{{ formatDate(selectedValidation?.offerDeadline) }}</p>
                </div>
                <div>
                  <span class="detail-label">Required Skills</span>
                  <p>{{ (selectedValidation?.offerSkills || []).join(', ') || '-' }}</p>
                </div>
                <div>
                  <span class="detail-label">Description</span>
                  <p>{{ selectedValidation?.offerDescription || '-' }}</p>
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import jsPDF from 'jspdf'
import { adminAPI, tokenService } from '../services/api'
import NotificationCenter from './NotificationCenter.vue'
import { useAdminValidations } from '../composables/useAdminValidations'

const router = useRouter()
const isDarkMode = ref(false)
const showAgreementModal = ref(false)
const showDetailsModal = ref(false)
const detailsTab = ref('STUDENT')
const selectedValidation = ref(null)
const selectedAgreementId = ref('')
const agreementMessage = ref('')

const {
  searchQuery,
  activeTab,
  allValidations,
  filteredRows,
  counts,
  agreementOptions,
  validateApplication,
} = useAdminValidations()

const allCount = computed(() => counts.value.all)
const pendingCount = computed(() => counts.value.pending)
const validatedCount = computed(() => counts.value.validated)
const rejectedCount = computed(() => counts.value.rejected)

const setStatus = async (id, status) => {
  try {
    await validateApplication(id, status)
  } catch (err) {
    console.error('Error updating status:', err)
  }
}

const openDetailsModal = (row) => {
  selectedValidation.value = row
  detailsTab.value = 'STUDENT'
  showDetailsModal.value = true
}

const closeDetailsModal = () => {
  showDetailsModal.value = false
  selectedValidation.value = null
  detailsTab.value = 'STUDENT'
}

const formatStatus = (value) => value.charAt(0) + value.slice(1).toLowerCase()

const toggleDarkMode = () => {
  isDarkMode.value = !isDarkMode.value
}

const handleLogout = () => {
  tokenService.clearAuth()
  router.push('/')
}

const closeAgreementModal = () => {
  showAgreementModal.value = false
  selectedAgreementId.value = ''
  agreementMessage.value = ''
}

const formatPdfDate = (value) => {
  if (!value) return '18 March 2026'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '18 March 2026'
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

const loadImageDataUrl = async (src) => {
  const response = await fetch(src)
  const blob = await response.blob()

  return await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(reader.result)
    reader.onerror = () => reject(new Error(`Failed to load image: ${src}`))
    reader.readAsDataURL(blob)
  })
}

const toUpperSafe = (value, fallback = '-') => String(value || fallback)

const drawLabelValue = (doc, x, y, label, value, valueWidth = 72) => {
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7.5)
  doc.setTextColor(108, 117, 125)
  doc.text(String(label).toUpperCase(), x, y)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(13, 31, 45)
  const lines = doc.splitTextToSize(String(value || '-'), valueWidth)
  doc.text(lines, x, y + 4)
  return y + 4 + lines.length * 4.2
}

const drawSectionBox = (doc, x, y, width, title, fields) => {
  const startY = y
  const labelWidth = (width - 12) * 0.38
  const valueWidth = (width - 12) * 0.62
  const rowGap = 7.2
  const innerX = x + 6
  let currentY = y + 7

  doc.setFillColor(232, 245, 238)
  doc.setDrawColor(222, 226, 230)
  doc.setLineWidth(0.3)
  doc.roundedRect(x, y, width, 0, 4, 4, 'F')
  doc.rect(x, y, width, 0.1, 'S')

  doc.setFillColor(232, 245, 238)
  doc.roundedRect(x, y, width, 0.1, 4, 4, 'F')

  doc.setDrawColor(26, 158, 92)
  doc.setLineWidth(1.4)
  doc.line(x, y, x, y + 32)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10.5)
  doc.setTextColor(13, 31, 45)
  doc.text(title, innerX, currentY)
  currentY += 5.5

  fields.forEach((field) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(7.5)
    doc.setTextColor(108, 117, 125)
    doc.text(field.label.toUpperCase(), innerX, currentY)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(13, 31, 45)
    const lines = doc.splitTextToSize(String(field.value || '-'), valueWidth)
    doc.text(lines, innerX + labelWidth, currentY)
    const rowHeight = Math.max(4.4, lines.length * 4.0)
    currentY += rowHeight + rowGap
  })

  const boxHeight = currentY - startY + 1.5
  doc.setFillColor(232, 245, 238)
  doc.setDrawColor(222, 226, 230)
  doc.roundedRect(x, y, width, boxHeight, 3, 3, 'FD')
  doc.setDrawColor(26, 158, 92)
  doc.setLineWidth(1.2)
  doc.line(x, y, x, y + boxHeight)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10.5)
  doc.setTextColor(13, 31, 45)
  doc.text(title, innerX, y + 7)

  currentY = y + 12.5
  fields.forEach((field) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(7.5)
    doc.setTextColor(108, 117, 125)
    doc.text(field.label.toUpperCase(), innerX, currentY)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(13, 31, 45)
    const lines = doc.splitTextToSize(String(field.value || '-'), valueWidth)
    doc.text(lines, innerX + labelWidth, currentY)
    const rowHeight = Math.max(4.4, lines.length * 4.0)
    currentY += rowHeight + rowGap
  })

  return startY + boxHeight
}

const generateAgreementPdf = async () => {
  if (!selectedAgreementId.value) {
    agreementMessage.value = 'Please select an internship first.'
    return
  }

  const selected = allValidations.value.find((r) => r.id === selectedAgreementId.value)
  if (!selected) {
    agreementMessage.value = 'Selected internship not found.'
    return
  }

  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const marginLeft = 18
  const marginRight = 18
  const marginTop = 14
  const marginBottom = 20
  const contentWidth = pageWidth - marginLeft - marginRight
  const green = [26, 158, 92]
  const navy = [13, 31, 45]
  const gray = [108, 117, 125]
  const divider = [222, 226, 230]
  const officialLogo = await loadImageDataUrl('/logo.png')

  const studentName = toUpperSafe(selected.student, 'Ahmed Saidi')
  const university = toUpperSafe(selected.university, 'USTHB Algiers')
  const fieldOfStudy = `${selected.major || 'Software Engineering'}${selected.year ? ` — ${selected.year}${selected.year === 1 ? 'st' : selected.year === 2 ? 'nd' : selected.year === 3 ? 'rd' : 'th'} Year` : ''}`
  const studentEmail = toUpperSafe(selected.studentEmail, 'ahmed.saidi@usthb.dz')
  const studentPhone = toUpperSafe(selected.studentPhone, '+213 555 123 456')

  const companyName = toUpperSafe(selected.company, 'TechCorp Algeria SARL')
  const companyIndustry = toUpperSafe(selected.companyIndustry, 'Software & Technology')
  const companyAddress = toUpperSafe(
    selected.companyAddress,
    '45 Rue des Développeurs, Hydra, Algiers',
  )
  const companyEmail = toUpperSafe(selected.companyEmail, 'hr@techcorp.dz')
  const companyPhone = toUpperSafe(selected.companyPhone, '+213 21 45 67 89')

  const position = toUpperSafe(selected.position, 'Frontend Developer Intern')
  const internshipType = toUpperSafe(selected.offerType, 'On-site')
  const duration = toUpperSafe(selected.duration, '3 months')
  const stipend = selected.offerSalary
    ? `${selected.offerSalary.toLocaleString('en-US')} DZD / month`
    : '35,000 DZD / month'
  const skillsRequired =
    Array.isArray(selected.offerSkills) && selected.offerSkills.length
      ? selected.offerSkills.join(', ')
      : 'React, TypeScript, Tailwind CSS, Git'
  const reference = 'AGR-2026-001'
  const agreementDate = formatPdfDate(selected.createdAt || selected.submitted)

  // Header bar
  doc.setFillColor(...green)
  doc.rect(0, 0, pageWidth, 14.5, 'F')
  doc.setTextColor(255, 255, 255)

  doc.setFillColor(255, 255, 255)
  doc.roundedRect(marginLeft + 0.8, 2.6, 9.8, 9.2, 2, 2, 'F')
  doc.addImage(officialLogo, 'PNG', marginLeft + 1.2, 3.0, 9.0, 8.4)

  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text('Stag.io', marginLeft + 11.5, 6.2)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(6.8)
  doc.text("Algeria's #1 Internship Platform", marginLeft + 11.5, 10.4)

  const rightX = pageWidth - marginRight - 2
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  const rightTitle = 'INTERNSHIP AGREEMENT'
  const rightTitleWidth = doc.getTextWidth(rightTitle)
  doc.text(rightTitle, rightX - rightTitleWidth, 5.9)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(6.8)
  const rightSubtitle = 'Official Document'
  const rightSubtitleWidth = doc.getTextWidth(rightSubtitle)
  doc.text(rightSubtitle, rightX - rightSubtitleWidth, 10.1)

  // Title block
  let y = 25.2
  doc.setTextColor(...navy)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.text('INTERNSHIP AGREEMENT', pageWidth / 2, y, { align: 'center' })
  y += 5.8
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(11)
  doc.setTextColor(...gray)
  doc.text('Convention de Stage Professionnelle', pageWidth / 2, y, { align: 'center' })
  y += 4.6
  doc.setFontSize(7.8)
  doc.text(`Ref: ${reference} | Date: ${agreementDate}`, pageWidth / 2, y, { align: 'center' })
  y += 4.4
  doc.setDrawColor(...green)
  doc.setLineWidth(0.8)
  doc.line(marginLeft, y, pageWidth - marginRight, y)
  y += 5.2

  const sections = [
    {
      title: 'INTERN INFORMATION',
      fields: [
        { label: 'Full Name', value: studentName },
        { label: 'University', value: university },
        { label: 'Field of Study', value: fieldOfStudy },
        { label: 'Email', value: studentEmail },
        { label: 'Phone', value: studentPhone },
      ],
    },
    {
      title: 'HOST COMPANY INFORMATION',
      fields: [
        { label: 'Company Name', value: companyName },
        { label: 'Industry', value: companyIndustry },
        { label: 'Address', value: companyAddress },
        { label: 'Email', value: companyEmail },
        { label: 'Phone', value: companyPhone },
      ],
    },
    {
      title: 'INTERNSHIP DETAILS',
      fields: [
        { label: 'Position', value: position },
        { label: 'Type', value: internshipType },
        { label: 'Duration', value: duration },
        { label: 'Monthly Stipend', value: stipend },
        { label: 'Skills Required', value: skillsRequired },
      ],
    },
  ]

  sections.forEach((section) => {
    const boxHeight = 24.5
    doc.setFillColor(232, 245, 238)
    doc.setDrawColor(...divider)
    doc.roundedRect(marginLeft, y, contentWidth, boxHeight, 3, 3, 'FD')
    doc.setDrawColor(...green)
    doc.setLineWidth(1.2)
    doc.line(marginLeft, y, marginLeft, y + boxHeight)

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.setTextColor(...navy)
    doc.text(section.title, marginLeft + 6, y + 7.1)

    const labelX = marginLeft + 6
    const labelValueX = marginLeft + 48
    let rowY = y + 12.2
    const rowStep = 3.65
    section.fields.forEach((field, index) => {
      const lineY = rowY + index * rowStep
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(7.4)
      doc.setTextColor(...gray)
      doc.text(String(field.label).toUpperCase(), labelX, lineY)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(...navy)
      const lines = doc.splitTextToSize(String(field.value || '-'), contentWidth - 54)
      doc.text(lines, labelValueX, lineY)
      if (lines.length > 1) rowY += (lines.length - 1) * 2.6
    })

    y += boxHeight + 4
  })

  // Terms & Conditions
  const termsHeight = 41.5
  doc.setFillColor(232, 245, 238)
  doc.setDrawColor(...divider)
  doc.roundedRect(marginLeft, y, contentWidth, termsHeight, 3, 3, 'FD')
  doc.setDrawColor(...green)
  doc.setLineWidth(1.2)
  doc.line(marginLeft, y, marginLeft, y + termsHeight)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.setTextColor(...navy)
  doc.text('TERMS & CONDITIONS', marginLeft + 6, y + 7.1)

  const terms = [
    "1. The intern agrees to comply with the company's internal rules, schedule, and code of conduct.",
    '2. All work produced during the internship is the exclusive intellectual property of ' +
      companyName +
      '.',
    '3. Both parties agree to maintain strict confidentiality of proprietary information during and after the internship.',
    '4. Either party may terminate this agreement with 7 days written notice. Stipend is pro-rated accordingly.',
    "5. This agreement is governed by the laws of the People's Democratic Republic of Algeria.",
  ]

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.2)
  doc.setTextColor(...navy)
  let termY = y + 12.3
  terms.forEach((term) => {
    const lines = doc.splitTextToSize(term, contentWidth - 12)
    doc.text(lines, marginLeft + 6, termY, { maxWidth: contentWidth - 12, align: 'justify' })
    termY += lines.length * 4.2 + 1.2
  })

  y += termsHeight + 6

  // Signature block
  const sigTop = y
  const colWidth = contentWidth / 3
  const sigLabels = ['THE INTERN', 'HOST COMPANY', 'STAG.IO PLATFORM']
  const sigNames = [studentName, 'Mme. Leila Mansouri', 'Stag.io Legal']
  const sigRoles = ['Intern', 'HR Director', reference]

  sigLabels.forEach((label, index) => {
    const x = marginLeft + colWidth * index
    const centerX = x + colWidth / 2
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9.2)
    doc.setTextColor(...navy)
    doc.text(label, centerX, sigTop, { align: 'center' })
    doc.setDrawColor(...navy)
    doc.setLineWidth(0.4)
    doc.line(x + 6, sigTop + 12, x + colWidth - 6, sigTop + 12)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7.5)
    doc.setTextColor(...gray)
    doc.text('Signature & Date', centerX, sigTop + 15.5, { align: 'center' })
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9)
    doc.setTextColor(...navy)
    doc.text(sigNames[index], centerX, sigTop + 22.5, { align: 'center' })
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.text(sigRoles[index], centerX, sigTop + 27, { align: 'center' })
  })

  // Footer
  doc.setDrawColor(...divider)
  doc.setLineWidth(0.5)
  doc.line(marginLeft, pageHeight - 15.2, pageWidth - marginRight, pageHeight - 15.2)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7.4)
  doc.setTextColor(...gray)
  doc.text(
    'Generated by Stag.io | www.stag.io | legal@stag.io | Ref: ' +
      reference +
      ' | ' +
      agreementDate,
    pageWidth / 2,
    pageHeight - 9.8,
    { align: 'center' },
  )

  const fileName = `${studentName.toLowerCase().replace(/\s+/g, '_')}_${companyName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')}_agreement.pdf`
  const pdfDataUrl = doc.output('datauristring')
  await adminAPI.validateApplication(selected.id, null, pdfDataUrl)
  doc.save(fileName)
  agreementMessage.value = `PDF agreement generated and saved for ${selected.student} at ${selected.company}.`
}

const formatDate = (value) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return date.toISOString().slice(0, 10)
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.validations-page {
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

.top-actions {
  margin-bottom: 0.75rem;
}

.generate-btn {
  border: 1px solid #1a9e5c;
  background: #1a9e5c;
  color: white;
  border-radius: 10px;
  padding: 0.58rem 0.95rem;
  font-weight: 600;
  cursor: pointer;
}

.page-header {
  margin-bottom: 1rem;
}

.page-title {
  font-size: 2rem;
  color: #0f172a;
  font-weight: 700;
}

.page-subtitle {
  margin-top: 0.35rem;
  color: #64748b;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  background: white;
  border: 1px solid #e6e9ec;
  border-radius: 12px;
  margin-bottom: 1rem;
  overflow: hidden;
}

.stat-box {
  text-align: center;
  padding: 1rem;
  border-right: 1px solid #edf0f2;
}

.stat-box.no-divider {
  border-right: none;
}

.stat-number {
  font-size: 1.7rem;
  font-weight: 700;
  color: #0f172a;
}

.stat-label {
  color: #64748b;
  font-size: 0.9rem;
}

.search-filter-row {
  display: flex;
  gap: 1rem;
  align-items: center;
  margin-bottom: 1rem;
}

.search-box {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  background: white;
  border: 1px solid #e6e9ec;
  border-radius: 10px;
  padding: 0 0.9rem;
}

.search-input {
  width: 100%;
  border: none;
  outline: none;
  font-size: 0.95rem;
  background: transparent;
  padding: 0.8rem 0;
}

.filter-tabs {
  display: flex;
  gap: 0.5rem;
}

.tab-btn {
  border: 1px solid #e5e7eb;
  background: #f3f4f6;
  color: #475569;
  border-radius: 999px;
  padding: 0.45rem 0.9rem;
  font-weight: 600;
  cursor: pointer;
}

.tab-btn.active {
  background: #1a9e5c;
  border-color: #1a9e5c;
  color: white;
}

.table-card {
  background: white;
  border: 1px solid #e6e9ec;
  border-radius: 12px;
  overflow: hidden;
}

.table-wrap {
  overflow-x: auto;
}

.validations-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 1100px;
}

.validations-table thead th {
  font-size: 0.73rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #94a3b8;
  font-weight: 700;
  text-align: left;
  padding: 0.8rem;
  border-bottom: 1px solid #edf0f2;
}

.validations-table tbody td {
  padding: 0.85rem 0.8rem;
  border-bottom: 1px solid #edf0f2;
  color: #334155;
  vertical-align: top;
  font-size: 0.9rem;
}

.validations-table tbody tr:hover {
  background: #f8fafc;
}

.student-name {
  color: #0f172a;
  font-weight: 700;
}

.student-university {
  margin-top: 0.2rem;
  color: #94a3b8;
  font-size: 0.82rem;
}

.status-pill {
  display: inline-block;
  border-radius: 999px;
  padding: 0.22rem 0.58rem;
  font-size: 0.75rem;
  font-weight: 600;
}

.status-pill.pending {
  background: rgba(251, 146, 60, 0.18);
  color: #c2410c;
}

.status-pill.validated {
  background: rgba(26, 158, 92, 0.16);
  color: #166534;
}

.status-pill.rejected {
  background: rgba(244, 114, 182, 0.16);
  color: #9d174d;
}

.actions {
  display: flex;
  gap: 0.4rem;
  flex-wrap: wrap;
}

.btn {
  border-radius: 8px;
  border: 1px solid transparent;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 0.34rem 0.6rem;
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
}

.btn.reject {
  background: #ef4444;
  color: white;
}

.empty-row {
  text-align: center;
  color: #64748b;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  display: grid;
  place-items: center;
  padding: 1rem;
  z-index: 200;
}

.details-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.38);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 1rem;
  z-index: 250;
}

.details-sheet {
  width: min(980px, 100%);
  max-height: 86vh;
  overflow: auto;
  background: white;
  border: 1px solid #e6e9ec;
  border-radius: 24px 24px 0 0;
  box-shadow: 0 -18px 50px rgba(15, 23, 42, 0.18);
  padding: 1.15rem;
}

.details-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1rem;
}

.details-head h3 {
  color: #0f172a;
}

.details-head p {
  margin-top: 0.3rem;
  color: #64748b;
}

.details-tabs {
  display: flex;
  gap: 0.6rem;
  flex-wrap: wrap;
  margin-bottom: 1rem;
}

.details-tab {
  border: 1px solid #d1d5db;
  background: #f8fafc;
  color: #334155;
  border-radius: 999px;
  padding: 0.55rem 0.95rem;
  font-weight: 700;
  cursor: pointer;
}

.details-tab.active {
  background: #1a9e5c;
  border-color: #1a9e5c;
  color: white;
}

.details-body {
  background: #f8fafc;
  border: 1px solid #e5e7eb;
  border-radius: 18px;
  padding: 1rem;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.95rem 1rem;
}

.detail-label {
  display: block;
  margin-bottom: 0.25rem;
  color: #64748b;
  font-size: 0.82rem;
  font-weight: 700;
}

.detail-grid p {
  color: #0f172a;
  line-height: 1.5;
}

@media (max-width: 768px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }
}

.modal-card {
  width: 100%;
  max-width: 560px;
  background: white;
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

.dark-mode {
  background: #0f172a;
}

.dark-mode .admin-navbar,
.dark-mode .stats-row,
.dark-mode .search-box,
.dark-mode .table-card {
  background: #1e293b;
  border-color: #334155;
}

.dark-mode .logo-text,
.dark-mode .page-title,
.dark-mode .stat-number,
.dark-mode .student-name {
  color: #f1f5f9;
}

.dark-mode .nav-link,
.dark-mode .page-subtitle,
.dark-mode .stat-label,
.dark-mode .validations-table tbody td,
.dark-mode .search-input {
  color: #cbd5e1;
}

.dark-mode .validations-table thead th,
.dark-mode .student-university {
  color: #94a3b8;
}

.dark-mode .validations-table tbody tr:hover {
  background: #334155;
}

.dark-mode .validations-table thead th,
.dark-mode .validations-table tbody td,
.dark-mode .stat-box {
  border-color: #334155;
}

.dark-mode .tab-btn {
  background: #334155;
  border-color: #475569;
  color: #cbd5e1;
}

.dark-mode .tab-btn.active {
  background: #1a9e5c;
  border-color: #1a9e5c;
  color: white;
}

.dark-mode .logout-btn {
  background: #334155;
  border-color: #475569;
  color: #e2e8f0;
}

.dark-mode .btn.details {
  background: #334155;
  border-color: #475569;
  color: #cbd5e1;
}

.dark-mode .modal-card {
  background: #1e293b;
  border-color: #334155;
}

.dark-mode .modal-head h3,
.dark-mode .modal-label {
  color: #f1f5f9;
}

.dark-mode .modal-text,
.dark-mode .close-btn {
  color: #cbd5e1;
}

.dark-mode .modal-select {
  background: #334155;
  border-color: #475569;
  color: #f1f5f9;
}

@media (max-width: 920px) {
  .search-filter-row {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-tabs {
    justify-content: flex-start;
    flex-wrap: wrap;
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

  .stats-row {
    grid-template-columns: 1fr 1fr;
  }

  .modal-actions {
    justify-content: stretch;
  }

  .modal-actions .btn {
    flex: 1;
  }

  .stat-box:nth-child(2) {
    border-right: none;
  }
}

@media (max-width: 520px) {
  .stats-row {
    grid-template-columns: 1fr;
  }

  .stat-box {
    border-right: none;
    border-bottom: 1px solid #edf0f2;
  }

  .stat-box:last-child {
    border-bottom: none;
  }
}
</style>
