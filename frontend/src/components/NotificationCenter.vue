<template>
  <div class="notification-center" ref="root">
    <button
      class="bell-btn"
      @click="toggle"
      title="Notifications"
      :aria-label="`Notifications (${unreadCount} unread)`"
    >
      <svg class="bell-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
        <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
      </svg>
      <span v-if="unreadCount > 0" class="badge">{{ unreadCount }}</span>
    </button>

    <div v-if="open" class="dropdown">
      <div class="header">
        <strong>Notifications</strong>
        <button v-if="unreadCount > 0" class="mark-all" @click="markAll">Mark all read</button>
      </div>

      <div class="list">
        <div v-if="loading" class="empty">Loading...</div>
        <div v-else-if="notifications.length === 0" class="empty">No notifications</div>

        <div
          v-for="n in notifications"
          :key="n.id"
          class="item"
          :class="{ unread: !n.read }"
          @click="openNotification(n)"
        >
          <div class="content">
            <div class="title">{{ n.title }}</div>
            <div class="message">{{ n.message }}</div>
            <div class="time">{{ formatDate(n.createdAt) }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import { notificationAPI } from '../services/api'

const open = ref(false)
const notifications = ref([])
const loading = ref(false)
const root = ref(null)

const load = async () => {
  loading.value = true
  try {
    const res = await notificationAPI.getNotifications()
    notifications.value = res.notifications || []
  } catch (e) {
    console.error('Failed to load notifications', e)
    notifications.value = []
  }
  loading.value = false
}

onMounted(() => {
  load()
})

const toggle = () => {
  open.value = !open.value
  if (open.value) load()
}

const unreadCount = computed(() => notifications.value.filter((n) => !n.read).length)

const markAll = async () => {
  try {
    await notificationAPI.markAllAsRead()
    await load()
  } catch (e) {
    console.error(e)
  }
}

const openNotification = async (n) => {
  try {
    if (!n.read) await notificationAPI.markAsRead(n.id)
    await load()
    // TODO: route to related page based on n.notificationType / relatedId
  } catch (e) {
    console.error(e)
  }
}

const formatDate = (iso) => {
  try {
    return new Date(iso).toLocaleString()
  } catch (e) {
    return iso
  }
}

onBeforeUnmount(() => {
  // cleanup if needed
})
</script>

<style scoped>
.notification-center {
  position: relative;
  display: inline-block;
}
.bell-btn {
  position: relative;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1f2937;
  transition: all 0.2s ease;
  border-radius: 6px;
}
.bell-btn:hover {
  background: #f3f4f6;
  color: #111827;
}
.bell-btn:focus {
  outline: 2px solid #0ea5a0;
  outline-offset: 2px;
}
.bell-icon {
  width: 24px;
  height: 24px;
}
.badge {
  position: absolute;
  top: 4px;
  right: 4px;
  min-width: 18px;
  height: 18px;
  background: #ef4444;
  border-radius: 999px;
  color: white;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  padding: 0 5px;
  box-shadow: 0 2px 4px rgba(239, 68, 68, 0.3);
}
.dropdown {
  position: absolute;
  right: 0;
  top: 48px;
  width: 340px;
  background: white;
  border: 1px solid #e6e9ec;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08);
  z-index: 200;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #eef2f6;
  background: #f9fafb;
}
.header strong {
  font-size: 1rem;
  color: #111827;
}
.list {
  max-height: 360px;
  overflow: auto;
}
.item {
  padding: 0.8rem 1rem;
  cursor: pointer;
  border-bottom: 1px solid #f1f5f9;
  transition: background 0.15s ease;
}
.item:hover {
  background: #f9fafb;
}
.item.unread {
  background: #fef3c7;
}
.title {
  font-weight: 700;
  color: #111827;
}
.message {
  color: #475569;
  font-size: 0.9rem;
  margin-top: 0.25rem;
}
.time {
  color: #94a3b8;
  font-size: 0.75rem;
  margin-top: 0.25rem;
}
.empty {
  padding: 1rem;
  color: #64748b;
  text-align: center;
}
.mark-all {
  background: transparent;
  border: none;
  color: #0ea5a0;
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: 600;
  transition: color 0.2s ease;
}
.mark-all:hover {
  color: #0d8b86;
}
</style>
