<template>
  <div class="profile-page" :class="{ 'dark-mode': isDarkMode }">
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
            <a href="#" class="nav-link" @click.prevent="router.push('/my-applications')"
              >My Applications</a
            >
            <a href="#" class="nav-link active" @click.prevent="router.push('/student-profile')"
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
          <div class="user-avatar">{{ userInitials }}</div>
        </div>
      </div>
    </nav>

    <main class="profile-content">
      <section class="profile-hero-card">
        <div class="profile-banner">
          <div class="photo-frame">
            <img
              v-if="profile.avatarUrl"
              :src="profile.avatarUrl"
              alt="Profile picture"
              class="profile-photo"
            />
            <div v-else class="photo-placeholder">👨‍🎓</div>
          </div>
          <label v-if="isEditingProfile" class="avatar-upload-btn">
            Change Photo
            <input
              type="file"
              accept="image/*"
              class="hidden-file"
              @change="handleAvatarFileChange"
            />
          </label>
        </div>

        <div class="profile-meta-row">
          <div class="identity-block">
            <div class="student-name-row">
              <h1 class="student-name">{{ profile.name || 'Student Name' }}</h1>
              <span v-if="isVerified" class="verified-badge" title="Verified student">
                ✓ Verified
              </span>
            </div>
            <p class="student-subtitle">{{ studentSubtitle }}</p>
            <div v-if="isEditingProfile" class="form-grid" style="margin-top: 0.75rem">
              <input v-model="profile.name" class="form-input" placeholder="Full name" />
              <input v-model="profile.major" class="form-input" placeholder="Major" />
              <input
                v-model="profile.year"
                class="form-input"
                type="number"
                min="1"
                max="8"
                placeholder="Year"
              />
            </div>
          </div>
          <div class="profile-edit-actions">
            <button class="edit-btn" :disabled="isSavingProfile" @click="toggleProfileEdit">
              {{ isEditingProfile ? '💾 Save Profile' : '✏ Edit Profile' }}
            </button>
            <p
              v-if="profileSaveMessage"
              class="save-message"
              :class="{ error: saveMessageType === 'error' }"
            >
              {{ profileSaveMessage }}
            </p>
          </div>
        </div>
      </section>

      <section class="main-layout">
        <aside class="left-sidebar">
          <div class="sidebar-section">
            <h3 class="section-label">CONTACT INFO</h3>
            <div class="contact-list">
              <div class="contact-row">
                <span class="contact-icon">✉</span>
                <div>
                  <p class="meta-label">Email</p>
                  <p class="meta-value">{{ profile.email || '-' }}</p>
                </div>
              </div>
              <div class="contact-row">
                <span class="contact-icon">📞</span>
                <div>
                  <p class="meta-label">Phone</p>
                  <p class="meta-value">{{ profile.phone || '-' }}</p>
                </div>
              </div>
              <div class="contact-row">
                <span class="contact-icon">📍</span>
                <div>
                  <p class="meta-label">Location</p>
                  <p class="meta-value">{{ profile.location || '-' }}</p>
                </div>
              </div>
              <div class="contact-row">
                <span class="contact-icon">🎓</span>
                <div>
                  <p class="meta-label">University</p>
                  <p class="meta-value">{{ profile.university || '-' }}</p>
                </div>
              </div>
            </div>

            <div v-if="isEditingProfile" class="form-grid single-col" style="margin-top: 0.8rem">
              <input v-model="profile.email" class="form-input" placeholder="Email" />
              <input v-model="profile.phone" class="form-input" placeholder="Phone" />
              <input v-model="profile.location" class="form-input" placeholder="Location" />
              <input v-model="profile.university" class="form-input" placeholder="University" />
              <input v-model="profile.major" class="form-input" placeholder="Major" />
              <input
                v-model="profile.year"
                class="form-input"
                type="number"
                min="1"
                max="8"
                placeholder="Year"
              />
            </div>
          </div>

          <div class="sidebar-section">
            <h3 class="section-label">LINKS</h3>
            <div class="links-list">
              <a
                :href="profile.github || '#'"
                class="link-row"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span class="platform-box github">⚫</span>
                <span>{{ profile.github || 'GitHub' }}</span>
                <span class="external">↗</span>
              </a>
              <a
                :href="profile.linkedIn || '#'"
                class="link-row"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span class="platform-box linkedin">🔵</span>
                <span>{{ profile.linkedIn || 'LinkedIn' }}</span>
                <span class="external">↗</span>
              </a>
              <a
                :href="profile.portfolio || '#'"
                class="link-row"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span class="platform-box portfolio">🟢</span>
                <span>{{ profile.portfolio || 'Portfolio' }}</span>
                <span class="external">↗</span>
              </a>
            </div>

            <div v-if="isEditingProfile" class="form-grid single-col" style="margin-top: 0.8rem">
              <input v-model="profile.github" class="form-input" placeholder="GitHub URL" />
              <input v-model="profile.linkedIn" class="form-input" placeholder="LinkedIn URL" />
              <input v-model="profile.portfolio" class="form-input" placeholder="Portfolio URL" />
            </div>
          </div>

          <div class="sidebar-section">
            <h3 class="section-label">STATS</h3>
            <div class="stats-grid">
              <div class="mini-stat green">
                <div class="mini-number">12</div>
                <div class="mini-label">Applications</div>
              </div>
              <div class="mini-stat orange">
                <div class="mini-number">28</div>
                <div class="mini-label">Profile Views</div>
              </div>
              <div class="mini-stat green">
                <div class="mini-number">12</div>
                <div class="mini-label">Skills</div>
              </div>
              <div class="mini-stat pink">
                <div class="mini-number">5</div>
                <div class="mini-label">Projects</div>
              </div>
            </div>
          </div>

          <div class="sidebar-section no-border">
            <h3 class="section-label">LANGUAGES</h3>
            <ul class="language-list">
              <li v-for="lang in languageItems" :key="lang">🌐 {{ lang }}</li>
            </ul>
            <textarea
              v-if="isEditingProfile"
              v-model="languagesInput"
              class="form-input form-textarea"
              placeholder="One language per line (e.g. English (Advanced))"
              style="margin-top: 0.75rem"
            ></textarea>
          </div>
        </aside>

        <section class="right-content">
          <div class="tabs-row">
            <button
              class="tab-btn"
              :class="{ active: activeTab === 'overview' }"
              @click="activeTab = 'overview'"
            >
              Overview
            </button>
            <button
              class="tab-btn"
              :class="{ active: activeTab === 'experience' }"
              @click="activeTab = 'experience'"
            >
              Experience
            </button>
            <button
              class="tab-btn"
              :class="{ active: activeTab === 'projects' }"
              @click="activeTab = 'projects'"
            >
              Projects
            </button>
            <button
              class="tab-btn"
              :class="{ active: activeTab === 'digitalCv' }"
              @click="activeTab = 'digitalCv'"
            >
              Digital CV
            </button>
          </div>

          <div v-if="activeTab === 'overview'" class="tab-panel">
            <div class="availability-banner">
              <div class="availability-left">
                <div class="briefcase-box">💼</div>
                <div>
                  <p class="availability-title">Available for Internship</p>
                  <p class="availability-subtitle">Open to internship opportunities</p>
                </div>
              </div>
              <button
                class="availability-toggle"
                :class="{ on: isAvailable }"
                @click="isAvailable = !isAvailable"
              >
                <span class="toggle-thumb"></span>
              </button>
            </div>

            <div class="content-card">
              <h3 class="section-label">ABOUT ME</h3>
              <p class="about-text">{{ profile.bio || 'Add your profile summary.' }}</p>

              <textarea
                v-if="isEditingProfile"
                v-model="profile.bio"
                class="form-input form-textarea"
                placeholder="Write your profile summary"
              ></textarea>
            </div>

            <div class="content-card">
              <h3 class="section-label">SKILLS</h3>
              <div class="skills-wrap">
                <button
                  v-for="skill in skills"
                  :key="skill"
                  class="skill-pill"
                  @click="removeSkill(skill)"
                  title="Remove skill"
                >
                  <span>{{ skill }}</span>
                  <span class="remove-mark">×</span>
                </button>
              </div>

              <div class="skill-input-row">
                <input
                  v-model="newSkill"
                  class="skill-input"
                  placeholder="Add a skill (press Enter)"
                  @keydown.enter.prevent="addSkill"
                />
                <button class="add-skill-btn" @click="addSkill">Add</button>
              </div>
              <p class="input-hint">Hover a skill to remove it</p>
            </div>

            <div class="content-card">
              <h3 class="section-label">EDUCATION</h3>
              <div class="education-card">
                <div class="edu-icon">🎓</div>
                <div>
                  <h4 class="edu-title">{{ latestEducation?.diploma || 'No diploma set' }}</h4>
                  <p class="edu-text">{{ profile.university || 'University not set' }}</p>
                  <p class="edu-text">{{ educationLine }}</p>
                </div>
              </div>

              <div v-if="educations.length" class="experience-list" style="margin-top: 0.75rem">
                <article v-for="item in educations" :key="item.id" class="experience-card">
                  <div class="exp-top-row">
                    <div>
                      <h4 class="exp-role">{{ item.diploma }}</h4>
                      <p class="exp-meta">
                        {{ item.year || '-' }} · Average: {{ item.average ?? '-' }} · Mention:
                        {{ item.mention || '-' }}
                      </p>
                    </div>

                    <div v-if="isEditingProfile" class="exp-actions-right">
                      <button class="tiny-icon-btn" title="Edit" @click="startEditEducation(item)">
                        ✏
                      </button>
                      <button
                        class="tiny-icon-btn"
                        title="Delete"
                        @click="deleteEducation(item.id)"
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                </article>
              </div>

              <div v-if="isEditingProfile" style="margin-top: 0.75rem">
                <button class="add-dashed-btn" @click="showEducationForm = !showEducationForm">
                  + Add Education
                </button>
              </div>

              <div
                v-if="isEditingProfile && showEducationForm"
                class="add-form-card"
                style="margin-top: 0.75rem"
              >
                <div class="form-grid">
                  <input
                    v-model="educationForm.diploma"
                    class="form-input"
                    placeholder="Diploma (e.g. Bac)"
                  />
                  <input
                    v-model="educationForm.year"
                    class="form-input"
                    type="number"
                    min="1900"
                    max="2100"
                    placeholder="Graduation year (e.g. 2024)"
                  />
                  <input
                    v-model="educationForm.average"
                    class="form-input"
                    type="number"
                    step="0.01"
                    min="0"
                    max="20"
                    placeholder="Average (e.g. 14.25)"
                  />
                  <input
                    v-model="educationForm.mention"
                    class="form-input"
                    placeholder="Mention (Pass / Fairly Good / Good / Very Good)"
                  />
                </div>

                <div class="form-actions">
                  <button class="edit-btn" @click="cancelEducationEdit">Cancel</button>
                  <button class="add-skill-btn" @click="addEducation">
                    {{ editingEducationId ? 'Update Education' : 'Save Education' }}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div v-else-if="activeTab === 'experience'" class="tab-panel">
            <div class="experience-list">
              <article v-for="(exp, index) in experiences" :key="exp.id" class="experience-card">
                <div class="exp-top-row">
                  <div class="exp-left">
                    <div class="exp-avatar" :style="{ backgroundColor: exp.color }">
                      {{ exp.initials }}
                    </div>
                    <div>
                      <h4 class="exp-role">{{ exp.role }}</h4>
                      <p class="exp-company">{{ exp.company }}</p>
                      <p class="exp-meta">📍 {{ exp.location }} · {{ exp.dates }}</p>
                    </div>
                  </div>

                  <div class="exp-actions-right">
                    <span class="exp-badge" :class="exp.status.toLowerCase()">{{
                      exp.status
                    }}</span>
                    <button
                      v-if="isEditingProfile"
                      class="tiny-icon-btn"
                      title="Edit"
                      @click="startEditExperience(exp)"
                    >
                      ✏
                    </button>
                    <button
                      v-if="isEditingProfile"
                      class="tiny-icon-btn"
                      title="Delete"
                      @click="deleteExperience(exp.id)"
                    >
                      🗑
                    </button>
                  </div>
                </div>

                <p class="exp-description">{{ exp.description }}</p>

                <div class="exp-tags">
                  <span v-for="tag in exp.tags" :key="tag" class="exp-tag">{{ tag }}</span>
                </div>

                <div v-if="index !== experiences.length - 1" class="exp-divider"></div>
              </article>
            </div>

            <button
              v-if="isEditingProfile"
              class="add-dashed-btn"
              @click="showExperienceForm = !showExperienceForm"
            >
              + Add Experience
            </button>

            <div v-if="showExperienceForm" class="add-form-card">
              <div class="form-grid">
                <input v-model="experienceForm.role" class="form-input" placeholder="Role title" />
                <input v-model="experienceForm.company" class="form-input" placeholder="Company" />
                <input v-model="experienceForm.location" class="form-input" placeholder="City" />
                <input v-model="experienceForm.dates" class="form-input" placeholder="Date range" />
              </div>
              <textarea
                v-model="experienceForm.description"
                class="form-input form-textarea"
                placeholder="Description"
              ></textarea>
              <div class="form-actions">
                <button class="edit-btn" @click="showExperienceForm = false">Cancel</button>
                <button class="add-skill-btn" @click="addExperience">
                  {{ editingExperienceId ? 'Update Experience' : 'Save Experience' }}
                </button>
              </div>
            </div>
          </div>

          <div v-else-if="activeTab === 'projects'" class="tab-panel">
            <div class="projects-grid">
              <article v-for="(project, index) in projects" :key="project.id" class="project-card">
                <div class="project-image">
                  <div class="project-overlay-actions" :class="{ 'always-visible': index === 0 }">
                    <button
                      v-if="isEditingProfile"
                      class="tiny-icon-btn"
                      title="Edit"
                      @click="startEditProject(project)"
                    >
                      ✏
                    </button>
                    <button
                      v-if="isEditingProfile"
                      class="tiny-icon-btn"
                      title="Delete"
                      @click="deleteProject(project.id)"
                    >
                      🗑
                    </button>
                  </div>
                </div>

                <div class="project-body">
                  <div class="project-title-row">
                    <h4 class="project-title">{{ project.title }}</h4>
                    <a
                      v-if="project.projectUrl"
                      class="external"
                      :href="project.projectUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                      >🔗</a
                    >
                  </div>
                  <p class="project-description">{{ project.description }}</p>
                  <div class="project-tags">
                    <span v-for="tag in project.tags" :key="tag" class="project-tag">{{
                      tag
                    }}</span>
                  </div>
                </div>
              </article>
            </div>

            <button
              v-if="isEditingProfile"
              class="add-dashed-btn"
              @click="showProjectForm = !showProjectForm"
            >
              + Add Project
            </button>

            <div v-if="showProjectForm" class="add-form-card">
              <div class="form-grid single-col">
                <input v-model="projectForm.title" class="form-input" placeholder="Project title" />
                <textarea
                  v-model="projectForm.description"
                  class="form-input form-textarea"
                  placeholder="Project description"
                ></textarea>
                <input
                  v-model="projectForm.tags"
                  class="form-input"
                  placeholder="Tags (comma separated)"
                />
                <input
                  v-model="projectForm.projectUrl"
                  class="form-input"
                  placeholder="Project link (https://...)"
                />
              </div>
              <div class="form-actions">
                <button class="edit-btn" @click="showProjectForm = false">Cancel</button>
                <button class="add-skill-btn" @click="addProject">
                  {{ editingProjectId ? 'Update Project' : 'Save Project' }}
                </button>
              </div>
            </div>
          </div>

          <div v-else-if="activeTab === 'digitalCv'" class="tab-panel">
            <div class="add-form-card">
              <h3 class="section-label">DIGITAL CV PREVIEW</h3>
              <p class="about-text" style="margin-bottom: 0.8rem">
                Your CV will be generated automatically from your profile data (About Me, Education,
                Languages, Experiences, and Projects).
              </p>

              <div class="content-card" style="margin: 0">
                <p class="meta-label">Name</p>
                <p class="meta-value">{{ profile.name || '-' }}</p>
                <p class="meta-label" style="margin-top: 0.6rem">Email</p>
                <p class="meta-value">{{ profile.email || '-' }}</p>
                <p class="meta-label" style="margin-top: 0.6rem">About Me</p>
                <p class="meta-value">{{ profile.bio || '-' }}</p>
                <p class="meta-label" style="margin-top: 0.6rem">Education</p>
                <template v-if="educationLines.length">
                  <p v-for="(line, idx) in educationLines" :key="idx" class="meta-value">
                    {{ line }}
                  </p>
                </template>
                <p v-else class="meta-value">-</p>
                <p class="meta-label" style="margin-top: 0.6rem">Languages</p>
                <p class="meta-value">{{ languageItems.join(', ') || '-' }}</p>
                <p class="meta-label" style="margin-top: 0.6rem">Experiences</p>
                <p class="meta-value">{{ experiences.length }} entries</p>
                <p class="meta-label" style="margin-top: 0.6rem">Projects</p>
                <p class="meta-value">{{ projects.length }} entries</p>
              </div>

              <div class="form-actions">
                <button class="add-skill-btn" @click="downloadDigitalCvPdf">
                  ⬇ Download PDF CV
                </button>
              </div>
            </div>
          </div>

          <div v-else class="tab-panel placeholder-panel">
            <p>{{ activeTabLabel }} content coming soon.</p>
          </div>
        </section>
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { studentAPI, tokenService } from '../services/api'
import NotificationCenter from './NotificationCenter.vue'
import jsPDF from 'jspdf'

