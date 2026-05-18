<template>
  <div class="users-page" :class="{ 'dark-mode': isDarkMode }">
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
            <a href="#" class="nav-link" @click.prevent="router.push('/admin-documents')"
              >Documents</a
            >
            <a href="#" class="nav-link active" @click.prevent="router.push('/admin-users')"
              >Users</a
            >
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
      <div class="quick-actions">
        <button class="create-admin-btn" @click="openCreateAdminModal">+ Create Admin</button>
      </div>

      <header class="page-header">
        <h1 class="page-title">User Management</h1>
        <p class="page-subtitle">Manage all students and companies registered on the platform</p>
      </header>

      <section class="top-tab-bar">
        <button
          class="top-tab"
          :class="{ active: currentTab === 'USERS' }"
          @click="currentTab = 'USERS'"
        >
          👥 Users
        </button>
        <button
          class="top-tab"
          :class="{ active: currentTab === 'VERIFICATION' }"
          @click="currentTab = 'VERIFICATION'"
        >
          🛡 Verification Requests
          <span class="verify-badge">{{ verificationRequests.length }}</span>
        </button>
      </section>

      <section class="stats-row">
        <div class="stat-box">
          <div class="stat-icon teal">👥</div>
          <div class="stat-number">{{ totalUsers }}</div>
          <div class="stat-label">Total Users</div>
        </div>
        <div class="stat-box">
          <div class="stat-icon blue">👤</div>
          <div class="stat-number">{{ studentsCount }}</div>
          <div class="stat-label">Students</div>
        </div>
        <div class="stat-box">
          <div class="stat-icon green">🏢</div>
          <div class="stat-number">{{ companiesCount }}</div>
          <div class="stat-label">Companies</div>
        </div>
        <div class="stat-box">
          <div class="stat-icon green">✅</div>
          <div class="stat-number">{{ activeCount }}</div>
          <div class="stat-label">Active</div>
        </div>
        <div class="stat-box">
          <div class="stat-icon orange">🕐</div>
          <div class="stat-number">{{ pendingCount }}</div>
          <div class="stat-label">Pending</div>
        </div>
        <div class="stat-box no-divider">
          <div class="stat-icon red">⏱</div>
          <div class="stat-number">{{ suspendedCount }}</div>
          <div class="stat-label">Admins</div>
        </div>
      </section>

      <section v-if="currentTab === 'USERS'" class="filters-row">
        <div class="search-box">
          <span class="search-icon">🔍</span>
          <input
            v-model="searchQuery"
            class="search-input"
            type="text"
            placeholder="Search by name, email, university or company..."
          />
        </div>

        <div class="filters-right">
          <div class="pill-group">
            <button
              class="pill-btn type-pill"
              :class="{ active: typeFilter === 'ALL' }"
              @click="typeFilter = 'ALL'"
            >
              All
            </button>
            <button
              class="pill-btn type-pill"
              :class="{ active: typeFilter === 'STUDENT' }"
              @click="typeFilter = 'STUDENT'"
            >
              Student
            </button>
            <button
              class="pill-btn type-pill"
              :class="{ active: typeFilter === 'COMPANY' }"
              @click="typeFilter = 'COMPANY'"
            >
              Company
            </button>
          </div>

          <div class="pill-group">
            <button
              class="pill-btn status-pill"
              :class="{ active: statusFilter === 'ALL' }"
              @click="statusFilter = 'ALL'"
            >
              All
            </button>
            <button
              class="pill-btn status-pill"
              :class="{ active: statusFilter === 'ACTIVE' }"
              @click="statusFilter = 'ACTIVE'"
            >
              Active
            </button>
            <button
              class="pill-btn status-pill"
              :class="{ active: statusFilter === 'PENDING' }"
              @click="statusFilter = 'PENDING'"
            >
              Pending
            </button>
            <button
              class="pill-btn status-pill"
              :class="{ active: statusFilter === 'ADMIN' }"
              @click="statusFilter = 'ADMIN'"
            >
              Admin
            </button>
          </div>
        </div>
      </section>

      <p v-if="currentTab === 'USERS'" class="results-count">
        {{ filteredUsers.length }} users found
      </p>
      <p v-else class="results-count">
        {{ verificationRequests.length }} verification requests found
      </p>

      <section class="table-card">
        <div class="table-wrap">
          <table v-if="currentTab === 'USERS'" class="users-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Details</th>
                <th>Location</th>
                <th>Joined</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in filteredUsers" :key="user.id">
                <td>
                  <div class="user-cell">
                    <div class="avatar" :style="{ backgroundColor: user.avatarColor }">
                      {{ user.initials }}
                    </div>
                    <div>
                      <p class="name">{{ user.name }}</p>
                      <p class="email">{{ user.email }}</p>
                    </div>
                  </div>
                </td>
                <td>
                  <span class="role-badge" :class="user.role.toLowerCase()">{{
                    user.roleLabel
                  }}</span>
                </td>
                <td>{{ user.details }}</td>
                <td>📍 {{ user.location }}</td>
                <td>{{ user.joined }}</td>
                <td>
                  <span class="status-badge" :class="user.status.toLowerCase()">{{
                    user.statusLabel
                  }}</span>
                </td>
                <td>
                  <div class="actions">
                    <button
                      v-if="user.role !== 'ADMIN'"
                      class="btn view"
                      @click="openUserProfileModal(user.id)"
                    >
                      👁 View
                    </button>
                    <button
                      v-if="user.role !== 'ADMIN'"
                      class="btn suspend"
                      :class="{ unsuspend: user.status === 'ACTIVE' }"
                      @click="openActionConfirm('verify', user.id)"
                    >
                      {{ user.status === 'ACTIVE' ? 'Unverify' : '✅ Verify' }}
                    </button>
                    <button
                      v-if="user.role !== 'ADMIN'"
                      class="btn delete"
                      @click="openActionConfirm('delete', user.id)"
                    >
                      🗑 Delete
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="!filteredUsers.length">
                <td colspan="7" class="empty-row">No users match the selected filters.</td>
              </tr>
            </tbody>
          </table>

          <table v-else class="users-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Email</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in verificationRequests" :key="user.id">
                <td>
                  <div class="user-cell">
                    <div class="avatar" :style="{ backgroundColor: user.avatarColor }">
                      {{ user.initials }}
                    </div>
                    <div>
                      <p class="name">{{ user.name }}</p>
                      <p class="email">{{ user.details }}</p>
                    </div>
                  </div>
                </td>
                <td>
                  <span class="role-badge" :class="user.role.toLowerCase()">{{
                    user.roleLabel
                  }}</span>
                </td>
                <td>{{ user.email }}</td>
                <td>{{ user.joined }}</td>
                <td>
                  <div class="actions">
                    <button class="btn view" @click="openUserProfileModal(user.id)">👁 View</button>
                    <button
                      class="btn suspend unsuspend"
                      @click="openActionConfirm('verify', user.id)"
                    >
                      ✅ Verify
                    </button>
                    <button class="btn delete" @click="openActionConfirm('delete', user.id)">
                      🗑 Delete
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="!verificationRequests.length">
                <td colspan="5" class="empty-row">No pending verification requests.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>

    <div v-if="showCreateAdminModal" class="modal-overlay" @click.self="closeCreateAdminModal">
      <div class="modal-card">
        <div class="modal-header">
          <h3>Create Admin</h3>
          <button class="close-btn" @click="closeCreateAdminModal">✕</button>
        </div>

        <div class="modal-form">
          <label>Name</label>
          <input v-model="newAdmin.name" type="text" placeholder="Admin name" />

          <label>Email</label>
          <input v-model="newAdmin.email" type="email" placeholder="admin@company.com" />

          <label>Password</label>
          <input v-model="newAdmin.password" type="password" placeholder="At least 8 characters" />
        </div>

        <p v-if="createAdminMessage" class="modal-message">{{ createAdminMessage }}</p>

        <div class="modal-actions">
          <button class="btn view" @click="closeCreateAdminModal">Cancel</button>
          <button class="btn suspend unsuspend" @click="createAdmin">Create</button>
        </div>
      </div>
    </div>

    <div v-if="showUserProfileModal" class="modal-overlay" @click.self="closeUserProfileModal">
      <div class="modal-card profile-modal">
        <div class="modal-header">
          <h3>User Profile</h3>
          <button class="close-btn" @click="closeUserProfileModal">✕</button>
        </div>

        <p v-if="profileLoading" class="modal-message">Loading profile...</p>

        <div v-else-if="selectedUserProfile" class="profile-grid">
          <div><strong>Name:</strong> {{ selectedUserProfile.name }}</div>
          <div><strong>Email:</strong> {{ selectedUserProfile.email }}</div>
          <div><strong>Role:</strong> {{ selectedUserProfile.role }}</div>
          <div><strong>Verified:</strong> {{ selectedUserProfile.verified ? 'Yes' : 'No' }}</div>

          <template
            v-if="selectedUserProfile.role === 'STUDENT' && selectedUserProfile.studentProfile"
          >
            <div>
              <strong>University:</strong>
              {{ selectedUserProfile.studentProfile.university || 'N/A' }}
            </div>
            <div>
              <strong>Major:</strong> {{ selectedUserProfile.studentProfile.major || 'N/A' }}
            </div>
            <div><strong>Year:</strong> {{ selectedUserProfile.studentProfile.year || 'N/A' }}</div>
            <div>
              <strong>Location:</strong> {{ selectedUserProfile.studentProfile.location || 'N/A' }}
            </div>
          </template>

          <template
            v-if="selectedUserProfile.role === 'COMPANY' && selectedUserProfile.companyProfile"
          >
            <div>
              <strong>Company:</strong>
              {{ selectedUserProfile.companyProfile.companyName || 'N/A' }}
            </div>
            <div>
              <strong>Industry:</strong> {{ selectedUserProfile.companyProfile.industry || 'N/A' }}
            </div>
            <div>
              <strong>Website:</strong> {{ selectedUserProfile.companyProfile.website || 'N/A' }}
            </div>
            <div>
              <strong>Address:</strong> {{ selectedUserProfile.companyProfile.address || 'N/A' }}
            </div>
          </template>
        </div>

        <div class="modal-actions">
          <button class="btn view" @click="closeUserProfileModal">Close</button>
        </div>
      </div>
    </div>

    <div v-if="showActionConfirmModal" class="modal-overlay" @click.self="closeActionConfirmModal">
      <div class="modal-card confirm-modal" :class="actionConfirm.kind">
        <div class="modal-header">
          <h3>{{ actionConfirm.title }}</h3>
          <button class="close-btn" @click="closeActionConfirmModal">✕</button>
        </div>

        <div class="confirm-hero" :class="actionConfirm.kind">
          <span class="confirm-icon">{{ actionConfirm.icon }}</span>
        </div>

        <p class="confirm-text">{{ actionConfirm.message }}</p>
        <p class="confirm-subtext">
          {{
            actionConfirm.kind === 'delete'
              ? 'This user will be removed permanently.'
              : 'The verification status will be updated immediately.'
          }}
        </p>

        <div class="modal-actions">
          <button class="btn view" @click="closeActionConfirmModal">Cancel</button>
          <button class="btn confirm-action" :class="actionConfirm.kind" @click="confirmAction">
            {{ actionConfirm.confirmLabel }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { adminAPI, tokenService } from '../services/api'
import NotificationCenter from './NotificationCenter.vue'

const router = useRouter()
const isDarkMode = ref(false)
const currentTab = ref('USERS')
const searchQuery = ref('')
const typeFilter = ref('ALL')
const statusFilter = ref('ALL')
const showCreateAdminModal = ref(false)
const createAdminMessage = ref('')
const newAdmin = ref({ name: '', email: '', password: '' })
const showUserProfileModal = ref(false)
const selectedUserProfile = ref(null)
const profileLoading = ref(false)
const showActionConfirmModal = ref(false)
const actionConfirm = ref({
  kind: 'verify',
  userId: null,
  title: '',
  message: '',
  confirmLabel: '',
  icon: '',
})

const users = ref([])

const avatarColor = (seed) => {
  const colors = ['#0d9488', '#2563eb', '#7c3aed', '#16a34a', '#ef4444', '#f59e0b']
  const str = String(seed || '')
  let hash = 0
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash << 5) - hash + str.charCodeAt(i)
    hash |= 0
  }
  return colors[Math.abs(hash) % colors.length]
}

