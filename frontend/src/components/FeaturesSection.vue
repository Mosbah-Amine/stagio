<template>
  <section class="features-section">
    <div class="features-wrapper">
      <h2 class="features-title">Platform Features</h2>
      <div class="features-grid">
        <div v-for="feature in features" :key="feature.id" class="feature-card">
          <div class="feature-icon" :style="{ backgroundColor: feature.bgColor }">
            {{ feature.emoji }}
          </div>
          <h3 class="feature-name">{{ feature.name }}</h3>
          <p class="feature-desc">{{ feature.description }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'

const features = ref([
  {
    id: 1,
    emoji: '🔍',
    bgColor: '#a855f7',
    name: 'Smart Search',
    description: 'Filter internships by location, skills, and duration',
  },
  {
    id: 2,
    emoji: '📄',
    bgColor: '#f97316',
    name: 'Digital CV',
    description: 'Build and manage your professional profile',
  },
  {
    id: 3,
    emoji: '🔔',
    bgColor: '#ec4899',
    name: 'Real-time Notifications',
    description: 'Stay updated on application status',
  },
  {
    id: 4,
    emoji: '📊',
    bgColor: '#6366f1',
    name: 'Analytics',
    description: 'Track performance and insights',
  },
])
</script>

<style scoped>
.features-section {
  padding: 4rem 2rem;
  background: transparent;
}

.features-wrapper {
  max-width: 1200px;
  margin: 0 auto;
}

.features-title {
  font-size: 2.25rem;
  font-weight: 700;
  color: #0f172a;
  text-align: center;
  margin: 0 0 3rem;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 2rem;
}

.feature-card {
  background: white;
  border-radius: 14px;
  padding: 2rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  text-align: center;
  transition: all 0.3s ease;
}

.feature-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
}

.feature-icon {
  width: 70px;
  height: 70px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  margin: 0 auto 1.5rem;
}

.feature-name {
  font-size: 1.25rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 0.75rem;
}

.feature-desc {
  font-size: 0.95rem;
  color: #64748b;
  margin: 0;
  line-height: 1.5;
  font-weight: 400;
}

@media (max-width: 768px) {
  .features-section {
    padding: 3rem 1.5rem;
  }

  .features-title {
    font-size: 1.75rem;
    margin-bottom: 2rem;
  }

  .features-grid {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }

  .feature-card {
    padding: 1.5rem;
  }
}
</style>
