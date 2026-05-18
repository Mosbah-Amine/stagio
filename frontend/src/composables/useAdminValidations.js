import { ref, computed, onMounted } from 'vue'
import { adminAPI } from '../services/api'

export function useAdminValidations() {
  const allValidations = ref([])
  const searchQuery = ref('')
  const activeTab = ref('ALL')
  const loading = ref(false)
  const error = ref(null)

  const normalizeAdminValidationStatus = (status) => {
    const normalized = String(status || '').toUpperCase()

    // Company ACCEPTED = waiting for admin decision in this view
    if (normalized === 'ACCEPTED') {
      return 'PENDING'
    }

    if (['PENDING', 'VALIDATED', 'REJECTED'].includes(normalized)) {
      return normalized
    }

    return 'PENDING'
  }

  const fetchAllValidations = async () => {
    loading.value = true
    error.value = null
    try {
      const response = await adminAPI.getAllValidations()
      if (response.success) {
        const applications = response.data.applications || []
        allValidations.value = applications.map((application) => ({
          ...application,
          status: normalizeAdminValidationStatus(application.status),
        }))
      }
    } catch (err) {
      error.value = err.message || 'Failed to fetch validations'
      console.error('Error fetching validations:', err)
    } finally {
      loading.value = false
    }
  }

  const validateApplication = async (applicationId, status) => {
    try {
      const response = await adminAPI.validateApplication(applicationId, status)
      if (response.success) {
        // Update local data
        const app = allValidations.value.find((a) => a.id === applicationId)
        if (app) {
          app.status = normalizeAdminValidationStatus(status)
        }
        return response
      }
    } catch (err) {
      error.value = err.message || 'Failed to update application status'
      console.error('Error updating application:', err)
      throw err
    }
  }

  const filteredRows = computed(() => {
    let filtered = allValidations.value

    // Filter by status
    if (activeTab.value !== 'ALL') {
      filtered = filtered.filter((row) => row.status === activeTab.value)
    }

    // Filter by search query
    if (searchQuery.value.trim()) {
      const query = searchQuery.value.toLowerCase()
      filtered = filtered.filter(
        (row) =>
          row.student.toLowerCase().includes(query) ||
          row.company.toLowerCase().includes(query) ||
          row.position.toLowerCase().includes(query),
      )
    }

    return filtered
  })

  const counts = computed(() => ({
    all: allValidations.value.length,
    pending: allValidations.value.filter((a) => a.status === 'PENDING').length,
    validated: allValidations.value.filter((a) => a.status === 'VALIDATED').length,
    rejected: allValidations.value.filter((a) => a.status === 'REJECTED').length,
  }))

  const agreementOptions = computed(() =>
    allValidations.value
      .filter((a) => a.status === 'VALIDATED')
      .map((a) => ({
        id: a.id,
        position: a.position,
        student: a.student,
        company: a.company,
      })),
  )

  onMounted(() => {
    fetchAllValidations()
  })

  return {
    allValidations,
    searchQuery,
    activeTab,
    loading,
    error,
    filteredRows,
    counts,
    agreementOptions,
    fetchAllValidations,
    validateApplication,
  }
}
