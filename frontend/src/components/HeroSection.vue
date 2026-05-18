<template>
  <section class="hero">
    <div class="hero-glow" aria-hidden="true"></div>
    <div class="hero-content">
      <div class="hero-badge">
        <span class="badge-dot" aria-hidden="true"></span>
        <span>Algeria's #1 Internship Platform</span>
      </div>

      <h1 class="hero-heading">
        <span class="heading-line heading-primary">Land your dream internship</span>
        <span class="heading-line heading-accent">in Algeria</span>
      </h1>

      <p class="hero-subtitle">
        AI-powered matching connects students with the right companies — and gives companies access
        to verified, skill-matched talent across all 69 wilayas.
      </p>

      <div class="stats-shell" aria-label="Platform highlights">
        <article class="stat-card">
          <h2 class="stat-value">12,400+</h2>
          <p class="stat-label">Interns placed</p>
        </article>
        <article class="stat-card">
          <h2 class="stat-value">120+</h2>
          <p class="stat-label">Partner companies</p>
        </article>
        <article class="stat-card">
          <h2 class="stat-value">94%</h2>
          <p class="stat-label">Satisfaction rate</p>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup></script>

<style scoped>
.hero {
  position: relative;
  overflow: hidden;
  background-color: #f0faf6;
  background-image:
    linear-gradient(to right, rgba(13, 31, 45, 0.06) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(13, 31, 45, 0.06) 1px, transparent 1px);
  background-size: 32px 32px;
  padding: 6.5rem 2rem;
  text-align: center;
  min-height: 68vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-content {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 780px;
  margin: 0 auto;
}

.hero-glow {
  position: absolute;
  top: -6rem;
  right: -8rem;
  width: min(44vw, 420px);
  aspect-ratio: 1;
  border-radius: 999px;
  background: radial-gradient(circle, rgba(26, 158, 92, 0.24) 0%, rgba(26, 158, 92, 0) 68%);
  pointer-events: none;
}

.hero-badge {
  width: fit-content;
  margin: 0 auto 1.5rem;
  padding: 0.45rem 0.9rem;
  border: 1px solid rgba(26, 158, 92, 0.25);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.8);
  color: #0d1f2d;
  font-size: 0.92rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.badge-dot {
  width: 0.52rem;
  height: 0.52rem;
  border-radius: 999px;
  background: #1a9e5c;
  box-shadow: 0 0 0 4px rgba(26, 158, 92, 0.16);
}

.hero-heading {
  margin: 0;
  font-size: clamp(2.15rem, 5vw, 4rem);
  font-weight: 800;
  color: #0d1f2d;
  letter-spacing: -0.04em;
  line-height: 1.1;
}

.heading-line {
  display: block;
}

.heading-accent {
  color: #1a9e5c;
}

.hero-subtitle {
  max-width: 700px;
  margin: 1.4rem auto 2.2rem;
  font-size: clamp(1.02rem, 2.2vw, 1.2rem);
  color: #5f6f7a;
  line-height: 1.6;
  font-weight: 400;
}

.stats-shell {
  background: #ffffff;
  border-radius: 1.1rem;
  box-shadow: 0 14px 35px rgba(13, 31, 45, 0.08);
  padding: 1.1rem;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.9rem;
}

.stat-card {
  border-radius: 0.9rem;
  background: rgba(240, 250, 246, 0.72);
  padding: 1rem 0.75rem;
}

.stat-value {
  margin: 0;
  font-size: clamp(1.35rem, 2.7vw, 1.9rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #0d1f2d;
}

.stat-label {
  margin: 0.35rem 0 0;
  font-size: 0.94rem;
  color: #5f6f7a;
  font-weight: 500;
}

@media (max-width: 768px) {
  .hero {
    padding: 4.6rem 1.2rem;
    min-height: auto;
    background-size: 26px 26px;
  }

  .hero-badge {
    font-size: 0.84rem;
    margin-bottom: 1.1rem;
  }

  .hero-subtitle {
    margin: 1rem auto 1.65rem;
  }

  .stats-shell {
    grid-template-columns: 1fr;
    gap: 0.75rem;
    padding: 0.85rem;
  }
}
</style>
