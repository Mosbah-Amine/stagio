<template>
  <div class="candidate-tracking-page">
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
          <button
            type="button"
            class="nav-link"
            @click="router.push('/company-dashboard/manage-offers')"
          >
            Manage Offers
          </button>
          <button type="button" class="nav-link active">Candidates</button>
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
        <h1>Candidate Tracking</h1>
        <p>Review and manage all applicants across your active offers</p>
      </section>

      <section class="stats-row" aria-label="Candidate stats">
        <article class="stat-box">
          <p class="stat-value">{{ stats.all }}</p>
          <p class="stat-label">All</p>
        </article>
        <article class="stat-box">
          <p class="stat-value">{{ stats.pending }}</p>
          <p class="stat-label">Pending</p>
        </article>
        <article class="stat-box">
          <p class="stat-value">{{ stats.accepted }}</p>
          <p class="stat-label">Accepted</p>
        </article>
        <article class="stat-box">
          <p class="stat-value">{{ stats.rejected }}</p>
          <p class="stat-label">Rejected</p>
        </article>
      </section>

      <section class="search-filter-bar">
        <div class="search-box">
          <span class="search-icon">🔎</span>
          <input
            v-model="searchTerm"
            type="text"
            placeholder="Search by name, position, university..."
          />
        </div>

        <div class="filters" role="tablist" aria-label="Candidate status filters">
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

      <section class="candidates-grid" aria-label="Candidate cards">
        <article v-for="candidate in filteredCandidates" :key="candidate.id" class="candidate-card">
          <div class="card-top">
            <div class="candidate-main">
              <div class="avatar">{{ candidate.initials }}</div>
              <div>
                <div class="candidate-name-row">
                  <p class="candidate-name">{{ candidate.name }}</p>
                  <span v-if="candidate.verified" class="verified-badge" title="Verified student">
                    ✓ Verified
                  </span>
                </div>
                <p class="candidate-university">{{ candidate.university }}</p>
              </div>
            </div>
            <span class="status-badge" :class="candidate.status.toLowerCase()">{{
              candidate.status
            }}</span>
          </div>

          <hr />

          <p class="position-title">{{ candidate.position }}</p>
          <p class="candidate-details">{{ candidate.details }}</p>

          <div class="tags-row">
            <span v-for="tag in candidate.tags" :key="`${candidate.id}-${tag}`" class="tag">{{
              tag
            }}</span>
            <span class="tag overflow">+2</span>
          </div>

          <div class="actions-row">
            <button type="button" class="btn view" @click="openCvModal(candidate)">View CV</button>
            <button
              v-if="candidate.status === 'Accepted'"
              type="button"
              class="btn view"
              :disabled="!candidate.agreementPdfUrl"
              @click="downloadCandidateAgreement(candidate)"
            >
              <template v-if="candidate.agreementPdfUrl">Agreement PDF</template>
              <template v-else-if="candidate.internshipValidationStatus === 'REJECTED'"
                ><span class="rejected-text">Not accepted by admin</span></template
              >
              <template v-else>Agreement Pending</template>
            </button>
            <button
              v-if="candidate.status !== 'Accepted'"
              type="button"
              class="btn accept"
              @click.prevent.stop="updateStatus(candidate.id, 'ACCEPTED')"
            >
              Accept
            </button>
            <button
              v-if="candidate.status !== 'Rejected'"
              type="button"
              class="btn delete"
              @click.prevent.stop="updateStatus(candidate.id, 'REJECTED')"
            >
              Delete
            </button>
          </div>
        </article>
      </section>

      <div v-if="isCvModalOpen" class="cv-modal-overlay" @click.self="closeCvModal">
        <div class="cv-modal-card">
          <div class="cv-modal-head">
            <h3 class="cv-title-row">
              <span>{{ selectedCandidate?.name || 'Student' }} · Digital CV</span>
              <span
                v-if="selectedCandidate?.verified"
                class="verified-badge"
                title="Verified student"
              >
                ✓ Verified
              </span>
            </h3>
            <button type="button" class="close-btn" @click="closeCvModal">✕</button>
          </div>

          <p class="cv-role">{{ selectedCandidate?.position || '-' }}</p>
          <p class="cv-summary">
            {{
              selectedCandidate?.cv?.summary ||
              selectedCandidate?.profile?.bio ||
              selectedCandidate?.details ||
              'No summary available.'
            }}
          </p>

          <div class="cv-preview-card">
            <p class="meta-label">Name</p>
            <p class="meta-value cv-name-line">
              <span>{{ selectedCandidate?.name || '-' }}</span>
              <span
                v-if="selectedCandidate?.verified"
                class="verified-badge"
                title="Verified student"
              >
                ✓ Verified
              </span>
            </p>

            <p class="meta-label" style="margin-top: 0.6rem">Email</p>
            <p class="meta-value">{{ selectedCandidate?.email || '-' }}</p>

            <p class="meta-label" style="margin-top: 0.6rem">About Me</p>
            <p class="meta-value">
              {{ selectedCandidate?.cv?.summary || selectedCandidate?.profile?.bio || '-' }}
            </p>

            <p class="meta-label" style="margin-top: 0.6rem">Education</p>
            <p class="meta-value">{{ educationLine(selectedCandidate) }}</p>

            <p class="meta-label" style="margin-top: 0.6rem">Languages</p>
            <p class="meta-value">{{ languageItems(selectedCandidate).join(', ') || '-' }}</p>

            <p class="meta-label" style="margin-top: 0.6rem">Experiences</p>
            <p class="meta-value">{{ cvExperienceEntries(selectedCandidate).length }} entries</p>

            <p class="meta-label" style="margin-top: 0.6rem">Projects</p>
            <p class="meta-value">{{ cvProjectEntries(selectedCandidate).length }} entries</p>
          </div>

          <div class="cv-section">
            <h4>Skills</h4>
            <div class="tags-row">
              <span
                v-for="skill in selectedCandidate?.cvSkills || []"
                :key="`cv-skill-${skill}`"
                class="tag"
              >
                {{ skill }}
              </span>
              <span v-if="!(selectedCandidate?.cvSkills || []).length" class="cv-empty"
                >No skills listed.</span
              >
            </div>
          </div>

          <div class="cv-grid">
            <div class="cv-section">
              <h4>Education</h4>
              <p class="cv-text">{{ educationLine(selectedCandidate) }}</p>
            </div>
            <div class="cv-section">
              <h4>Experience</h4>
              <template v-if="cvExperienceEntries(selectedCandidate).length">
                <ul class="cv-list">
                  <li
                    v-for="(exp, idx) in cvExperienceEntries(selectedCandidate)"
                    :key="`exp-${idx}`"
                  >
                    <strong>{{ exp?.role || exp?.title || 'Experience' }}</strong>
                    <span v-if="exp?.company || exp?.school">
                      — {{ exp?.company || exp?.school }}
                    </span>
                    <div class="cv-text" v-if="exp?.description">{{ exp.description }}</div>
                  </li>
                </ul>
              </template>
              <p v-else class="cv-text">No experience details.</p>
            </div>
          </div>

          <div class="cv-section">
            <h4>Projects</h4>
            <template v-if="cvProjectEntries(selectedCandidate).length">
              <ul class="cv-list">
                <li
                  v-for="(project, idx) in cvProjectEntries(selectedCandidate)"
                  :key="`project-${idx}`"
                >
                  <strong>{{ project?.title || 'Project' }}</strong>
                  <div class="cv-text" v-if="project?.description">{{ project.description }}</div>
                  <a
                    v-if="project?.projectUrl"
                    :href="project.projectUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="project-link"
                  >
                    {{ project.projectUrl }}
                  </a>
                </li>
              </ul>
            </template>
            <p v-else class="cv-text">No project details.</p>
          </div>

          <div class="cv-actions">
            <button type="button" class="btn accept" @click="downloadCandidateCvPdf">
              ⬇ Download PDF CV
            </button>
            <a
              v-if="selectedCandidate?.cv?.cvPdfUrl"
              :href="selectedCandidate.cv.cvPdfUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn view"
            >
              Open PDF CV
            </a>
            <button type="button" class="btn" @click="closeCvModal">Close</button>
          </div>
        </div>
      </div>

      <CreateOfferModal v-model="isCreateModalOpen" />
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { companyAPI, tokenService } from '../services/api'
import NotificationCenter from './NotificationCenter.vue'
import CreateOfferModal from './CreateOfferModal.vue'
import jsPDF from 'jspdf'

