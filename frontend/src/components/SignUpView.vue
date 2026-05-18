<template>
  <div class="signup-page">
    <!-- Left Panel -->
    <div class="left-panel">
      <div class="geometric-shapes">
        <div class="hexagon hex-1"></div>
        <div class="hexagon hex-2"></div>
        <div class="hexagon hex-3"></div>
      </div>

      <div class="left-content">
        <div class="logo-section">
          <img src="/logo.png" alt="Stag.io Logo" class="logo-icon" />
          <span class="logo-text">Stag.io</span>
        </div>

        <div class="main-content">
          <h1 class="left-heading">Connect Talent with Opportunity</h1>
          <p class="left-subtitle">
            The modern platform bridging students and companies for meaningful internship
            experiences across Algeria.
          </p>

          <div class="features-list">
            <div class="feature-item">
              <div class="feature-icon">🔍</div>
              <span>Smart internship matching</span>
            </div>
            <div class="feature-item">
              <div class="feature-icon">📄</div>
              <span>Digital CV & profile management</span>
            </div>
            <div class="feature-item">
              <div class="feature-icon">🛡️</div>
              <span>Secure & verified accounts</span>
            </div>
          </div>
        </div>

        <div class="copyright">© 2025 Stag.io. All rights reserved.</div>
      </div>
    </div>

    <!-- Right Panel -->
    <div class="right-panel">
      <div class="form-wrapper">
        <!-- Role Toggle -->
        <div class="role-toggle">
          <button
            class="role-btn"
            :class="{ active: selectedRole === 'student' }"
            @click="selectedRole = 'student'"
          >
            <span class="role-icon">👤</span> Student
          </button>
          <button
            class="role-btn"
            :class="{ active: selectedRole === 'company' }"
            @click="selectedRole = 'company'"
          >
            <span class="role-icon">🏢</span> Company
          </button>
        </div>

        <!-- Form Title -->
        <div class="form-header">
          <h2 class="form-title">Create your account</h2>
          <p class="form-subtitle">
            {{
              selectedRole === 'student'
                ? 'Register as a student to get started'
                : 'Register as a company to get started'
            }}
          </p>
        </div>

        <!-- Sign Up Form -->
        <form class="signup-form" @submit.prevent="handleSignUp">
          <!-- Full Name / Company Name -->
          <div class="form-group">
            <label class="form-label">
              {{ selectedRole === 'student' ? 'Full Name' : 'Company Name' }}
            </label>
            <div class="input-wrapper">
              <span class="input-icon">{{ selectedRole === 'student' ? '👤' : '🏢' }}</span>
              <input
                v-model="formData.name"
                type="text"
                class="form-input"
                :placeholder="selectedRole === 'student' ? 'Ahmed Saidi' : 'TechCorp Algeria'"
                required
              />
            </div>
          </div>

          <!-- Email Field -->
          <div class="form-group">
            <label class="form-label">
              {{ selectedRole === 'student' ? 'Student Email' : 'Company Email' }}
            </label>
            <div class="input-wrapper">
              <span class="input-icon">📧</span>
              <input
                v-model="formData.email"
                type="email"
                class="form-input"
                :placeholder="
                  selectedRole === 'student' ? 'name@university.dz' : 'contact@company.dz'
                "
                required
              />
            </div>
            <p v-if="selectedRole === 'student'" class="input-hint">
              Use your university email address
            </p>
            <p v-else class="input-hint">Use your company email address</p>
          </div>

          <!-- Password Field -->
          <div class="form-group">
            <label class="form-label">Password</label>
            <div class="input-wrapper">
              <span class="input-icon">🔒</span>
              <input
                v-model="formData.password"
                :type="showPassword ? 'text' : 'password'"
                class="form-input"
                placeholder="Min. 8 characters"
                required
                minlength="8"
              />
              <button type="button" class="toggle-password" @click="showPassword = !showPassword">
                {{ showPassword ? '👁️' : '👁️‍🗨️' }}
              </button>
            </div>
          </div>

          <!-- Confirm Password Field -->
          <div class="form-group">
            <label class="form-label">Confirm Password</label>
            <div class="input-wrapper">
              <span class="input-icon">🔒</span>
              <input
                v-model="formData.confirmPassword"
                :type="showConfirmPassword ? 'text' : 'password'"
                class="form-input"
                placeholder="Re-enter your password"
                required
              />
              <button
                type="button"
                class="toggle-password"
                @click="showConfirmPassword = !showConfirmPassword"
              >
                {{ showConfirmPassword ? '👁️' : '👁️‍🗨️' }}
              </button>
            </div>
          </div>

          <!-- Terms Agreement -->
          <div class="form-group">
            <label class="checkbox-label">
              <input v-model="formData.agreeTerms" type="checkbox" required />
              <span>
                I agree to the <a href="#" class="link">Terms of Service</a> and
                <a href="#" class="link">Privacy Policy</a>
              </span>
            </label>
          </div>

          <!-- Error Message -->
          <div v-if="errorMessage" class="error-message">
            {{ errorMessage }}
          </div>

          <!-- Create Account Button -->
          <button type="submit" class="btn-signup" :disabled="isLoading">
            {{ isLoading ? 'Creating Account...' : 'Create Account' }}
          </button>

          <!-- Divider -->
          <div class="divider">
            <span>OR CONTINUE WITH</span>
          </div>

          <!-- Social Sign Up -->
          <div class="social-buttons">
            <button type="button" class="btn-social">
              <span class="social-icon">G</span>
              Google
            </button>
            <button type="button" class="btn-social">
              <span class="social-icon">in</span>
              LinkedIn
            </button>
          </div>

          <!-- Sign In Link -->
          <p class="signin-text">
            Already have an account?
            <a href="#" class="signin-link" @click.prevent="$router.push('/login')">Sign in</a>
          </p>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { authAPI, tokenService } from '../services/api'

