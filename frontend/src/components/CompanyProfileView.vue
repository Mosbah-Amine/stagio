<template>
  <div class="company-profile-page">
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
          <button
            type="button"
            class="nav-link"
            @click="router.push('/company-dashboard/candidates')"
          >
            Candidates
          </button>
          <button type="button" class="nav-link active">Profile</button>
        </nav>
      </div>

      <div class="nav-right">
        <button type="button" class="post-offer-btn" @click="isCreateModalOpen = true">
          + Post Offer
        </button>
        <button type="button" class="icon-btn" aria-label="Toggle theme">🌙</button>
        <NotificationCenter />
        <button type="button" class="logout-btn" @click="handleLogout">Logout</button>
        <div class="user-avatar" aria-label="Company account">{{ companyInitials }}</div>
      </div>
    </header>

    <main class="page-main">
      <section class="page-header">
        <div>
          <h1>Company Profile</h1>
          <p>Manage how your company appears to students</p>
        </div>
      </section>

      <section class="banner-wrap">
        <div class="profile-hero-card">
          <div class="profile-banner">
            <div class="photo-frame">
              <img
                v-if="companyProfile.logoUrl"
                :src="companyProfile.logoUrl"
                alt="Company logo"
                class="company-avatar logo-img"
              />
              <div v-else class="company-avatar">{{ companyInitials }}</div>
              <button
                v-if="isEditing"
                type="button"
                class="camera-badge"
                aria-label="Change company logo"
                @click="openLogoPicker"
              >
                📷
              </button>
            </div>
            <input
              ref="logoFileInput"
              type="file"
              accept="image/*"
              class="hidden-file"
              @change="handleLogoFileChange"
            />
          </div>

          <div class="profile-meta-row">
            <div class="identity-block">
              <div class="company-name-row">
                <h2>{{ companyProfile.companyName || 'Company Name' }}</h2>
                <span v-if="isVerified" class="verified-badge" title="Verified company">
                  ✓ Verified
                </span>
              </div>
              <p>{{ companyProfile.tagline || 'Add your company tagline.' }}</p>
            </div>
            <div class="company-copy">
              <button type="button" class="edit-btn" :disabled="isSaving" @click="toggleEditMode">
                {{ isEditing ? '💾 Save Profile' : '✏ Edit Profile' }}
              </button>
              <p
                v-if="saveMessage"
                class="save-message"
                :class="{ error: saveMessageType === 'error' }"
              >
                {{ saveMessage }}
              </p>
            </div>
          </div>
        </div>

        <div class="banner-links">
          <a
            :href="companyProfile.website || '#'"
            class="outline-btn"
            target="_blank"
            rel="noopener noreferrer"
            >🌐 Website</a
          >
          <a
            :href="companyProfile.linkedIn || '#'"
            class="outline-btn"
            target="_blank"
            rel="noopener noreferrer"
            >in LinkedIn</a
          >
        </div>
      </section>

      <section class="stats-row">
        <article class="stat-card" :style="{ background: '#ecfdf3' }">
          <span class="stat-icon">👤</span>
          <p class="stat-value">{{ companyProfile.totalInterns || 0 }}</p>
          <p class="stat-label">Total Interns</p>
        </article>
        <article class="stat-card" :style="{ background: '#ecfdf3' }">
          <span class="stat-icon">👥</span>
          <p class="stat-value">{{ companyProfile.currentInterns || 0 }}</p>
          <p class="stat-label">Current Interns</p>
        </article>
        <article class="stat-card" :style="{ background: '#ecfdf3' }">
          <span class="stat-icon">💼</span>
          <p class="stat-value">{{ companyProfile.hireRate || '0%' }}</p>
          <p class="stat-label">Hire Rate</p>
        </article>
      </section>

      <section class="overview-grid">
        <div class="left-column">
          <article class="card about-card">
            <h3>About Us</h3>
            <p>{{ companyProfile.description || 'Add your company description.' }}</p>
            <textarea
              v-if="isEditing"
              v-model="companyProfile.description"
              class="edit-input textarea"
              placeholder="Write about your company"
            ></textarea>
          </article>

          <article class="card info-card">
            <h3>Our Mission</h3>
            <p>{{ companyProfile.mission || 'Add your mission statement.' }}</p>
            <textarea
              v-if="isEditing"
              v-model="companyProfile.mission"
              class="edit-input textarea"
              placeholder="Mission statement"
            ></textarea>
          </article>

          <article class="card info-card">
            <h3>Tech Stack We Use</h3>
            <div class="tags-row stack">
              <span v-for="item in companyProfile.techStack" :key="item" class="tag tag-green">{{
                item
              }}</span>
            </div>
            <input
              v-if="isEditing"
              v-model="companyProfile.techStackInput"
              class="edit-input inline-input"
              placeholder="Comma separated (React, Node.js, ... )"
            />
          </article>
        </div>

        <div class="right-column">
          <article class="card">
            <h3>Company Info</h3>
            <ul class="info-list">
              <li>🌐 {{ companyProfile.website || '-' }}</li>
              <li>✉ {{ companyProfile.email || '-' }}</li>
              <li>📞 {{ companyProfile.phone || '-' }}</li>
              <li>📍 {{ companyProfile.address || '-' }}</li>
              <li>🏢 {{ companyProfile.industry || '-' }}</li>
              <li>👥 {{ companyProfile.size || '-' }}</li>
              <li>📅 Founded {{ companyProfile.foundedYear || '-' }}</li>
            </ul>
            <div v-if="isEditing" class="edit-grid compact-grid">
              <input
                v-model="companyProfile.companyName"
                class="edit-input"
                placeholder="Company Name"
              />
              <input
                v-model="companyProfile.email"
                class="edit-input"
                placeholder="Company Email"
              />
              <input v-model="companyProfile.tagline" class="edit-input" placeholder="Tagline" />
              <input v-model="companyProfile.website" class="edit-input" placeholder="Website" />
              <input v-model="companyProfile.phone" class="edit-input" placeholder="Phone" />
              <input v-model="companyProfile.address" class="edit-input" placeholder="Address" />
              <input v-model="companyProfile.industry" class="edit-input" placeholder="Industry" />
              <input v-model="companyProfile.size" class="edit-input" placeholder="Company Size" />
              <input
                v-model="companyProfile.foundedYear"
                type="number"
                class="edit-input"
                placeholder="Founded Year"
              />
            </div>
          </article>

          <article class="card">
            <h3>Social Links</h3>
            <ul class="info-list">
              <li>in {{ companyProfile.linkedIn || '-' }}</li>
              <li>🐦 {{ companyProfile.twitter || '-' }}</li>
              <li>🐙 {{ companyProfile.github || '-' }}</li>
            </ul>
            <div v-if="isEditing" class="edit-grid compact-grid">
              <input v-model="companyProfile.linkedIn" class="edit-input" placeholder="LinkedIn" />
              <input v-model="companyProfile.twitter" class="edit-input" placeholder="Twitter" />
              <input v-model="companyProfile.github" class="edit-input" placeholder="GitHub" />
            </div>
          </article>

          <article class="card">
            <h3>Company Values</h3>
            <div class="tags-row">
              <span v-for="item in companyProfile.values" :key="item" class="tag tag-gray">{{
                item
              }}</span>
            </div>
            <input
              v-if="isEditing"
              v-model="companyProfile.valuesInput"
              class="edit-input inline-input"
              placeholder="Comma separated (Innovation, Mentorship, ... )"
            />
          </article>
        </div>
      </section>

      <CreateOfferModal v-model="isCreateModalOpen" @offer-created="handleOfferCreated" />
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