const router = useRouter()
const route = useRoute()

const handleLogout = () => {
  tokenService.clearAuth()
  router.push('/')
}

const searchTerm = ref('')
const activeFilter = ref('All')
const tabs = ['All', 'Pending', 'Accepted', 'Rejected']
const isCreateModalOpen = ref(false)
const isCvModalOpen = ref(false)
const selectedCandidate = ref(null)

const candidates = ref([])

const toDisplayStatus = (status) => {
  const value = String(status || 'PENDING').toUpperCase()
  if (value === 'ACCEPTED') return 'Accepted'
  if (value === 'VALIDATED') return 'Accepted'
  if (value === 'REJECTED') return 'Rejected'
  return 'Pending'
}

const mapApplicationToCandidate = (application) => {
  const student = application.student || {}
  const profile = student.studentProfile || {}
  const cv = student.digitalCv || null
  const experiences = Array.isArray(student.studentExperiences) ? student.studentExperiences : []
  const projects = Array.isArray(student.studentProjects) ? student.studentProjects : []
  const name = student.name || 'Unknown Student'
  const words = String(name).trim().split(/\s+/).filter(Boolean)
  const initials =
    words
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase())
      .join('') || 'ST'

  const stringifyCvPart = (value) => {
    if (!value) return ''
    if (typeof value === 'string') return value
    if (Array.isArray(value)) {
      return value
        .map((entry) => {
          if (typeof entry === 'string') return entry
          if (entry && typeof entry === 'object') {
            return [entry.title, entry.role, entry.school, entry.company, entry.description]
              .filter(Boolean)
              .join(' · ')
          }
          return ''
        })
        .filter(Boolean)
        .join(' | ')
    }
    if (typeof value === 'object') {
      return Object.values(value).flat().join(' | ')
    }
    return String(value)
  }

  const cvSkills =
    Array.isArray(cv?.skills) && cv.skills.length
      ? cv.skills
      : Array.isArray(profile.skills)
        ? profile.skills
        : []

  return {
    id: application.id,
    offerId: application.offer?.id,
    initials,
    name,
    verified: Boolean(student.verified),
    email: student.email || '',
    university: profile.university || 'Unknown University',
    status: toDisplayStatus(application.status),
    position: application.offer?.jobTitle || 'Untitled Offer',
    details: `${profile.major || 'Student'}${profile.year ? ` · ${profile.year}${profile.year === 1 ? 'st' : profile.year === 2 ? 'nd' : profile.year === 3 ? 'rd' : 'th'} Year` : ''}`,
    tags: (profile.skills || []).slice(0, 3),
    profile,
    experiences,
    projects,
    cv,
    cvSkills,
    cvEducation: stringifyCvPart(cv?.education),
    cvExperience: stringifyCvPart(cv?.experiences),
    cvProjects: stringifyCvPart(cv?.projects),
    agreementPdfUrl: application.internshipValidation?.agreementPdfUrl || null,
    internshipValidationStatus: application.internshipValidation?.status || null,
  }
}

