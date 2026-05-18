import { createRouter, createWebHistory } from 'vue-router'
import LandingPage from '../components/LandingPage.vue'
import LoginView from '../components/LoginView.vue'
import SignUpView from '../components/SignUpView.vue'
import StudentDashboard from '../components/StudentDashboard.vue'
import SearchInternshipsView from '../components/SearchInternshipsView.vue'
import MyApplicationsView from '../components/MyApplicationsView.vue'
import StudentProfileView from '../components/StudentProfileView.vue'
import AdminDashboard from '../components/AdminDashboard.vue'
import AdminValidationsView from '../components/AdminValidationsView.vue'
import AdminStatisticsView from '../components/AdminStatisticsView.vue'
import AdminUsersView from '../components/AdminUsersView.vue'
import AdminDocumentsView from '../components/AdminDocumentsView.vue'
import CompanyDashboard from '../components/CompanyDashboard.vue'
import ManageOffersView from '../components/ManageOffersView.vue'
import CandidateTrackingView from '../components/CandidateTrackingView.vue'
import CompanyProfileView from '../components/CompanyProfileView.vue'
import { tokenService } from '../services/api'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: LandingPage,
    },
    {
      path: '/login',
      name: 'Login',
      component: LoginView,
    },
    {
      path: '/signup',
      name: 'SignUp',
      component: SignUpView,
    },
    {
      path: '/dashboard',
      name: 'StudentDashboard',
      component: StudentDashboard,
      meta: { requiresAuth: true, requiresRole: 'STUDENT' },
    },
    {
      path: '/search-internships',
      name: 'SearchInternships',
      component: SearchInternshipsView,
      meta: { requiresAuth: true, requiresRole: 'STUDENT' },
    },
    {
      path: '/my-applications',
      name: 'MyApplications',
      component: MyApplicationsView,
      meta: { requiresAuth: true, requiresRole: 'STUDENT' },
    },
    {
      path: '/student-profile',
      name: 'StudentProfile',
      component: StudentProfileView,
      meta: { requiresAuth: true, requiresRole: 'STUDENT' },
    },
    {
      path: '/admin-dashboard',
      name: 'AdminDashboard',
      component: AdminDashboard,
      meta: { requiresAuth: true, requiresRole: 'ADMIN' },
    },
    {
      path: '/admin-validations',
      name: 'AdminValidations',
      component: AdminValidationsView,
      meta: { requiresAuth: true, requiresRole: 'ADMIN' },
    },
    {
      path: '/admin-statistics',
      name: 'AdminStatistics',
      component: AdminStatisticsView,
      meta: { requiresAuth: true, requiresRole: 'ADMIN' },
    },
    {
      path: '/admin-users',
      name: 'AdminUsers',
      component: AdminUsersView,
      meta: { requiresAuth: true, requiresRole: 'ADMIN' },
    },
    {
      path: '/admin-documents',
      name: 'AdminDocuments',
      component: AdminDocumentsView,
      meta: { requiresAuth: true, requiresRole: 'ADMIN' },
    },
    {
      path: '/company-dashboard',
      name: 'CompanyDashboard',
      component: CompanyDashboard,
      meta: { requiresAuth: true, requiresRole: 'COMPANY' },
    },
    {
      path: '/company-dashboard/manage-offers',
      name: 'ManageOffers',
      component: ManageOffersView,
      meta: { requiresAuth: true, requiresRole: 'COMPANY' },
    },
    {
      path: '/company-dashboard/candidates',
      name: 'CandidateTracking',
      component: CandidateTrackingView,
      meta: { requiresAuth: true, requiresRole: 'COMPANY' },
    },
    {
      path: '/company-dashboard/profile',
      name: 'CompanyProfile',
      component: CompanyProfileView,
      meta: { requiresAuth: true, requiresRole: 'COMPANY' },
    },
  ],
})

const getDashboardByRole = (role) => {
  const normalizedRole = String(role || '').toUpperCase()

  if (normalizedRole === 'STUDENT') return '/dashboard'
  if (normalizedRole === 'ADMIN') return '/admin-dashboard'
  if (normalizedRole === 'COMPANY') return '/company-dashboard'
  return '/'
}

// Navigation guard for auth + role based redirects
router.beforeEach((to, from, next) => {
  const token = tokenService.getToken()
  const user = tokenService.getUser()
  const userRole = String(user?.role || '').toUpperCase()
  const isSwitchAccount = to.query?.switch === '1'

  // If authenticated user opens auth pages, send them to their dashboard
  if (token && (to.path === '/login' || to.path === '/signup') && !isSwitchAccount) {
    next(getDashboardByRole(userRole))
    return
  }

  if (to.meta.requiresAuth && !token) {
    next('/login')
    return
  }

  if (to.meta.requiresRole && userRole !== to.meta.requiresRole) {
    next(getDashboardByRole(userRole))
    return
  }

  next()
})

export default router