const getInitials = (name) =>
  String(name || '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'NA'

const formatDate = (value) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return date.toISOString().slice(0, 10)
}

const mapUser = (user) => {
  const isAdmin = user.role === 'ADMIN'
  const status = isAdmin ? 'ADMIN' : user.verified ? 'ACTIVE' : 'PENDING'
  const statusLabel = status === 'ADMIN' ? 'Admin' : status === 'ACTIVE' ? 'Active' : 'Pending'
  return {
    id: user.id,
    initials: getInitials(user.name),
    avatarColor: avatarColor(user.email),
    name: user.name,
    email: user.email,
    role: user.role,
    roleLabel: user.role.charAt(0) + user.role.slice(1).toLowerCase(),
    details:
      user.role === 'STUDENT'
        ? 'Student account'
        : user.role === 'COMPANY'
          ? 'Company account'
          : 'Admin account',
    location: 'N/A',
    joined: formatDate(user.createdAt),
    status,
    statusLabel,
    verified: Boolean(user.verified),
  }
}

const loadUsers = async () => {
  const response = await adminAPI.getUsers()
  if (response.success) {
    users.value = (response.data.users || []).map(mapUser)
  }
}

const filteredUsers = computed(() => {
  let result = [...users.value]

  if (typeFilter.value !== 'ALL') {
    result = result.filter((u) => u.role === typeFilter.value)
  }

  if (statusFilter.value !== 'ALL') {
    result = result.filter((u) => u.status === statusFilter.value)
  }

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.details.toLowerCase().includes(q),
    )
  }

  return result
})