const educationLine = (candidate) => {
  const c = candidate || {}
  const p = c.profile || {}
  if (p.education) return p.education
  const segments = [p.university, p.major].filter(Boolean)
  if (p.year) segments.push(`Year ${p.year}`)
  return segments.join(' · ') || c.cvEducation || '-'
}

const languageItems = (candidate) => {
  const langs = candidate?.profile?.languages
  return Array.isArray(langs) ? langs.filter(Boolean) : []
}

const cvExperienceEntries = (candidate) => {
  if (Array.isArray(candidate?.experiences) && candidate.experiences.length)
    return candidate.experiences
  const cvExp = candidate?.cv?.experiences
  if (Array.isArray(cvExp)) return cvExp
  return []
}

const cvProjectEntries = (candidate) => {
  if (Array.isArray(candidate?.projects) && candidate.projects.length) return candidate.projects
  const cvProjects = candidate?.cv?.projects
  if (Array.isArray(cvProjects)) return cvProjects
  return []
}

const downloadCandidateCvPdf = () => {
  const candidate = selectedCandidate.value
  if (!candidate) return

  const p = candidate.profile || {}
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const pageHeight = 297
  const marginX = 16
  const contentWidth = 178
  let y = 16

  doc.setFillColor(26, 158, 92)
  doc.rect(0, 0, 210, 52, 'F')
  y = 12

  const ensureSpace = (needed = 8) => {
    if (y + needed > pageHeight - 16) {
      doc.addPage()
      y = 16
    }
  }

  const writeText = ({
    text = '',
    x = marginX,
    size = 10,
    bold = false,
    color = [31, 41, 55],
    width = contentWidth,
    lineHeight = 5,
    extraGap = 0,
  }) => {
    if (!text) return
    doc.setFont('helvetica', bold ? 'bold' : 'normal')
    doc.setFontSize(size)
    doc.setTextColor(...color)
    const lines = doc.splitTextToSize(String(text), width)
    ensureSpace(lines.length * lineHeight + 2)
    doc.text(lines, x, y)
    y += lines.length * lineHeight + extraGap
  }

  const sectionTitle = (title) => {
    ensureSpace(8)
    writeText({
      text: title.toUpperCase(),
      size: 11,
      bold: true,
      color: [26, 158, 92],
      extraGap: 0,
    })
    y += 1.5
  }

  writeText({
    text: candidate.name || 'Student Name',
    size: 19,
    bold: true,
    color: [255, 255, 255],
    extraGap: 1,
  })
  writeText({ text: candidate.details || 'Student', size: 11, color: [226, 232, 240], extraGap: 1 })

  const contactLine = [candidate.email, p.phone, p.location, p.linkedIn, p.github, p.portfolio]
    .filter(Boolean)
    .join('  •  ')
  if (contactLine) writeText({ text: contactLine, size: 9.2, color: [241, 245, 249], extraGap: 1 })

  y = 58
  sectionTitle('Professional Summary')
  writeText({
    text: candidate.cv?.summary || p.bio || 'No summary provided yet.',
    size: 10,
    extraGap: 0.5,
  })

  sectionTitle('Education')
  writeText({ text: educationLine(candidate), size: 10, bold: true, extraGap: 0.5 })

  sectionTitle('Skills & Languages')
  const skillsLine = (candidate.cvSkills || []).length
    ? candidate.cvSkills.join(', ')
    : 'No skills added yet.'
  const langs = languageItems(candidate)
  const languagesLine = langs.length ? langs.join(', ') : 'No languages added yet.'
  writeText({ text: `Skills: ${skillsLine}`, size: 10 })
  writeText({ text: `Languages: ${languagesLine}`, size: 10, extraGap: 0.5 })

  sectionTitle('Experience')
  const experiences = cvExperienceEntries(candidate)
  if (experiences.length) {
    experiences.forEach((exp) => {
      const role = exp?.role || exp?.title || 'Experience'
      const company = exp?.company || exp?.school || ''
      writeText({ text: company ? `${role} — ${company}` : role, size: 10.5, bold: true })
      const meta = [exp?.location, exp?.dates].filter(Boolean).join(' | ')
      if (meta) writeText({ text: meta, size: 9.5, color: [71, 85, 105] })
      writeText({
        text: `• ${exp?.description || 'No description provided.'}`,
        size: 9.8,
        extraGap: 0.5,
      })
    })
  } else {
    writeText({
      text: 'No experience entries added yet.',
      size: 10,
      color: [100, 116, 139],
      extraGap: 1,
    })
  }

  sectionTitle('Projects')
  const projects = cvProjectEntries(candidate)
  if (projects.length) {
    projects.forEach((project) => {
      writeText({ text: project?.title || 'Project', size: 10.5, bold: true })
      writeText({ text: `• ${project?.description || 'No description provided.'}`, size: 9.8 })
      if (project?.projectUrl)
        writeText({ text: `Link: ${project.projectUrl}`, size: 9.5, color: [37, 99, 235] })
      if (Array.isArray(project?.tags) && project.tags.length) {
        writeText({
          text: `Tech: ${project.tags.join(', ')}`,
          size: 9.5,
          color: [71, 85, 105],
          extraGap: 0.5,
        })
      }
    })
  } else {
    writeText({
      text: 'No project entries added yet.',
      size: 10,
      color: [100, 116, 139],
      extraGap: 1,
    })
  }

  const today = new Date().toISOString().slice(0, 10)
  doc.setFont('helvetica', 'italic')
  doc.setFontSize(8.5)
  doc.setTextColor(148, 163, 184)
  doc.text(`Generated by Stag.io on ${today}`, marginX, 290)

  const safeName = String(candidate.name || 'student')
    .replace(/\s+/g, '_')
    .toLowerCase()
  doc.save(`${safeName}_cv.pdf`)
}

