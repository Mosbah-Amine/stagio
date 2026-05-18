<template>
  <Transition name="apply-modal-fade">
    <div v-if="modelValue" class="apply-modal-overlay" @click="close">
      <div
        class="apply-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Apply for Internship"
        @click.stop
      >
        <header class="apply-modal-header">
          <h2>Apply for Internship</h2>
          <button type="button" class="close-btn" aria-label="Close" @click="close">✕</button>
        </header>

        <section class="offer-card" v-if="internship">
          <h3>{{ internship.title }}</h3>
          <p class="company">{{ internship.company }}</p>
          <div class="pill-row">
            <span class="pill">📍 {{ internship.city }}</span>
            <span class="pill">
              📅
              <span v-if="internship.startDate && internship.endDate">
                {{ (internship.startDate || '').split('T')[0] }} – {{ (internship.endDate || '').split('T')[0] }}
              </span>
              <span v-else>
                🕐 {{ internship.duration }} months
              </span>
            </span>
          </div>
        </section>

        <section class="checklist">
          <div class="check-row">
            <div class="left-side">
              <div class="icon-box">📄</div>
              <div>
                <p class="label">Your CV will be shared</p>
                <p class="sub">From your Stag.io profile</p>
              </div>
            </div>
            <span class="ok">✓</span>
          </div>

          <div class="check-row">
            <div class="left-side">
              <div class="icon-box">✉</div>
              <div>
                <p class="label">Email notification enabled</p>
                <p class="sub">You'll be notified of updates</p>
              </div>
            </div>
            <span class="ok">✓</span>
          </div>
        </section>

        <p class="consent">
          By applying, you agree to share your profile information with
          {{ internship?.company || 'this company' }}.
        </p>

        <footer class="actions">
          <button type="button" class="cancel-btn" @click="close" :disabled="loading">
            Cancel
          </button>
          <button type="button" class="confirm-btn" @click="confirm" :disabled="loading">
            {{ loading ? 'Submitting...' : 'Confirm Application' }}
          </button>
        </footer>
      </div>
    </div>
  </Transition>
</template>

<script setup>
defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  internship: {
    type: Object,
    default: null,
  },
  loading: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue', 'confirm'])

const close = () => emit('update:modelValue', false)
const confirm = () => emit('confirm')
</script>

<style scoped>
.apply-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 1rem;
}

.apply-modal {
  width: min(420px, 100%);
  background: #ffffff;
  border-radius: 14px;
  box-shadow: 0 18px 42px rgba(15, 23, 42, 0.25);
  padding: 1rem;
}

.apply-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.9rem;
}

.apply-modal-header h2 {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 800;
  color: #0f172a;
}

.close-btn {
  border: none;
  background: transparent;
  color: #94a3b8;
  font-size: 1rem;
  cursor: pointer;
}

.offer-card {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 0.85rem;
  margin-bottom: 0.85rem;
}

.offer-card h3 {
  margin: 0;
  font-size: 0.96rem;
  font-weight: 700;
  color: #111827;
}

.company {
  margin: 0.2rem 0 0.55rem;
  color: #6b7280;
  font-size: 0.84rem;
}

.pill-row {
  display: flex;
  gap: 0.45rem;
}

.pill {
  background: #eef2f7;
  color: #4b5563;
  border-radius: 999px;
  padding: 0.22rem 0.55rem;
  font-size: 0.76rem;
}

.checklist {
  display: grid;
  gap: 0.55rem;
}

.check-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 1px solid #edf1f5;
  border-radius: 10px;
  padding: 0.6rem;
}

.left-side {
  display: flex;
  gap: 0.55rem;
  align-items: center;
}

.icon-box {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: #d9f3f0;
  display: grid;
  place-items: center;
  font-size: 0.9rem;
}

.label {
  margin: 0;
  font-size: 0.84rem;
  font-weight: 700;
  color: #0f172a;
}

.sub {
  margin: 0.15rem 0 0;
  color: #6b7280;
  font-size: 0.75rem;
}

.ok {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #1a9e5c;
  color: #ffffff;
  font-size: 0.8rem;
  display: grid;
  place-items: center;
  font-weight: 800;
}

.consent {
  margin: 0.75rem 0;
  color: #6b7280;
  font-size: 0.76rem;
  line-height: 1.45;
}

.actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.6rem;
}

.cancel-btn,
.confirm-btn {
  border-radius: 10px;
  padding: 0.58rem 0.7rem;
  font-weight: 700;
  font-size: 0.84rem;
  cursor: pointer;
}

.cancel-btn {
  border: 1px solid #d1d5db;
  background: #ffffff;
  color: #4b5563;
}

.confirm-btn {
  border: 1px solid #1a9e5c;
  background: #1a9e5c;
  color: #ffffff;
}

.cancel-btn:disabled,
.confirm-btn:disabled {
  opacity: 0.75;
  cursor: not-allowed;
}

.apply-modal-fade-enter-active,
.apply-modal-fade-leave-active {
  transition: opacity 0.22s ease;
}

.apply-modal-fade-enter-from,
.apply-modal-fade-leave-to {
  opacity: 0;
}
</style>