const verificationRequests = computed(() =>
  users.value.filter((user) => user.role !== 'ADMIN' && !user.verified),
)

const totalUsers = computed(() => users.value.length)
const studentsCount = computed(() => users.value.filter((u) => u.role === 'STUDENT').length)
const companiesCount = computed(() => users.value.filter((u) => u.role === 'COMPANY').length)
const activeCount = computed(() => users.value.filter((u) => u.status === 'ACTIVE').length)
const pendingCount = computed(() => users.value.filter((u) => u.status === 'PENDING').length)
const suspendedCount = computed(() => users.value.filter((u) => u.role === 'ADMIN').length)

const toggleVerification = async (id) => {
  const user = users.value.find((u) => u.id === id)
  if (!user) return
  if (user.role === 'ADMIN') return

  await adminAPI.updateUserVerification(id, !user.verified)
  await loadUsers()
}

const performVerification = async (id) => {
  const user = users.value.find((u) => u.id === id)
  if (!user) return
  if (user.role === 'ADMIN') return

  await adminAPI.updateUserVerification(id, !user.verified)
  await loadUsers()
}

const performDeleteUser = async (id) => {
  const user = users.value.find((u) => u.id === id)
  if (!user) return

  await adminAPI.deleteUser(id)
  await loadUsers()
}