const loadCandidates = async () => {
  try {
    const response = await companyAPI.getCandidates()
    const list = response?.data?.applications || []
    candidates.value = list.map(mapApplicationToCandidate)
  } catch (error) {
    console.error('Error loading candidates:', error)
    candidates.value = []
  }
}

const stats = computed(() => {
  const all = candidates.value.length
  const pending = candidates.value.filter((candidate) => candidate.status === 'Pending').length
  const accepted = candidates.value.filter((candidate) => candidate.status === 'Accepted').length
  const rejected = candidates.value.filter((candidate) => candidate.status === 'Rejected').length

  return { all, pending, accepted, rejected }
})

const filteredCandidates = computed(() => {
  const search = searchTerm.value.trim().toLowerCase()
  const selectedOfferId = String(route.query.offerId || '')

  return candidates.value.filter((candidate) => {
    const matchesStatus = activeFilter.value === 'All' || candidate.status === activeFilter.value
    const matchesOffer = !selectedOfferId || candidate.offerId === selectedOfferId
    const matchesSearch =
      !search ||
      candidate.name.toLowerCase().includes(search) ||
      candidate.position.toLowerCase().includes(search) ||
      candidate.university.toLowerCase().includes(search)

    return matchesStatus && matchesOffer && matchesSearch
  })
})