const router = useRouter()

const selectedRole = ref('student')
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')

const formData = ref({
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  agreeTerms: false,
})

// Reset form when role changes
watch(selectedRole, () => {
  formData.value = {
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  }
  errorMessage.value = ''
})

const handleSignUp = async () => {
  errorMessage.value = ''

  // Validate passwords match
  if (formData.value.password !== formData.value.confirmPassword) {
    errorMessage.value = 'Passwords do not match!'
    return
  }

  // Validate terms agreement
  if (!formData.value.agreeTerms) {
    errorMessage.value = 'Please agree to the Terms of Service and Privacy Policy'
    return
  }

  isLoading.value = true

  try {
    const userData = {
      email: formData.value.email,
      password: formData.value.password,
      role: selectedRole.value,
      name: formData.value.name,
    }

    const response = await authAPI.register(userData)

    if (response.success) {
      // Store token and user data
      tokenService.setToken(response.data.token)
      tokenService.setUser(response.data.user)

      // Redirect based on user role
      const userRole = String(response.data.user.role || '').toUpperCase()

      if (userRole === 'STUDENT') {
        router.push('/dashboard')
      } else if (userRole === 'COMPANY') {
        router.push('/company-dashboard')
      } else {
        router.push('/')
      }
    }
  } catch (error) {
    console.error('Registration error:', error)
    errorMessage.value = error.response?.data?.message || 'Registration failed. Please try again.'
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');

.signup-page {
  display: flex;
  min-height: 100vh;
  font-family: 'DM Sans', sans-serif;
}

/* LEFT PANEL */
.left-panel {
  position: relative;
  flex: 1;
  background: #1a2035;
  color: white;
  display: flex;
  overflow: hidden;
}

.geometric-shapes {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  opacity: 0.15;
}

.hexagon {
  position: absolute;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  clip-path: polygon(30% 0%, 70% 0%, 100% 50%, 70% 100%, 30% 100%, 0% 50%);
}

.hex-1 {
  width: 300px;
  height: 300px;
  top: 10%;
  left: -5%;
  transform: rotate(15deg);
}

.hex-2 {
  width: 200px;
  height: 200px;
  top: 50%;
  right: 10%;
  transform: rotate(-20deg);
}

.hex-3 {
  width: 250px;
  height: 250px;
  bottom: 5%;
  left: 20%;
  transform: rotate(30deg);
}

.left-content {
  position: relative;
  z-index: 2;
  padding: 3rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 100%;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.logo-icon {
  height: 2rem;
  width: auto;
  filter: brightness(0) invert(1);
}

.logo-text {
  font-size: 1.5rem;
  font-weight: 700;
  color: white;
  letter-spacing: -0.5px;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  max-width: 500px;
}

.left-heading {
  font-size: 2.5rem;
  font-weight: 700;
  margin: 0 0 1.5rem 0;
  line-height: 1.2;
  color: white;
}

.left-subtitle {
  font-size: 1.125rem;
  color: #a0aec0;
  margin: 0 0 3rem 0;
  line-height: 1.6;
}

.features-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.feature-icon {
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
}

.feature-item span {
  font-size: 1rem;
  color: #e2e8f0;
}

.copyright {
  font-size: 0.875rem;
  color: #718096;
}

/* RIGHT PANEL */
.right-panel {
  flex: 1;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  overflow-y: auto;
}

.form-wrapper {
  width: 100%;
  max-width: 450px;
  padding: 1rem 0;
}

/* Role Toggle */
.role-toggle {
  display: flex;
  background: #f3f4f6;
  border-radius: 50px;
  padding: 0.25rem;
  margin-bottom: 2rem;
}

.role-btn {
  flex: 1;
  padding: 0.75rem 1.5rem;
  background: transparent;
  border: none;
  border-radius: 50px;
  font-weight: 600;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.3s ease;
  color: #64748b;
  font-family: 'DM Sans', sans-serif;
}

.role-btn.active {
  background: white;
  color: #0f172a;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.role-icon {
  margin-right: 0.5rem;
}

/* Form Header */
.form-header {
  margin-bottom: 2rem;
}

.form-title {
  font-size: 2rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 0.5rem 0;
}

.form-subtitle {
  font-size: 0.95rem;
  color: #64748b;
  margin: 0;
}

/* Form */
.signup-form {
  display: flex;
  flex-direction: column;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-label {
  display: block;
  font-weight: 600;
  color: #0f172a;
  margin-bottom: 0.5rem;
  font-size: 0.95rem;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 1rem;
  font-size: 1.25rem;
  pointer-events: none;
}

.form-input {
  width: 100%;
  padding: 0.875rem 1rem 0.875rem 3rem;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  font-size: 1rem;
  font-family: 'DM Sans', sans-serif;
  transition: all 0.3s ease;
  color: #0f172a;
}

.form-input:focus {
  outline: none;
  border-color: #0ea5a0;
}

.form-input::placeholder {
  color: #94a3b8;
}

.toggle-password {
  position: absolute;
  right: 1rem;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.25rem;
  padding: 0;
}

.input-hint {
  font-size: 0.85rem;
  color: #64748b;
  margin: 0.5rem 0 0 0;
}

/* Checkbox */
.checkbox-label {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: #475569;
  cursor: pointer;
  line-height: 1.5;
}

.checkbox-label input[type='checkbox'] {
  width: 18px;
  height: 18px;
  cursor: pointer;
  margin-top: 0.15rem;
  flex-shrink: 0;
}

.link {
  color: #0ea5a0;
  text-decoration: none;
  font-weight: 600;
}

.link:hover {
  text-decoration: underline;
}

/* Error Message */
.error-message {
  background: #fee;
  color: #c33;
  padding: 0.75rem;
  border-radius: 8px;
  font-size: 0.9rem;
  margin-bottom: 1rem;
  border: 1px solid #fcc;
}

/* Create Account Button */
.btn-signup {
  width: 100%;
  padding: 1rem;
  background: #0ea5a0;
  color: white;
  border: none;
  border-radius: 10px;
  font-weight: 700;
  font-size: 1rem;
  cursor: pointer;
  font-family: 'DM Sans', sans-serif;
  transition: all 0.3s ease;
  margin-bottom: 1.5rem;
}

.btn-signup:hover:not(:disabled) {
  background: #0d8b86;
}

.btn-signup:disabled {
  background: #94a3b8;
  cursor: not-allowed;
  opacity: 0.6;
}

/* Divider */
.divider {
  display: flex;
  align-items: center;
  text-align: center;
  margin: 1.5rem 0;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  border-bottom: 1px solid #e5e7eb;
}

.divider span {
  padding: 0 1rem;
  font-size: 0.75rem;
  color: #94a3b8;
  font-weight: 600;
  letter-spacing: 0.5px;
}

/* Social Buttons */
.social-buttons {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.btn-social {
  padding: 0.875rem;
  background: white;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  font-weight: 600;
  font-size: 0.95rem;
  cursor: pointer;
  font-family: 'DM Sans', sans-serif;
  transition: all 0.3s ease;
  color: #475569;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.btn-social:hover {
  border-color: #0ea5a0;
  background: #f0fdfa;
}

.social-icon {
  font-weight: 700;
  font-size: 1.1rem;
}

/* Sign In Link */
.signin-text {
  text-align: center;
  font-size: 0.95rem;
  color: #64748b;
  margin: 0;
}

.signin-link {
  color: #0ea5a0;
  font-weight: 700;
  text-decoration: none;
}

.signin-link:hover {
  text-decoration: underline;
}

/* Responsive */
@media (max-width: 1024px) {
  .signup-page {
    flex-direction: column;
  }

  .left-panel {
    min-height: 40vh;
  }

  .left-content {
    padding: 2rem;
  }

  .left-heading {
    font-size: 2rem;
  }

  .main-content {
    max-width: 100%;
  }

  .right-panel {
    padding: 2rem 1rem;
  }
}

@media (max-width: 640px) {
  .left-heading {
    font-size: 1.75rem;
  }

  .left-subtitle {
    font-size: 1rem;
  }

  .form-title {
    font-size: 1.75rem;
  }

  .social-buttons {
    grid-template-columns: 1fr;
  }
}
</style>