const openActionConfirm = (kind, userId) => {
  const user = users.value.find((u) => u.id === userId)
  if (!user || user.role === 'ADMIN') return

  const isDelete = kind === 'delete'
  actionConfirm.value = {
    kind,
    userId,
    title: isDelete ? 'Delete User' : user.status === 'ACTIVE' ? 'Unverify User' : 'Verify User',
    message: isDelete
      ? `Are you sure you want to delete ${user.name}?`
      : `Are you sure you want to ${user.status === 'ACTIVE' ? 'unverify' : 'verify'} ${user.name}?`,
    confirmLabel: isDelete ? 'Delete' : user.status === 'ACTIVE' ? 'Unverify' : 'Verify',
    icon: isDelete ? '🗑' : '✨',
  }
  showActionConfirmModal.value = true
}

const closeActionConfirmModal = () => {
  showActionConfirmModal.value = false
}

const confirmAction = async () => {
  const { kind, userId } = actionConfirm.value
  if (!userId) return

  showActionConfirmModal.value = false

  if (kind === 'delete') {
    await performDeleteUser(userId)
    return
  }

  await performVerification(userId)
}

const toggleDarkMode = () => {
  isDarkMode.value = !isDarkMode.value
}

const handleLogout = () => {
  tokenService.clearAuth()
  router.push('/')
}

