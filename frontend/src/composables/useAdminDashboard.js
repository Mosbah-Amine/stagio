import { ref, onMounted } from 'vue'
import { adminAPI } from '../services/api'

export function useAdminDashboard() {
  const stats = ref({
    totalStudents: 0,
    activeCompanies: 0,
    pendingValidations: 0,
    completedInternships: 0,
  })

  const pendingValidations = ref([])
  const loading = ref(false)
  const error = ref(null)

  const fetchDashboardStats = async () => {
    loading.value = true
    error.value = null
    try {
      const response = await adminAPI.getDashboardStats()
      if (response.success) {
        stats.value = response.data
      }
    } catch (err) {
      error.value = err.message || 'Failed to fetch dashboard stats'
      console.error('Error fetching dashboard stats:', err)
    } finally {
      loading.value = false
    }
  }

  const fetchPendingValidations = async () => {
    loading.value = true
    error.value = null
    try {
      const response = await adminAPI.getPendingValidations()
      if (response.success) {
        pendingValidations.value = response.data.applications || []
      }
    } catch (err) {
      error.value = err.message || 'Failed to fetch pending validations'
      console.error('Error fetching pending validations:', err)
    } finally {
      loading.value = false
    }
  }

  const loadDashboard = async () => {
    await Promise.all([fetchDashboardStats(), fetchPendingValidations()])
  }

  onMounted(() => {
    loadDashboard()
  })

  return {
    stats,
    pendingValidations,
    loading,
    error,
    fetchDashboardStats,
    fetchPendingValidations,
    loadDashboard,
  }
}
