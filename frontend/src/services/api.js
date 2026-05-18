import axios from 'axios'

const API_URL = 'http://localhost:3000/api'

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests if it exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auth API
export const authAPI = {
  register: async (userData) => {
    const response = await api.post('/register', userData)
    return response.data
  },

  login: async (credentials) => {
    const response = await api.post('/login', credentials)
    return response.data
  },

  getMe: async () => {
    const response = await api.get('/me')
    return response.data
  },
}

export const adminAPI = {
  getUsers: async () => {
    const response = await api.get('/admin/users')
    return response.data
  },

  getUserProfile: async (userId) => {
    const response = await api.get(`/admin/users/${userId}/profile`)
    return response.data
  },

  createUser: async (userData) => {
    const response = await api.post('/admin/users', userData)
    return response.data
  },

  updateUserVerification: async (userId, verified) => {
    const response = await api.patch(`/admin/users/${userId}/verification`, { verified })
    return response.data
  },

  deleteUser: async (userId) => {
    const response = await api.delete(`/admin/users/${userId}`)
    return response.data
  },

  getDashboardStats: async () => {
    const response = await api.get('/admin/dashboard/stats')
    return response.data
  },

  getPendingValidations: async () => {
    const response = await api.get('/admin/validations/pending')
    return response.data
  },

  getAllValidations: async () => {
    const response = await api.get('/admin/validations')
    return response.data
  },

  validateApplication: async (applicationId, status, agreementPdfUrl = null) => {
    const payload = { applicationId }

    if (status) payload.status = status
    if (agreementPdfUrl) payload.agreementPdfUrl = agreementPdfUrl

    const response = await api.post('/admin/validations/update', payload)
    return response.data
  },

  saveAgreementPdf: async (applicationId, agreementPdfUrl) => {
    const response = await api.post('/admin/validations/update', {
      applicationId,
      agreementPdfUrl,
    })
    return response.data
  },

  clearAgreementPdf: async (applicationId) => {
    const response = await api.post('/admin/validations/update', {
      applicationId,
      agreementPdfUrl: null,
    })
    return response.data
  },
}

export const studentAPI = {
  getProfile: async () => {
    const response = await api.get('/student/profile')
    return response.data
  },

  updateProfile: async (profileData) => {
    const response = await api.put('/student/profile', profileData)
    return response.data
  },

  createExperience: async (experienceData) => {
    const response = await api.post('/student/experiences', experienceData)
    return response.data
  },

  updateExperience: async (experienceId, experienceData) => {
    const response = await api.put(`/student/experiences/${experienceId}`, experienceData)
    return response.data
  },

  deleteExperience: async (experienceId) => {
    const response = await api.delete(`/student/experiences/${experienceId}`)
    return response.data
  },

  createProject: async (projectData) => {
    const response = await api.post('/student/projects', projectData)
    return response.data
  },

  createEducation: async (educationData) => {
    const response = await api.post('/student/educations', educationData)
    return response.data
  },

  updateProject: async (projectId, projectData) => {
    const response = await api.put(`/student/projects/${projectId}`, projectData)
    return response.data
  },

  deleteProject: async (projectId) => {
    const response = await api.delete(`/student/projects/${projectId}`)
    return response.data
  },

  updateEducation: async (educationId, educationData) => {
    const response = await api.put(`/student/educations/${educationId}`, educationData)
    return response.data
  },

  deleteEducation: async (educationId) => {
    const response = await api.delete(`/student/educations/${educationId}`)
    return response.data
  },

  getDigitalCv: async () => {
    const response = await api.get('/student/digital-cv')
    return response.data
  },

  saveDigitalCv: async (cvData) => {
    const response = await api.put('/student/digital-cv', cvData)
    return response.data
  },
}

export const companyAPI = {
  getProfile: async () => {
    const response = await api.get('/company/profile')
    return response.data
  },

  updateProfile: async (profileData) => {
    const response = await api.put('/company/profile', profileData)
    return response.data
  },

  createOffer: async (offerData) => {
    const response = await api.post('/company/offers', offerData)
    return response.data
  },

  updateOffer: async (offerId, offerData) => {
    const response = await api.put(`/company/offers/${offerId}`, offerData)
    return response.data
  },

  deleteOffer: async (offerId) => {
    const response = await api.delete(`/company/offers/${offerId}`)
    return response.data
  },

  getCompanyOffers: async () => {
    const response = await api.get('/company/offers')
    return response.data
  },

  getCandidates: async () => {
    const response = await api.get('/company/candidates')
    return response.data
  },

  updateApplicationStatus: async (applicationId, status) => {
    const response = await api.patch(`/company/applications/${applicationId}/status`, { status })
    return response.data
  },
}

export const offerAPI = {
  getAllOffers: async (filters = {}) => {
    const response = await api.get('/offers', { params: filters })
    return response.data
  },

  getOfferById: async (offerId) => {
    const response = await api.get(`/offers/${offerId}`)
    return response.data
  },
}

export const applicationAPI = {
  applyToOffer: async (offerId) => {
    const response = await api.post('/student/applications', { offerId })
    return response.data
  },

  getStudentApplications: async () => {
    const response = await api.get('/student/applications')
    return response.data
  },
}

export const notificationAPI = {
  getNotifications: async () => {
    const response = await api.get('/notifications')
    return response.data
  },

  markAsRead: async (id) => {
    const response = await api.patch(`/notifications/${id}/read`)
    return response.data
  },

  markAllAsRead: async () => {
    const response = await api.patch('/notifications/read-all')
    return response.data
  },

  deleteNotification: async (id) => {
    const response = await api.delete(`/notifications/${id}`)
    return response.data
  },
}

// Token management
export const tokenService = {
  setToken: (token) => {
    localStorage.setItem('token', token)
  },

  getToken: () => {
    return localStorage.getItem('token')
  },

  removeToken: () => {
    localStorage.removeItem('token')
  },

  setUser: (user) => {
    localStorage.setItem('user', JSON.stringify(user))
  },

  getUser: () => {
    const user = localStorage.getItem('user')
    return user ? JSON.parse(user) : null
  },

  removeUser: () => {
    localStorage.removeItem('user')
  },

  clearAuth: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  },
}

export default api
