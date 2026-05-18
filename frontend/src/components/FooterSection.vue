<template>
  <footer class="footer">
    <div class="footer-container">
      <div class="footer-left">
        <img src="/logo.png" alt="Stag.io Logo" class="footer-logo-icon" />
        <span class="footer-logo-text">Stag.io</span>
      </div>
      <div class="footer-right">
        <p class="footer-text">© 2025 Stag.io. All rights reserved.</p>
      </div>
    </div>
  </footer>
</template>

<script setup></script>

<style scoped>
.footer {
  background: transparent;
  border-top: 1px solid #e5e7eb;
  padding: 2rem;
}

.footer-container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.footer-left {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.footer-logo-icon {
  height: 1.5rem;
  width: auto;
}

.footer-logo-text {
  font-size: 1rem;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.5px;
}

.footer-right {
  display: flex;
  align-items: center;
}

.footer-text {
  font-size: 0.95rem;
  color: #64748b;
  margin: 0;
  font-weight: 400;
}

@media (max-width: 768px) {
  .footer-container {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }

  .footer-text {
    font-size: 0.875rem;
  }
}
</style>