const handleOfferCreated = () => {
  saveMessageType.value = 'success'
  saveMessage.value = 'Offer published successfully.'
  setTimeout(() => {
    saveMessage.value = ''
  }, 3000)
}

const isCreateModalOpen = ref(false)
const isEditing = ref(false)
const isSaving = ref(false)
const saveMessage = ref('')
const saveMessageType = ref('success')
const isVerified = ref(false)
const logoFileInput = ref(null)

const companyProfile = ref({
  companyName: '',
  email: '',
  logoUrl: '',
  tagline: '',
  description: '',
  mission: '',
  website: '',
  linkedIn: '',
  twitter: '',
  github: '',
  phone: '',
  address: '',
  industry: '',
  size: '',
  foundedYear: '',
  techStack: [],
  values: [],
  techStackInput: '',
  valuesInput: '',
  totalInterns: '',
  currentInterns: '',
  hireRate: '',
})

const companyInitials = computed(() => {
  const words = String(companyProfile.value.companyName || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  return (
    words
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join('') || 'CO'
  )
})

const normalizeList = (input) =>
  String(input || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)

const openLogoPicker = () => {
  logoFileInput.value?.click()
}

const handleLogoFileChange = (event) => {
  const file = event.target.files?.[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = () => {
    companyProfile.value.logoUrl = String(reader.result || '')
  }
  reader.readAsDataURL(file)
  event.target.value = ''
}

const loadCompanyProfile = async () => {
  try {
    const response = await companyAPI.getProfile()
    const payload = response?.data || {}
    const user = payload.user || {}
    const profile = payload.profile || {}

    isVerified.value = Boolean(user.verified)

    companyProfile.value = {
      companyName: profile.companyName || user.name || '',
      email: user.email || '',
      logoUrl: profile.logoUrl || '',
      tagline: profile.tagline || '',
      description: profile.description || '',
      mission: profile.mission || '',
      website: profile.website || '',
      linkedIn: profile.linkedIn || '',
      twitter: profile.twitter || '',
      github: profile.github || '',
      phone: profile.phone || '',
      address: profile.address || '',
      industry: profile.industry || '',
      size: profile.size || '',
      foundedYear: profile.foundedYear ? String(profile.foundedYear) : '',
      techStack: Array.isArray(profile.techStack) ? profile.techStack : [],
      values: Array.isArray(profile.values) ? profile.values : [],
      techStackInput: Array.isArray(profile.techStack) ? profile.techStack.join(', ') : '',
      valuesInput: Array.isArray(profile.values) ? profile.values.join(', ') : '',
      totalInterns: profile.totalInterns ?? '',
      currentInterns: profile.currentInterns ?? '',
      hireRate: profile.hireRate || '',
    }
  } catch (error) {
    console.error('Load company profile error:', error)
  }
}

const saveCompanyProfile = async () => {
  isSaving.value = true
  saveMessage.value = ''
  try {
    const response = await companyAPI.updateProfile({
      name: companyProfile.value.companyName,
      email: companyProfile.value.email,
      companyName: companyProfile.value.companyName,
      logoUrl: companyProfile.value.logoUrl,
      tagline: companyProfile.value.tagline,
      description: companyProfile.value.description,
      mission: companyProfile.value.mission,
      website: companyProfile.value.website,
      linkedIn: companyProfile.value.linkedIn,
      twitter: companyProfile.value.twitter,
      github: companyProfile.value.github,
      phone: companyProfile.value.phone,
      address: companyProfile.value.address,
      industry: companyProfile.value.industry,
      size: companyProfile.value.size,
      foundedYear: companyProfile.value.foundedYear,
      techStack: normalizeList(companyProfile.value.techStackInput),
      values: normalizeList(companyProfile.value.valuesInput),
    })

    if (!response?.success) throw new Error(response?.message || 'Failed to save company profile')

    companyProfile.value.techStack = normalizeList(companyProfile.value.techStackInput)
    companyProfile.value.values = normalizeList(companyProfile.value.valuesInput)

    saveMessage.value = 'Company profile saved successfully.'
    saveMessageType.value = 'success'
    return true
  } catch (error) {
    console.error('Save company profile error:', error)
    saveMessage.value =
      error?.message || error?.response?.data?.message || 'Failed to save profile.'
    saveMessageType.value = 'error'
    return false
  } finally {
    isSaving.value = false
  }
}

const toggleEditMode = async () => {
  if (!isEditing.value) {
    isEditing.value = true
    saveMessage.value = ''
    return
  }

  const saved = await saveCompanyProfile()
  if (!saved) return
  isEditing.value = false
  await loadCompanyProfile()
}

onMounted(() => {
  loadCompanyProfile()
})
</script>

<style scoped>
.company-profile-page {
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
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.header-actions {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.45rem;
}

.edit-btn {
  border: none;
  border-radius: 10px;
  padding: 0.62rem 0.95rem;
  background: #1a9e5c;
  color: #ffffff;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}

.edit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.save-message {
  margin: 0;
  font-size: 0.8rem;
  color: #166534;
  font-weight: 600;
}

.save-message.error {
  color: #b91c1c;
}

.banner-wrap {
  margin-top: 0.9rem;
}

.profile-hero-card {
  background: #ffffff;
  border: 1px solid #e6e9ec;
  border-radius: 16px;
  overflow: hidden;
}

.profile-banner {
  height: 210px;
  position: relative;
  background:
    radial-gradient(circle at 20% 40%, rgba(200, 168, 130, 0.85) 0, rgba(200, 168, 130, 0) 32%),
    radial-gradient(circle at 72% 28%, rgba(46, 204, 143, 0.8) 0, rgba(46, 204, 143, 0) 36%),
    radial-gradient(circle at 54% 76%, rgba(26, 92, 74, 0.9) 0, rgba(26, 92, 74, 0) 42%),
    linear-gradient(130deg, #1a5c4a 0%, #2ecc8f 48%, #c8a882 100%);
  overflow: visible;
}

.photo-frame {
  position: absolute;
  left: 1.4rem;
  bottom: -34px;
  z-index: 2;
  width: 116px;
  height: 116px;
  border-radius: 16px;
  border: 4px solid #ffffff;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.2);
}

.company-avatar {
  width: 100%;
  height: 100%;
  border-radius: 12px;
  background: #0b5b3c;
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  font-weight: 800;
}

.logo-img {
  object-fit: cover;
}

.camera-badge {
  position: absolute;
  right: -7px;
  bottom: -7px;
  width: 30px;
  height: 30px;
  border-radius: 999px;
  background: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #d1d5db;
  font-size: 0.84rem;
  padding: 0;
  cursor: pointer;
}

.hidden-file {
  display: none;
}

.profile-meta-row {
  padding: 2.9rem 1.4rem 1.2rem 9.3rem;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.identity-block h2 {
  margin: 0;
  font-size: clamp(1.25rem, 2.5vw, 1.8rem);
  color: #0f172a;
}

.company-name-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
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
  padding: 0.18rem 0.48rem;
  line-height: 1;
}

.identity-block p {
  margin: 0.35rem 0 0;
  color: #64748b;
}

.company-copy {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.35rem;
}

.banner-links {
  margin-top: 0.85rem;
  display: flex;
  justify-content: flex-end;
  gap: 0.55rem;
}

.outline-btn {
  border: 1px solid #cfd8df;
  background: #ffffff;
  color: #334155;
  border-radius: 10px;
  padding: 0.48rem 0.78rem;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
}

.stats-row {
  margin-top: 0.9rem;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 0.6rem;
}

.stat-card {
  border-radius: 12px;
  border: 1px solid #e6e9ec;
  padding: 0.8rem;
  text-align: center;
}

.stat-icon {
  font-size: 1rem;
}

.stat-value {
  margin: 0.25rem 0 0;
  font-size: 1.35rem;
  font-weight: 800;
}

.stat-label {
  margin: 0.2rem 0 0;
  font-size: 0.82rem;
  color: #64748b;
}

.tabs-bar {
  margin-top: 0.9rem;
  background: #ffffff;
  border: 1px solid #e6e9ec;
  border-radius: 14px;
  padding: 0.6rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.tab-btn {
  border: none;
  background: #f3f4f6;
  color: #5f6f7a;
  border-radius: 999px;
  padding: 0.45rem 0.8rem;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.34rem;
}

.tab-btn.active {
  background: #1a9e5c;
  color: #ffffff;
}

.tab-badge {
  background: rgba(255, 255, 255, 0.22);
  border-radius: 999px;
  padding: 0.06rem 0.38rem;
  font-size: 0.72rem;
}

.overview-grid {
  margin-top: 0.9rem;
  display: grid;
  grid-template-columns: 1.85fr 1fr;
  gap: 0.9rem;
}

.left-column,
.right-column {
  display: grid;
  align-content: start;
  gap: 0.85rem;
}

.card {
  background: #ffffff;
  border: 1px solid #e6e9ec;
  border-radius: 14px;
  padding: 0.95rem;
}

.card h3 {
  margin: 0;
  font-size: 1.06rem;
}

.card p {
  margin: 0.7rem 0 0;
  color: #64748b;
  line-height: 1.65;
}

.about-card p + p {
  margin-top: 0.8rem;
}

.info-card {
  background: #f8fafb;
}

.tags-row {
  margin-top: 0.72rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.tag {
  border-radius: 999px;
  padding: 0.2rem 0.56rem;
  font-size: 0.75rem;
  font-weight: 600;
  background: #ffffff;
}

.tag-green {
  border: 1px solid #1a9e5c;
  color: #1a9e5c;
}

.tag-gray {
  border: 1px solid #cbd5e1;
  color: #64748b;
}

.info-list {
  list-style: none;
  margin: 0.75rem 0 0;
  padding: 0;
  display: grid;
  gap: 0.46rem;
  color: #64748b;
}

.placeholder-card {
  margin-top: 0.9rem;
}

.edit-grid {
  margin-top: 0.8rem;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.7rem;
}

.edit-input {
  border: 1px solid #d1d5db;
  border-radius: 10px;
  padding: 0.62rem 0.7rem;
  font: inherit;
  color: #0d1f2d;
  background: #ffffff;
}

.textarea {
  min-height: 110px;
  resize: vertical;
  grid-column: 1 / -1;
}

@media (max-width: 1100px) {
  .stats-row {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .overview-grid {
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

  .header-actions {
    width: 100%;
    align-items: stretch;
  }

  .edit-btn {
    width: 100%;
  }

  .profile-meta-row {
    padding: 3.1rem 1rem 1rem;
    flex-direction: column;
    gap: 0.65rem;
  }

  .photo-frame {
    left: 1rem;
  }

  .company-copy {
    width: 100%;
    align-items: flex-start;
  }

  .banner-links {
    justify-content: flex-start;
    flex-wrap: wrap;
  }

  .stats-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .edit-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .page-main {
    padding: 0.85rem;
  }

  .stats-row {
    grid-template-columns: 1fr;
  }
}
</style>