const updateStatus = async (id, status) => {
  const candidate = candidates.value.find((item) => item.id === id)
  if (!candidate) return

  try {
    const normalizedStatus = String(status || '').toUpperCase()
    const response = await companyAPI.updateApplicationStatus(id, normalizedStatus)
    if (response?.success === false) return

    const backendStatus = response?.data?.application?.status
    candidate.status = toDisplayStatus(backendStatus || normalizedStatus)

    // Keep local list fully in sync with backend after update
    loadCandidates()
  } catch (error) {
    console.error('Error updating candidate status:', error)
  }
}

const openCvModal = (candidate) => {
  selectedCandidate.value = candidate
  isCvModalOpen.value = true
}

const closeCvModal = () => {
  isCvModalOpen.value = false
  selectedCandidate.value = null
}

const downloadCandidateAgreement = (candidate) => {
  if (!candidate?.agreementPdfUrl) return
  const link = document.createElement('a')
  link.href = candidate.agreementPdfUrl
  link.download = `${candidate.name || 'candidate'}_${candidate.id}_agreement.pdf`
  link.click()
}

onMounted(() => {
  loadCandidates()
})
</script>

<style scoped>
.candidate-tracking-page {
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
}

.page-header h1 {
  margin: 0;
  font-size: clamp(1.4rem, 2.4vw, 2rem);
}

.page-header p {
  margin: 0.38rem 0 0;
  color: #6b7280;
}

.stats-row {
  margin-top: 0.9rem;
  background: #f3f4f6;
  border-radius: 14px;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  overflow: hidden;
}

.stat-box {
  padding: 0.95rem;
  text-align: center;
  border-right: 1px solid #e2e8f0;
}

.stat-box:last-child {
  border-right: none;
}

.stat-value {
  margin: 0;
  font-size: 1.55rem;
  font-weight: 800;
  color: #0d1f2d;
}

