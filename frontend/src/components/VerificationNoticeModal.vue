<template>
  <Transition name="notice-fade">
    <div v-if="modelValue" class="notice-overlay" @click="close">
      <div class="notice-card" role="dialog" aria-modal="true" :aria-label="title" @click.stop>
        <div class="notice-icon">⚠️</div>
        <h3>{{ title }}</h3>
        <p>{{ message }}</p>
        <button type="button" class="notice-btn" @click="close">{{ buttonText }}</button>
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
  title: {
    type: String,
    default: 'Verification required',
  },
  message: {
    type: String,
    default: 'You need to be verified first.',
  },
  buttonText: {
    type: String,
    default: 'OK',
  },
})

const emit = defineEmits(['update:modelValue'])

const close = () => emit('update:modelValue', false)
</script>

<style scoped>
.notice-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  display: grid;
  place-items: center;
  padding: 1rem;
  z-index: 2500;
}

.notice-card {
  width: min(360px, 100%);
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.24);
  padding: 1.2rem;
  text-align: center;
}

.notice-icon {
  width: 48px;
  height: 48px;
  margin: 0 auto 0.85rem;
  border-radius: 50%;
  background: #fff7ed;
  display: grid;
  place-items: center;
  font-size: 1.2rem;
}

.notice-card h3 {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 800;
  color: #0f172a;
}

.notice-card p {
  margin: 0.55rem 0 1rem;
  color: #64748b;
  font-size: 0.9rem;
  line-height: 1.5;
}

.notice-btn {
  border: none;
  border-radius: 10px;
  background: #1a9e5c;
  color: #ffffff;
  padding: 0.6rem 1rem;
  font-weight: 700;
  cursor: pointer;
}

.notice-fade-enter-active,
.notice-fade-leave-active {
  transition: opacity 0.18s ease;
}

.notice-fade-enter-from,
.notice-fade-leave-to {
  opacity: 0;
}
</style>