const openUserProfileModal = async (userId) => {
  showUserProfileModal.value = true
  profileLoading.value = true
  selectedUserProfile.value = null

  try {
    const response = await adminAPI.getUserProfile(userId)
    if (response.success) {
      selectedUserProfile.value = response.data.user
    }
  } finally {
    profileLoading.value = false
  }
}

const closeUserProfileModal = () => {
  showUserProfileModal.value = false
  selectedUserProfile.value = null
}

const openCreateAdminModal = () => {
  createAdminMessage.value = ''
  newAdmin.value = { name: '', email: '', password: '' }
  showCreateAdminModal.value = true
}

const closeCreateAdminModal = () => {
  showCreateAdminModal.value = false
}

const createAdmin = async () => {
  if (!newAdmin.value.name || !newAdmin.value.email || !newAdmin.value.password) {
    createAdminMessage.value = 'All fields are required.'
    return
  }

  await adminAPI.createUser({
    name: newAdmin.value.name,
    email: newAdmin.value.email,
    password: newAdmin.value.password,
    role: 'ADMIN',
  })

  createAdminMessage.value = 'Admin created successfully.'
  await loadUsers()
  closeCreateAdminModal()
}

onMounted(async () => {
  await loadUsers()
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.users-page {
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

.quick-actions {
  display: flex;
  justify-content: flex-start;
  margin-bottom: 0.8rem;
}

.create-admin-btn {
  border: none;
  background: #1a9e5c;
  color: white;
  border-radius: 10px;
  font-weight: 700;
  font-size: 0.9rem;
  padding: 0.62rem 0.95rem;
  cursor: pointer;
}

.create-admin-btn:hover {
  background: #178a51;
}
.page-title {
  color: #0f172a;
  font-size: 2rem;
  font-weight: 700;
}
.page-subtitle {
  margin-top: 0.35rem;
  color: #64748b;
}

.top-tab-bar {
  display: flex;
  gap: 0.6rem;
  margin-top: 1rem;
  margin-bottom: 1rem;
}
.top-tab {
  border: 1px solid #d1d5db;
  background: white;
  color: #334155;
  border-radius: 999px;
  padding: 0.45rem 0.9rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}
.top-tab.active {
  background: #1a9e5c;
  border-color: #1a9e5c;
  color: white;
}
.verify-badge {
  font-size: 0.75rem;
  background: #f1f5f9;
  color: #334155;
  border-radius: 999px;
  padding: 0.1rem 0.45rem;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  background: white;
  border: 1px solid #e6e9ec;
  border-radius: 12px;
  margin-bottom: 1rem;
  overflow: hidden;
}

.stat-box {
  padding: 0.85rem;
  border-right: 1px solid #edf0f2;
  text-align: center;
}
.stat-box.no-divider {
  border-right: none;
}
.stat-icon {
  width: 34px;
  height: 34px;
  margin: 0 auto 0.45rem;
  border-radius: 8px;
  display: grid;
  place-items: center;
}
.stat-icon.teal {
  background: rgba(13, 148, 136, 0.15);
}
.stat-icon.blue {
  background: rgba(37, 99, 235, 0.15);
}
.stat-icon.green {
  background: rgba(26, 158, 92, 0.15);
}
.stat-icon.orange {
  background: rgba(249, 115, 22, 0.17);
}
.stat-icon.red {
  background: rgba(239, 68, 68, 0.16);
}
.stat-number {
  color: #0f172a;
  font-size: 1.4rem;
  font-weight: 700;
}
.stat-label {
  color: #64748b;
  font-size: 0.86rem;
}

.filters-row {
  display: flex;
  gap: 0.8rem;
  align-items: center;
  margin-bottom: 0.65rem;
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
  border: none;
  outline: none;
  width: 100%;
  padding: 0.76rem 0;
  font-size: 0.95rem;
  background: transparent;
}

.filters-right {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.pill-group {
  display: flex;
  gap: 0.4rem;
}
.pill-btn {
  border: 1px solid #d1d5db;
  border-radius: 999px;
  padding: 0.42rem 0.8rem;
  font-weight: 600;
  cursor: pointer;
}
.type-pill {
  background: white;
  color: #475569;
}
.type-pill.active {
  background: #f8fafc;
  color: #334155;
  border-color: #94a3b8;
}
.status-pill {
  background: #f3f4f6;
  color: #475569;
}
.status-pill.active {
  background: #1a9e5c;
  border-color: #1a9e5c;
  color: white;
}

.results-count {
  color: #64748b;
  margin-bottom: 0.65rem;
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
.users-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 1200px;
}
.users-table thead th {
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-size: 0.72rem;
  color: #94a3b8;
  text-align: left;
  padding: 0.8rem;
  border-bottom: 1px solid #edf0f2;
}
.users-table tbody td {
  padding: 0.82rem 0.8rem;
  border-bottom: 1px solid #edf0f2;
  color: #334155;
  font-size: 0.9rem;
}
.users-table tbody tr:hover {
  background: #f8fafc;
}

.user-cell {
  display: flex;
  gap: 0.6rem;
  align-items: center;
}
.avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  color: white;
  font-weight: 700;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.name {
  color: #0f172a;
  font-weight: 700;
}
.email {
  color: #94a3b8;
  font-size: 0.82rem;
  margin-top: 0.1rem;
}

.role-badge {
  display: inline-block;
  border-radius: 999px;
  padding: 0.2rem 0.56rem;
  font-size: 0.75rem;
  font-weight: 600;
}
.role-badge.student {
  border: 1px solid #67e8f9;
  background: rgba(103, 232, 249, 0.14);
  color: #0e7490;
}
.role-badge.company {
  border: 1px solid #fdba74;
  background: rgba(253, 186, 116, 0.15);
  color: #9a3412;
}
.role-badge.admin {
  border: 1px solid #86efac;
  background: rgba(134, 239, 172, 0.16);
  color: #166534;
}

.status-badge {
  display: inline-block;
  border-radius: 999px;
  padding: 0.2rem 0.56rem;
  font-size: 0.75rem;
  font-weight: 600;
}
.status-badge.active {
  background: rgba(26, 158, 92, 0.16);
  color: #166534;
}
.status-badge.pending {
  background: rgba(251, 146, 60, 0.17);
  color: #c2410c;
}
.status-badge.admin {
  background: rgba(59, 130, 246, 0.18);
  color: #1e3a8a;
}

.actions {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}
.btn {
  border-radius: 8px;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 0.34rem 0.62rem;
  border: 1px solid transparent;
  cursor: pointer;
}
.btn.view {
  background: white;
  border-color: #d1d5db;
  color: #334155;
}
.btn.suspend {
  background: #fb923c;
  color: white;
}
.btn.suspend.unsuspend {
  background: #1a9e5c;
}
.btn.delete {
  background: #ef4444;
  color: white;
}
.btn.confirm-action {
  color: white;
  min-width: 110px;
}
.btn.confirm-action.verify {
  background: linear-gradient(135deg, #1a9e5c, #0f766e);
}
.btn.confirm-action.delete {
  background: linear-gradient(135deg, #ef4444, #dc2626);
}
.delete-btn {
  border: 1px solid #fecaca;
  background: transparent;
  color: #dc2626;
  border-radius: 8px;
  width: 30px;
  height: 30px;
  cursor: pointer;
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
  z-index: 200;
  padding: 1rem;
}

.modal-card {
  width: 100%;
  max-width: 470px;
  background: white;
  border: 1px solid #e6e9ec;
  border-radius: 14px;
  padding: 1rem;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.7rem;
}

.close-btn {
  border: none;
  background: transparent;
  color: #64748b;
  cursor: pointer;
}

.modal-form {
  display: grid;
  gap: 0.45rem;
}

.modal-form label {
  font-size: 0.84rem;
  color: #334155;
  font-weight: 600;
}

.modal-form input {
  width: 100%;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  padding: 0.58rem 0.7rem;
}

.modal-message {
  margin-top: 0.7rem;
  color: #166534;
  font-size: 0.88rem;
}

.modal-actions {
  margin-top: 0.85rem;
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

.profile-modal {
  max-width: 560px;
}

.confirm-modal {
  max-width: 520px;
  text-align: center;
  padding: 1.35rem 1.4rem 1.25rem;
}

.confirm-hero {
  width: 82px;
  height: 82px;
  border-radius: 24px;
  display: grid;
  place-items: center;
  margin: 0.2rem auto 1rem;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.12);
}

.confirm-hero.verify {
  background: linear-gradient(135deg, rgba(26, 158, 92, 0.16), rgba(13, 148, 136, 0.16));
}

.confirm-hero.delete {
  background: linear-gradient(135deg, rgba(239, 68, 68, 0.16), rgba(220, 38, 38, 0.16));
}

.confirm-icon {
  font-size: 2rem;
}

.confirm-text {
  font-size: 1.05rem;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 0.35rem;
}

.confirm-subtext {
  color: #64748b;
  font-size: 0.95rem;
  line-height: 1.5;
  margin-bottom: 1.2rem;
}

.profile-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.6rem 1rem;
  color: #334155;
  font-size: 0.9rem;
}

.dark-mode {
  background: #0f172a;
}
.dark-mode .admin-navbar,
.dark-mode .stats-row,
.dark-mode .search-box,
.dark-mode .table-card,
.dark-mode .top-tab,
.dark-mode .pill-btn,
.dark-mode .stat-box,
.dark-mode .modal-card {
  background: #1e293b;
  border-color: #334155;
}
.dark-mode .logo-text,
.dark-mode .page-title,
.dark-mode .name,
.dark-mode .stat-number {
  color: #f1f5f9;
}
.dark-mode .nav-link,
.dark-mode .page-subtitle,
.dark-mode .stat-label,
.dark-mode .results-count,
.dark-mode .users-table tbody td,
.dark-mode .search-input,
.dark-mode .top-tab,
.dark-mode .pill-btn,
.dark-mode .modal-form label,
.dark-mode .modal-form input,
.dark-mode .modal-message {
  color: #cbd5e1;
}
.dark-mode .users-table thead th,
.dark-mode .email {
  color: #94a3b8;
}
.dark-mode .users-table tbody tr:hover {
  background: #334155;
}
.dark-mode .users-table thead th,
.dark-mode .users-table tbody td,
.dark-mode .stat-box {
  border-color: #334155;
}
.dark-mode .top-tab.active,
.dark-mode .status-pill.active {
  background: #1a9e5c;
  border-color: #1a9e5c;
  color: white;
}
.dark-mode .type-pill.active {
  background: #334155;
  border-color: #64748b;
}

.dark-mode .logout-btn {
  background: #334155;
  border-color: #475569;
  color: #e2e8f0;
}
.dark-mode .btn.view {
  background: #334155;
  border-color: #475569;
  color: #cbd5e1;
}

@media (max-width: 1200px) {
  .stats-row {
    grid-template-columns: repeat(3, 1fr);
  }
  .stat-box:nth-child(3) {
    border-right: none;
  }
}

@media (max-width: 900px) {
  .stats-row {
    grid-template-columns: repeat(2, 1fr);
  }
  .stat-box:nth-child(even) {
    border-right: none;
  }
  .filters-row {
    flex-direction: column;
    align-items: stretch;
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
}

@media (max-width: 560px) {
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