.stat-label {
  margin: 0.2rem 0 0;
  font-size: 0.9rem;
  color: #6b7280;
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

.candidates-grid {
  margin-top: 0.9rem;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.85rem;
}

.candidate-card {
  background: #ffffff;
  border: 1px solid #e6e9ec;
  border-radius: 14px;
  box-shadow: 0 6px 14px rgba(15, 23, 42, 0.05);
  padding: 0.9rem;
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.7rem;
}

.candidate-main {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-width: 0;
}

.avatar {
  width: 2.2rem;
  height: 2.2rem;
  border-radius: 999px;
  background: #1a9e5c;
  color: #ffffff;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.candidate-name {
  margin: 0;
  font-weight: 800;
  color: #0d1f2d;
}

.candidate-name-row {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  flex-wrap: wrap;
}

.cv-title-row,
.cv-name-line {
  display: flex;
  align-items: center;
  gap: 0.45rem;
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
  padding: 0.18rem 0.45rem;
  line-height: 1;
}

.candidate-university {
  margin: 0.15rem 0 0;
  color: #6b7280;
  font-size: 0.84rem;
}

.status-badge {
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.24rem 0.56rem;
  white-space: nowrap;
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

.rejected-text {
  display: inline-block;
  background: #fff1f2;
  color: #9f1239;
  padding: 0.2rem 0.45rem;
  border-radius: 999px;
  font-weight: 700;
  font-size: 0.82rem;
}

.rejected-action-btn {
  background: transparent;
  border: 1px solid rgba(190, 18, 60, 0.14);
  color: #9f1239;
  padding: 0.45rem 0.8rem;
  border-radius: 8px;
}

.rejected-action-btn:disabled {
  opacity: 0.85;
  cursor: not-allowed;
}

.candidate-card hr {
  border: none;
  border-top: 1px solid #e8edf1;
  margin: 0.75rem 0;
}

.position-title {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 700;
  color: #0f172a;
}

.candidate-details {
  margin: 0.35rem 0 0;
  color: #64748b;
  font-size: 0.86rem;
  line-height: 1.5;
}

.tags-row {
  margin-top: 0.6rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.tag {
  background: #f2f4f7;
  color: #526170;
  border-radius: 999px;
  padding: 0.2rem 0.52rem;
  font-size: 0.73rem;
  font-weight: 600;
}

.tag.overflow {
  color: #6b7280;
}

.actions-row {
  margin-top: 0.75rem;
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 0.45rem;
}

.btn {
  border-radius: 8px;
  padding: 0.5rem 0.65rem;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
}

.btn.view {
  border: 1px solid #d5dce3;
  background: #ffffff;
  color: #334155;
}

.btn.reject {
  border: 1px solid #fecdd3;
  background: #ffffff;
  color: #be123c;
}

.btn.accept {
  border: 1px solid #1a9e5c;
  background: #1a9e5c;
  color: #ffffff;
}

.btn.delete {
  border: 1px solid #fecdd3;
  background: #ffffff;
  color: #be123c;
}

.cv-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(2, 6, 23, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  z-index: 1100;
}

.cv-modal-card {
  width: min(760px, 100%);
  max-height: 88vh;
  overflow: auto;
  background: #ffffff;
  border-radius: 14px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 20px 40px rgba(15, 23, 42, 0.25);
  padding: 1rem;
}

.cv-modal-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.8rem;
}

.cv-modal-head h3 {
  margin: 0;
  font-size: 1.05rem;
}

.close-btn {
  border: none;
  background: transparent;
  font-size: 1rem;
  cursor: pointer;
  color: #475569;
}

.cv-role {
  margin: 0.45rem 0 0;
  font-weight: 700;
  color: #0f172a;
}

.cv-summary {
  margin: 0.35rem 0 0;
  color: #475569;
  line-height: 1.55;
}

.cv-preview-card {
  margin-top: 0.75rem;
  border: 1px solid #e5e7eb;
  background: #f8fafc;
  border-radius: 10px;
  padding: 0.75rem;
}

.meta-label {
  margin: 0;
  color: #64748b;
  font-size: 0.8rem;
  font-weight: 700;
}

.meta-value {
  margin: 0.2rem 0 0;
  color: #1f2937;
  line-height: 1.5;
}

.cv-section {
  margin-top: 0.75rem;
}

.cv-section h4 {
  margin: 0;
  font-size: 0.84rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #64748b;
}

.cv-text {
  margin: 0.35rem 0 0;
  color: #334155;
  line-height: 1.55;
}

.cv-list {
  margin: 0.35rem 0 0;
  padding-left: 1rem;
  display: grid;
  gap: 0.45rem;
  color: #334155;
}

.project-link {
  display: inline-block;
  margin-top: 0.2rem;
  color: #2563eb;
  font-size: 0.85rem;
  word-break: break-all;
}

.cv-grid {
  margin-top: 0.35rem;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.8rem;
}

.cv-empty {
  color: #64748b;
  font-size: 0.82rem;
}

.cv-actions {
  margin-top: 0.95rem;
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

@media (max-width: 1024px) {
  .search-filter-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .candidates-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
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

  .stats-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .stat-box {
    border-right: 1px solid #e2e8f0;
  }

  .stat-box:nth-child(2n) {
    border-right: none;
  }

  .candidates-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .page-main {
    padding: 0.85rem;
  }

  .actions-row {
    grid-template-columns: 1fr;
  }

  .cv-grid {
    grid-template-columns: 1fr;
  }
}
</style>