const router = useRouter()
const isDarkMode = ref(false)
const isAvailable = ref(true)
const activeTab = ref('overview')
const isEditingProfile = ref(false)
const newSkill = ref('')
const showExperienceForm = ref(false)
const showProjectForm = ref(false)
const showEducationForm = ref(false)
const editingExperienceId = ref(null)
const editingProjectId = ref(null)
const editingEducationId = ref(null)
const languagesInput = ref('')
const isSavingProfile = ref(false)
const profileSaveMessage = ref('')
const saveMessageType = ref('success')
const isVerified = ref(false)

const profile = ref({
  name: '',
  email: '',
  avatarUrl: '',
  phone: '',
  location: '',
  university: '',
  major: '',
  year: '',
  education: '',
  bio: '',
  github: '',
  linkedIn: '',
  portfolio: '',
})

const educationForm = ref({
  diploma: '',
  year: '',
  average: '',
  mention: '',
})

const experienceForm = ref({
  role: '',
  company: '',
  location: '',
  dates: '',
  description: '',
})

const projectForm = ref({
  title: '',
  description: '',
  tags: '',
  projectUrl: '',
})

const skills = ref([])
const experiences = ref([])
const projects = ref([])
const educations = ref([])

const userInitials = computed(() => {
  const words = String(profile.value.name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  return (
    words
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join('') || 'ST'
  )
})

const studentSubtitle = computed(() => {
  const major = profile.value.major || 'Student'
  const year = profile.value.year ? `${profile.value.year} Year` : ''
  return year ? `${major} · ${year}` : major
})

const normalizeMentionToEnglish = (value) => {
  const mention = String(value || '')
    .trim()
    .toLowerCase()
  if (!mention) return ''

  const map = {
    passable: 'Pass',
    'assez bien': 'Fairly Good',
    bien: 'Good',
    'très bien': 'Very Good',
    'tres bien': 'Very Good',
    excellent: 'Excellent',
    pass: 'Pass',
    'fairly good': 'Fairly Good',
    good: 'Good',
    'very good': 'Very Good',
  }

  return map[mention] || value
}

const latestEducation = computed(() => educations.value[0] || null)

const normalizeEducation = (education) => ({
  id: education.id,
  diploma: education.diploma,
  year: education.year,
  average: education.average,
  mention: normalizeMentionToEnglish(education.mention),
})

const educationLine = computed(() => {
  const latest = latestEducation.value
  if (latest) {
    const parts = [latest.diploma]
    if (latest.year) parts.push(String(latest.year))
    if (latest.average !== null && latest.average !== undefined)
      parts.push(`Average: ${latest.average}`)
    if (latest.mention) parts.push(`Mention: ${latest.mention}`)
    return parts.join(' · ')
  }

  if (profile.value.education) return profile.value.education
  const major = profile.value.major || 'Computer Science'
  const university = profile.value.university || 'University not set'
  const year = profile.value.year ? `· ${profile.value.year} Year` : ''
  return `${major} · ${university} ${year}`.trim()
})

const educationLines = computed(() => {
  if (educations.value.length) {
    return educations.value.map((item) => {
      const parts = [item.diploma]
      if (item.year) parts.push(String(item.year))
      if (item.average !== null && item.average !== undefined)
        parts.push(`Average: ${item.average}`)
      if (item.mention) parts.push(`Mention: ${item.mention}`)
      return parts.join(' · ')
    })
  }

  if (profile.value.education) return [profile.value.education]
  return []
})

const languageItems = computed(() =>
  String(languagesInput.value || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean),
)

const normalizeYear = (value) => {
  if (value === null || value === undefined || value === '') return null
  const text = String(value)
  const matched = text.match(/\d+/)
  if (!matched) return null
  const year = Number(matched[0])
  return Number.isFinite(year) ? year : null
}

const activeTabLabel = computed(() => {
  if (activeTab.value === 'experience') return 'Experience'
  if (activeTab.value === 'projects') return 'Projects'
  if (activeTab.value === 'digitalCv') return 'Digital CV'
  return 'Overview'
})

const normalizeExperience = (exp) => ({
  id: exp.id,
  initials: (String(exp.company || '').match(/\b\w/g) || ['N', 'A'])
    .slice(0, 2)
    .join('')
    .toUpperCase(),
  color: '#0f766e',
  role: exp.role,
  company: exp.company,
  location: exp.location || 'Remote',
  dates: exp.dates || 'Present',
  status: String(exp.dates || '')
    .toLowerCase()
    .includes('present')
    ? 'Current'
    : 'Completed',
  description: exp.description || 'No description provided.',
  tags: ['General'],
})

const loadProfile = async () => {
  try {
    const response = await studentAPI.getProfile()
    const payload = response?.data || {}
    const user = payload.user || {}
    const studentProfile = payload.profile || {}
    isVerified.value = Boolean(user.verified)

    profile.value = {
      name: user.name || '',
      email: user.email || '',
      avatarUrl: studentProfile.avatarUrl || '',
      phone: studentProfile.phone || '',
      location: studentProfile.location || '',
      university: studentProfile.university || '',
      major: studentProfile.major || '',
      year: studentProfile.year ? String(studentProfile.year) : '',
      education: studentProfile.education || '',
      bio: studentProfile.bio || '',
      github: studentProfile.github || '',
      linkedIn: studentProfile.linkedIn || '',
      portfolio: studentProfile.portfolio || '',
    }

    languagesInput.value = Array.isArray(studentProfile.languages)
      ? studentProfile.languages.join('\n')
      : ''

    skills.value = Array.isArray(studentProfile.skills) ? studentProfile.skills : []
    experiences.value = Array.isArray(payload.experiences)
      ? payload.experiences.map(normalizeExperience)
      : []
    projects.value = Array.isArray(payload.projects)
      ? payload.projects.map((project) => ({
          id: project.id,
          title: project.title,
          description: project.description || '',
          projectUrl: project.projectUrl || '',
          tags: Array.isArray(project.tags) ? project.tags : [],
        }))
      : []
    educations.value = Array.isArray(payload.educations)
      ? payload.educations.map(normalizeEducation)
      : []
  } catch (error) {
    console.error('Load student profile error:', error)
  }
}

const addSkill = () => {
  const value = newSkill.value.trim()
  if (!value) return
  if (!skills.value.includes(value)) {
    skills.value.push(value)
  }
  newSkill.value = ''
}

const removeSkill = (skill) => {
  skills.value = skills.value.filter((s) => s !== skill)
}

const saveProfile = async () => {
  isSavingProfile.value = true
  profileSaveMessage.value = ''
  try {
    const composedEducation = educationLine.value
    profile.value.education = composedEducation

    const response = await studentAPI.updateProfile({
      name: profile.value.name,
      email: profile.value.email,
      avatarUrl: profile.value.avatarUrl,
      university: profile.value.university,
      major: profile.value.major,
      year: normalizeYear(profile.value.year),
      phone: profile.value.phone,
      location: profile.value.location,
      education: composedEducation,
      languages: languageItems.value,
      bio: profile.value.bio,
      skills: skills.value,
      github: profile.value.github,
      linkedIn: profile.value.linkedIn,
      portfolio: profile.value.portfolio,
    })

    if (!response?.success) {
      throw new Error(response?.message || 'Failed to save profile')
    }

    profileSaveMessage.value = 'Profile saved successfully.'
    saveMessageType.value = 'success'
    return true
  } catch (error) {
    console.error('Save profile error:', error)
    profileSaveMessage.value =
      error?.response?.data?.message || error?.message || 'Failed to save profile. Try again.'
    saveMessageType.value = 'error'
    return false
  } finally {
    isSavingProfile.value = false
  }
}

const toggleProfileEdit = async () => {
  if (!isEditingProfile.value) {
    profileSaveMessage.value = ''
    isEditingProfile.value = true
    return
  }

  const hasPendingEducation =
    showEducationForm.value && String(educationForm.value.diploma || '').trim().length > 0

  if (hasPendingEducation) {
    const educationSaved = await addEducation()
    if (!educationSaved) return
  }

  const saved = await saveProfile()
  if (!saved) return

  isEditingProfile.value = false
  showExperienceForm.value = false
  showProjectForm.value = false
  showEducationForm.value = false
  editingExperienceId.value = null
  editingProjectId.value = null
  editingEducationId.value = null
  await loadProfile()
}

const handleAvatarFileChange = (event) => {
  const file = event.target?.files?.[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = () => {
    profile.value.avatarUrl = String(reader.result || '')
  }
  reader.readAsDataURL(file)
}

const startEditExperience = (exp) => {
  editingExperienceId.value = exp.id
  experienceForm.value = {
    role: exp.role || '',
    company: exp.company || '',
    location: exp.location || '',
    dates: exp.dates || '',
    description: exp.description || '',
  }
  showExperienceForm.value = true
}

const addExperience = async () => {
  const form = experienceForm.value
  if (!form.role.trim() || !form.company.trim()) return

  try {
    const payload = {
      role: form.role.trim(),
      company: form.company.trim(),
      location: form.location.trim(),
      dates: form.dates.trim(),
      description: form.description.trim(),
    }

    if (editingExperienceId.value) {
      const response = await studentAPI.updateExperience(editingExperienceId.value, payload)
      const updated = response?.data?.experience
      if (updated) {
        experiences.value = experiences.value.map((exp) =>
          exp.id === updated.id ? normalizeExperience(updated) : exp,
        )
      }
    } else {
      const response = await studentAPI.createExperience(payload)
      const created = response?.data?.experience
      if (created) {
        experiences.value.unshift(normalizeExperience(created))
      }
    }
  } catch (error) {
    console.error('Create experience error:', error)
    return
  }

  experienceForm.value = { role: '', company: '', location: '', dates: '', description: '' }
  showExperienceForm.value = false
  editingExperienceId.value = null
}

const deleteExperience = async (id) => {
  try {
    await studentAPI.deleteExperience(id)
    experiences.value = experiences.value.filter((exp) => exp.id !== id)
  } catch (error) {
    console.error('Delete experience error:', error)
  }
}

const startEditProject = (project) => {
  editingProjectId.value = project.id
  projectForm.value = {
    title: project.title || '',
    description: project.description || '',
    tags: Array.isArray(project.tags) ? project.tags.join(', ') : '',
    projectUrl: project.projectUrl || '',
  }
  showProjectForm.value = true
}

const addProject = async () => {
  const form = projectForm.value
  if (!form.title.trim() || !form.description.trim()) return

  try {
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      projectUrl: form.projectUrl.trim(),
      tags: form.tags,
    }

    if (editingProjectId.value) {
      const response = await studentAPI.updateProject(editingProjectId.value, payload)
      const updated = response?.data?.project
      if (updated) {
        projects.value = projects.value.map((project) =>
          project.id === updated.id
            ? {
                id: updated.id,
                title: updated.title,
                description: updated.description || '',
                projectUrl: updated.projectUrl || '',
                tags: Array.isArray(updated.tags) ? updated.tags : [],
              }
            : project,
        )
      }
    } else {
      const response = await studentAPI.createProject(payload)
      const created = response?.data?.project
      if (created) {
        projects.value.unshift({
          id: created.id,
          title: created.title,
          description: created.description || '',
          projectUrl: created.projectUrl || '',
          tags: Array.isArray(created.tags) ? created.tags : [],
        })
      }
    }
  } catch (error) {
    console.error('Create project error:', error)
    return
  }

  projectForm.value = { title: '', description: '', tags: '', projectUrl: '' }
  showProjectForm.value = false
  editingProjectId.value = null
}

const deleteProject = async (id) => {
  try {
    await studentAPI.deleteProject(id)
    projects.value = projects.value.filter((project) => project.id !== id)
  } catch (error) {
    console.error('Delete project error:', error)
  }
}

const startEditEducation = (education) => {
  editingEducationId.value = education.id
  educationForm.value = {
    diploma: education.diploma || '',
    year: education.year ? String(education.year) : '',
    average: education.average ?? '',
    mention: education.mention || '',
  }
  showEducationForm.value = true
}

const cancelEducationEdit = () => {
  showEducationForm.value = false
  editingEducationId.value = null
  educationForm.value = {
    diploma: '',
    year: '',
    average: '',
    mention: '',
  }
}

const addEducation = async () => {
  const form = educationForm.value
  if (!String(form.diploma || '').trim()) return false

  const payload = {
    diploma: String(form.diploma || '').trim(),
    year: form.year,
    average: form.average,
    mention: normalizeMentionToEnglish(form.mention),
  }

  try {
    if (editingEducationId.value) {
      const response = await studentAPI.updateEducation(editingEducationId.value, payload)
      const updated = response?.data?.education
      if (updated) {
        educations.value = educations.value.map((item) =>
          item.id === updated.id ? normalizeEducation(updated) : item,
        )
      }
    } else {
      const response = await studentAPI.createEducation(payload)
      const created = response?.data?.education
      if (created) {
        educations.value.unshift(normalizeEducation(created))
      }
    }
  } catch (error) {
    console.error('Save education error:', error)
    profileSaveMessage.value =
      error?.response?.data?.message || error?.message || 'Failed to save education. Try again.'
    saveMessageType.value = 'error'
    return false
  }

  cancelEducationEdit()
  return true
}

const deleteEducation = async (id) => {
  try {
    await studentAPI.deleteEducation(id)
    educations.value = educations.value.filter((item) => item.id !== id)
  } catch (error) {
    console.error('Delete education error:', error)
  }
}

const downloadDigitalCvPdf = () => {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const pageHeight = 297
  const marginX = 16
  const contentWidth = 178
  let y = 16

  // Header accent bar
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

  // Header
  writeText({
    text: profile.value.name || 'Student Name',
    size: 19,
    bold: true,
    color: [255, 255, 255],
    extraGap: 1,
  })
  writeText({
    text: studentSubtitle.value || 'Student',
    size: 11,
    color: [226, 232, 240],
    extraGap: 1,
  })

  const contactLine = [
    profile.value.email,
    profile.value.phone,
    profile.value.location,
    profile.value.linkedIn,
    profile.value.github,
    profile.value.portfolio,
  ]
    .filter(Boolean)
    .join('  •  ')

  if (contactLine) {
    writeText({ text: contactLine, size: 9.2, color: [241, 245, 249], extraGap: 1 })
  }

  y = 58

  // About
  sectionTitle('Professional Summary')
  writeText({ text: profile.value.bio || 'No summary provided yet.', size: 10, extraGap: 0.5 })

  // Education
  sectionTitle('Education')
  if (educationLines.value.length) {
    educationLines.value.forEach((line, index) => {
      writeText({ text: line, size: 10, bold: index === 0, extraGap: 0.2 })
    })
  } else {
    writeText({
      text: 'No education entries added yet.',
      size: 10,
      color: [100, 116, 139],
      extraGap: 0.5,
    })
  }

  // Skills + Languages
  sectionTitle('Skills & Languages')
  const skillsLine = skills.value.length ? skills.value.join(', ') : 'No skills added yet.'
  const languagesLine = languageItems.value.length
    ? languageItems.value.join(', ')
    : 'No languages added yet.'
  writeText({ text: `Skills: ${skillsLine}`, size: 10 })
  writeText({ text: `Languages: ${languagesLine}`, size: 10, extraGap: 0.5 })

  // Experience
  sectionTitle('Experience')
  if (experiences.value.length) {
    experiences.value.forEach((exp) => {
      writeText({ text: `${exp.role} — ${exp.company}`, size: 10.5, bold: true })
      writeText({
        text: `${exp.location || 'Remote'} | ${exp.dates || 'N/A'}`,
        size: 9.5,
        color: [71, 85, 105],
      })
      writeText({
        text: `• ${exp.description || 'No description provided.'}`,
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

  // Projects
  sectionTitle('Projects')
  if (projects.value.length) {
    projects.value.forEach((project) => {
      writeText({ text: project.title, size: 10.5, bold: true })
      writeText({ text: `• ${project.description || 'No description provided.'}`, size: 9.8 })
      if (project.projectUrl) {
        writeText({ text: `Link: ${project.projectUrl}`, size: 9.5, color: [37, 99, 235] })
      }
      if (Array.isArray(project.tags) && project.tags.length) {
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

  // Footer
  const today = new Date().toISOString().slice(0, 10)
  doc.setFont('helvetica', 'italic')
  doc.setFontSize(8.5)
  doc.setTextColor(148, 163, 184)
  doc.text(`Generated by Stag.io on ${today}`, marginX, 290)

  const safeName = String(profile.value.name || 'student')
    .replace(/\s+/g, '_')
    .toLowerCase()
  doc.save(`${safeName}_cv.pdf`)
}

const toggleDarkMode = () => {
  isDarkMode.value = !isDarkMode.value
}

const handleLogout = () => {
  tokenService.clearAuth()
  router.push('/')
}

onMounted(() => {
  loadProfile()
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.profile-page {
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

.profile-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 1.5rem 2rem 2rem;
}

.profile-hero-card {
  background: white;
  border: 1px solid #e6e9ec;
  border-radius: 16px;
  overflow: hidden;
  margin-bottom: 1rem;
}

.profile-banner {
  height: 210px;
  position: relative;
  background:
    radial-gradient(circle at 20% 40%, rgba(200, 168, 130, 0.85) 0, rgba(200, 168, 130, 0) 32%),
    radial-gradient(circle at 72% 28%, rgba(46, 204, 143, 0.8) 0, rgba(46, 204, 143, 0) 36%),
    radial-gradient(circle at 54% 76%, rgba(26, 92, 74, 0.9) 0, rgba(26, 92, 74, 0) 42%),
    linear-gradient(130deg, #1a5c4a 0%, #2ecc8f 48%, #c8a882 100%);
}

.photo-frame {
  position: absolute;
  left: 1.4rem;
  bottom: -34px;
  width: 116px;
  height: 116px;
  border-radius: 16px;
  border: 4px solid white;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.2);
}

.profile-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 12px;
}

.avatar-upload-btn {
  position: absolute;
  left: 1.4rem;
  bottom: -76px;
  background: #ffffff;
  border: 1px solid #d1d5db;
  color: #334155;
  border-radius: 8px;
  padding: 0.3rem 0.55rem;
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
}

.hidden-file {
  display: none;
}

.photo-placeholder {
  font-size: 2.3rem;
}

.profile-meta-row {
  padding: 2.9rem 1.4rem 1.2rem 9.3rem;
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-start;
}

.student-name {
  font-size: 1.7rem;
  font-weight: 700;
  color: #0f172a;
}

.student-name-row {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  flex-wrap: wrap;
}

.verified-badge {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  background: #dcfce7;
  color: #166534;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.2rem 0.5rem;
  line-height: 1;
}

.student-subtitle {
  margin-top: 0.25rem;
  color: #64748b;
}

.edit-btn {
  border: 1px solid #d1d5db;
  background: white;
  color: #334155;
  border-radius: 10px;
  padding: 0.6rem 0.9rem;
  font-weight: 600;
  cursor: pointer;
}

.edit-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.profile-edit-actions {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.35rem;
}

.save-message {
  margin: 0;
  font-size: 0.78rem;
  font-weight: 600;
  color: #16a34a;
}

.save-message.error {
  color: #dc2626;
}

.main-layout {
  display: grid;
  grid-template-columns: 28% 72%;
  gap: 1rem;
}

.left-sidebar,
.right-content {
  background: white;
  border: 1px solid #e6e9ec;
  border-radius: 14px;
}

.left-sidebar {
  padding: 1rem;
  height: fit-content;
}

.sidebar-section {
  border-bottom: 1px solid #eef2f7;
  padding-bottom: 1rem;
  margin-bottom: 1rem;
}

.sidebar-section.no-border {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.section-label {
  color: #94a3b8;
  letter-spacing: 0.06em;
  font-size: 0.75rem;
  font-weight: 700;
  margin-bottom: 0.8rem;
}

.contact-list,
.links-list,
.language-list {
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}

.contact-row {
  display: flex;
  gap: 0.55rem;
  align-items: flex-start;
}

.contact-icon {
  line-height: 1.35;
}

.meta-label {
  font-size: 0.8rem;
  color: #94a3b8;
}

.meta-value {
  font-size: 0.9rem;
  color: #334155;
}

.link-row {
  text-decoration: none;
  color: #334155;
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.external {
  margin-left: auto;
  color: #94a3b8;
}

.platform-box {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
}

.platform-box.github {
  background: #0f172a;
}

.platform-box.linkedin {
  background: #2563eb;
}

.platform-box.portfolio {
  background: #1a9e5c;
}

.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.6rem;
}

.mini-stat {
  border-radius: 10px;
  padding: 0.65rem;
}

.mini-stat.green {
  background: rgba(26, 158, 92, 0.13);
}

.mini-stat.orange {
  background: rgba(249, 115, 22, 0.15);
}

.mini-stat.pink {
  background: rgba(244, 114, 182, 0.15);
}

.mini-number {
  font-weight: 700;
  font-size: 1.1rem;
}

.mini-stat.green .mini-number {
  color: #1a9e5c;
}

.mini-stat.orange .mini-number {
  color: #c2410c;
}

.mini-stat.pink .mini-number {
  color: #be185d;
}

.mini-label {
  font-size: 0.75rem;
  color: #64748b;
}

.language-list {
  list-style: none;
  color: #334155;
  font-size: 0.9rem;
}

.right-content {
  padding: 1rem;
}

.tabs-row {
  display: flex;
  gap: 1rem;
  border-bottom: 1px solid #e6e9ec;
  margin-bottom: 1rem;
}

.tab-btn {
  border: none;
  background: transparent;
  color: #64748b;
  padding: 0.25rem 0 0.65rem;
  font-weight: 600;
  cursor: pointer;
  border-bottom: 2px solid transparent;
}

.tab-btn.active {
  color: #1a9e5c;
  border-bottom-color: #1a9e5c;
}

.availability-banner {
  background: rgba(26, 158, 92, 0.16);
  border: 1px solid rgba(26, 158, 92, 0.2);
  border-radius: 12px;
  padding: 0.85rem 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.availability-left {
  display: flex;
  align-items: center;
  gap: 0.7rem;
}

.briefcase-box {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  background: rgba(26, 158, 92, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
}

.availability-title {
  font-weight: 700;
  color: #14532d;
}

.availability-subtitle {
  color: #64748b;
  font-size: 0.85rem;
}

.availability-toggle {
  width: 52px;
  height: 30px;
  border: none;
  border-radius: 999px;
  background: #d1d5db;
  padding: 3px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.availability-toggle.on {
  background: #1a9e5c;
}

.toggle-thumb {
  display: block;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: white;
  transition: transform 0.2s ease;
}

.availability-toggle.on .toggle-thumb {
  transform: translateX(22px);
}

.content-card {
  margin-bottom: 1rem;
  border: 1px solid #e6e9ec;
  border-radius: 12px;
  padding: 1rem;
}

.about-text,
.edu-text {
  color: #334155;
  line-height: 1.6;
}

.skills-wrap {
  display: flex;
  gap: 0.55rem;
  flex-wrap: wrap;
  margin-bottom: 0.8rem;
}

.skill-pill {
  border: 1px solid #1a9e5c;
  background: white;
  color: #1a9e5c;
  border-radius: 999px;
  padding: 0.3rem 0.65rem;
  font-size: 0.84rem;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  cursor: pointer;
}

.remove-mark {
  opacity: 0;
  color: #dc2626;
  font-weight: 700;
  transition: opacity 0.15s ease;
}

.skill-pill:hover .remove-mark {
  opacity: 1;
}

.skill-input-row {
  display: flex;
  gap: 0.6rem;
}

.skill-input {
  flex: 1;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  padding: 0.65rem 0.8rem;
}

.skill-input:focus {
  outline: none;
  border-color: #1a9e5c;
}

.add-skill-btn {
  border: 1px solid #1a9e5c;
  background: #1a9e5c;
  color: white;
  border-radius: 10px;
  padding: 0.65rem 0.95rem;
  font-weight: 600;
  cursor: pointer;
}

.input-hint {
  margin-top: 0.4rem;
  font-size: 0.8rem;
  color: #94a3b8;
}

.education-card {
  display: flex;
  align-items: flex-start;
  gap: 0.8rem;
}

.edu-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: rgba(26, 158, 92, 0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.edu-title {
  font-size: 1rem;
  color: #0f172a;
  margin-bottom: 0.3rem;
}

.placeholder-panel {
  border: 1px dashed #d1d5db;
  border-radius: 12px;
  padding: 2rem 1rem;
  color: #64748b;
}

.experience-list {
  border: 1px solid #e6e9ec;
  border-radius: 12px;
  background: white;
  margin-bottom: 0.9rem;
}

.experience-card {
  padding: 0.95rem;
}

.exp-top-row {
  display: flex;
  justify-content: space-between;
  gap: 0.7rem;
}

.exp-left {
  display: flex;
  gap: 0.75rem;
}

.exp-avatar {
  width: 46px;
  height: 46px;
  border-radius: 10px;
  color: white;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.exp-role {
  font-size: 1rem;
  color: #0f172a;
}

.exp-company,
.exp-meta,
.exp-description {
  color: #64748b;
}

.exp-company,
.exp-meta {
  font-size: 0.9rem;
  margin-top: 0.15rem;
}

.exp-actions-right {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.exp-badge {
  border: 1px solid #d1d5db;
  border-radius: 999px;
  padding: 0.25rem 0.6rem;
  font-size: 0.75rem;
  font-weight: 600;
}

.exp-badge.completed {
  color: #64748b;
  border-color: #cbd5e1;
}

.exp-badge.current {
  color: #1a9e5c;
  border-color: rgba(26, 158, 92, 0.45);
}

.tiny-icon-btn {
  border: none;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
  font-size: 0.95rem;
}

.exp-description {
  margin-top: 0.7rem;
  line-height: 1.55;
}

.exp-tags {
  margin-top: 0.65rem;
  display: flex;
  gap: 0.45rem;
  flex-wrap: wrap;
}

.exp-tag {
  border: 1px solid #d1d5db;
  border-radius: 999px;
  padding: 0.24rem 0.62rem;
  color: #64748b;
  font-size: 0.8rem;
}

.exp-divider {
  margin-top: 0.85rem;
  border-top: 1px solid #eef2f7;
}

.projects-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.9rem;
  margin-bottom: 0.9rem;
}

.project-card {
  border: 1px solid #e6e9ec;
  border-radius: 12px;
  background: white;
  overflow: hidden;
}

.project-image {
  position: relative;
  height: 130px;
  background: #f0f0f0;
}

.project-overlay-actions {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  display: flex;
  gap: 0.3rem;
  opacity: 0;
  transition: opacity 0.15s ease;
}

.project-card:hover .project-overlay-actions,
.project-overlay-actions.always-visible {
  opacity: 1;
}

.project-body {
  padding: 0.85rem;
}

.project-title-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.project-title {
  font-size: 1rem;
  color: #0f172a;
}

.project-description {
  margin-top: 0.45rem;
  color: #64748b;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
}

.project-tags {
  margin-top: 0.6rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.project-tag {
  border: 1px solid #1a9e5c;
  color: #1a9e5c;
  border-radius: 999px;
  font-size: 0.8rem;
  padding: 0.22rem 0.6rem;
}

.add-dashed-btn {
  width: 100%;
  border: 1px dashed #cbd5e1;
  border-radius: 12px;
  background: white;
  color: #64748b;
  padding: 0.78rem;
  cursor: pointer;
}

.add-form-card {
  margin-top: 0.7rem;
  border: 1px solid #e6e9ec;
  border-radius: 12px;
  padding: 0.9rem;
  background: white;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.6rem;
}

.form-grid.single-col {
  grid-template-columns: 1fr;
}

.form-input {
  border: 1px solid #d1d5db;
  border-radius: 10px;
  padding: 0.62rem 0.8rem;
  background: white;
}

.form-input:focus {
  outline: none;
  border-color: #1a9e5c;
}

.form-textarea {
  min-height: 90px;
  resize: vertical;
  margin-top: 0.6rem;
}

.form-actions {
  margin-top: 0.65rem;
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

@media (max-width: 980px) {
  .main-layout {
    grid-template-columns: 1fr;
  }

  .projects-grid,
  .form-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .profile-content {
    padding: 1rem;
  }

  .profile-meta-row {
    padding: 2.9rem 1rem 1rem;
    flex-direction: column;
  }

  .photo-frame {
    left: 1rem;
  }

  .nav-links {
    display: none;
  }
}

.dark-mode {
  background: #0f172a;
}

.dark-mode .student-navbar,
.dark-mode .profile-hero-card,
.dark-mode .left-sidebar,
.dark-mode .right-content,
.dark-mode .content-card,
.dark-mode .experience-list,
.dark-mode .project-card,
.dark-mode .add-dashed-btn,
.dark-mode .add-form-card,
.dark-mode .form-input {
  background: #1e293b;
  border-color: #334155;
}

.dark-mode .logo-text,
.dark-mode .student-name,
.dark-mode .edu-title {
  color: #f1f5f9;
}

.dark-mode .verified-badge {
  background: #14532d;
  color: #dcfce7;
}

.dark-mode .nav-link,
.dark-mode .student-subtitle,
.dark-mode .meta-value,
.dark-mode .about-text,
.dark-mode .edu-text,
.dark-mode .language-list,
.dark-mode .placeholder-panel,
.dark-mode .exp-company,
.dark-mode .exp-meta,
.dark-mode .exp-description,
.dark-mode .project-description,
.dark-mode .add-dashed-btn {
  color: #cbd5e1;
}

.dark-mode .exp-role,
.dark-mode .project-title {
  color: #f1f5f9;
}

.dark-mode .tabs-row,
.dark-mode .sidebar-section {
  border-color: #334155;
}

.dark-mode .edit-btn,
.dark-mode .skill-input,
.dark-mode .placeholder-panel {
  background: #334155;
  border-color: #475569;
  color: #cbd5e1;
}

.dark-mode .exp-tag {
  border-color: #475569;
  color: #cbd5e1;
}

.dark-mode .exp-divider,
.dark-mode .tabs-row,
.dark-mode .sidebar-section {
  border-color: #334155;
}

.dark-mode .link-row,
.dark-mode .external {
  color: #cbd5e1;
}

.dark-mode .icon-btn:hover {
  background: #334155;
}

.dark-mode .skill-pill {
  background: #1e293b;
}

.dark-mode .logout-btn {
  background: rgba(239, 68, 68, 0.2);
  color: #fecaca;
}
</style>
