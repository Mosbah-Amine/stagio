<template>
  <nav class="navbar">
    <div class="nav-container">
      <div class="logo-section">
        <img src="/logo.png" alt="Stag.io Logo" class="logo-icon" />
        <span class="logo-text">Stag.io</span>
      </div>
      <div class="nav-buttons">
        <button class="btn-login" @click="goToLogin">Login</button>
        <button class="btn-signup" @click="goToSignUp">Sign Up</button>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { tokenService } from '../services/api'

const router = useRouter()

const goToLogin = () => {
  tokenService.clearAuth()
  router.push({ path: '/login', query: { switch: '1' } })
}

const goToSignUp = () => {
  tokenService.clearAuth()
  router.push({ path: '/signup', query: { switch: '1' } })
}
</script>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  background: white;
  border-bottom: 1px solid #e5e7eb;
  z-index: 100;
}

.nav-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.logo-icon {
  height: 2rem;
  width: auto;
}

.logo-text {
  font-size: 1.25rem;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.5px;
}

.nav-buttons {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.btn-login {
  padding: 0.625rem 1.5rem;
  background: transparent;
  color: #222630;
  border: 2px #0f172a;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  font-family: 'DM Sans', sans-serif;
  transition: all 0.3s ease;
}

.btn-login:hover {
  background: #f3f4f6;
}

.btn-signup {
  padding: 0.625rem 1.5rem;
  background: #0ea5a0;
  color: white;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  font-family: 'DM Sans', sans-serif;
  transition: all 0.3s ease;
}

.btn-signup:hover {
  background: #0d8b86;
}

@media (max-width: 768px) {
  .nav-container {
    padding: 0.75rem 1rem;
  }

  .logo-text {
    font-size: 1rem;
  }

  .btn-login,
  .btn-signup {
    padding: 0.5rem 1rem;
    font-size: 0.875rem;
  }
}
</style>
