<template>
  <section class="spotlight-section">
    <div class="spotlight-container">
      <div class="spotlight-badge">
        <span class="badge-dot" aria-hidden="true"></span>
        <span>COMPANY SPOTLIGHT</span>
      </div>

      <h2 class="spotlight-title">Top Companies Hiring Right Now</h2>
      <p class="spotlight-subtitle">
        Verified, high-rated companies actively posting internship opportunities — hover any card to
        pause and explore.
      </p>
    </div>

    <div class="rows-shell">
      <div class="marquee-row">
        <div class="marquee-track track-left">
          <article
            v-for="(company, index) in rowOneLoop"
            :key="`r1-${company.name}-${index}`"
            class="company-card"
          >
            <header class="card-header">
              <div class="avatar" :style="{ backgroundColor: company.avatarColor }">
                {{ company.initials }}
              </div>
              <div class="company-headline">
                <div class="company-name-row">
                  <h3 class="company-name">{{ company.name }}</h3>
                  <span class="verified-icon" aria-label="Verified company">
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M12 3l6 2v5c0 4.2-2.6 8-6 10-3.4-2-6-5.8-6-10V5z"
                        stroke="currentColor"
                        stroke-width="1.6"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                      <path
                        d="M8.5 12.2l2.2 2.2 4.8-4.8"
                        stroke="currentColor"
                        stroke-width="1.8"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                    </svg>
                  </span>
                </div>
                <p class="industry">{{ company.industry }}</p>
              </div>
            </header>

            <div class="meta-row">
              <span class="meta-item">🏢 {{ company.openPositions }}</span>
              <span class="meta-item">📍 {{ company.city }}</span>
            </div>

            <div class="tags-row">
              <span v-for="tag in company.tags" :key="`${company.name}-${tag}`" class="tag">{{
                tag
              }}</span>
            </div>

            <hr class="divider" />

            <p class="latest-label">LATEST OFFER</p>
            <p class="latest-offer">
              <span class="offer-dot" aria-hidden="true"></span>
              {{ company.offer }}
            </p>
          </article>
        </div>
      </div>

      <div class="marquee-row">
        <div class="marquee-track track-right">
          <article
            v-for="(company, index) in rowTwoLoop"
            :key="`r2-${company.name}-${index}`"
            class="company-card"
          >
            <header class="card-header">
              <div class="avatar" :style="{ backgroundColor: company.avatarColor }">
                {{ company.initials }}
              </div>
              <div class="company-headline">
                <div class="company-name-row">
                  <h3 class="company-name">{{ company.name }}</h3>
                  <span class="verified-icon" aria-label="Verified company">
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M12 3l6 2v5c0 4.2-2.6 8-6 10-3.4-2-6-5.8-6-10V5z"
                        stroke="currentColor"
                        stroke-width="1.6"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                      <path
                        d="M8.5 12.2l2.2 2.2 4.8-4.8"
                        stroke="currentColor"
                        stroke-width="1.8"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                    </svg>
                  </span>
                </div>
                <p class="industry">{{ company.industry }}</p>
              </div>
            </header>

            <div class="meta-row">
              <span class="meta-item">🏢 {{ company.openPositions }}</span>
              <span class="meta-item">📍 {{ company.city }}</span>
            </div>

            <div class="tags-row">
              <span v-for="tag in company.tags" :key="`${company.name}-${tag}`" class="tag">{{
                tag
              }}</span>
            </div>

            <hr class="divider" />

            <p class="latest-label">LATEST OFFER</p>
            <p class="latest-offer">
              <span class="offer-dot" aria-hidden="true"></span>
              {{ company.offer }}
            </p>
          </article>
        </div>
      </div>
    </div>

    <div class="spotlight-footer-stats" aria-label="Company spotlight platform stats">
      <span class="footer-stat">🏢 9 verified companies</span>
      <span class="footer-divider" aria-hidden="true">|</span>
      <span class="footer-stat">🏢 24+ active internship offers</span>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'

const rowOne = [
  {
    name: 'AppVenture Labs',
    industry: 'Mobile Development',
    openPositions: '1 open',
    city: 'Blida',
    tags: ['React Native', 'Firebase', 'JavaScript'],
    offer: 'Mobile Developer Intern',
    initials: 'AL',
    avatarColor: '#f59e0b',
  },
  {
    name: 'SecureNet Algeria',
    industry: 'Cybersecurity',
    openPositions: '2 open',
    city: 'Annaba',
    tags: ['Penetration Testing', 'SIEM', 'Network Security'],
    offer: 'Cybersecurity Intern',
    initials: 'SA',
    avatarColor: '#ef4444',
  },
  {
    name: 'WebForge Studio',
    industry: 'Web Development',
    openPositions: '1 open',
    city: 'Oran',
    tags: ['React', 'Node.js', 'MongoDB'],
    offer: 'Full Stack Developer Intern',
    initials: 'WS',
    avatarColor: '#0d9488',
  },
  {
    name: 'DeepMind Algeria',
    industry: 'Artificial Intelligence',
    openPositions: '2 open',
    city: 'Algiers',
    tags: ['Python', 'TensorFlow', 'NLP'],
    offer: 'AI Research Intern',
    initials: 'DA',
    avatarColor: '#7c3aed',
  },
  {
    name: 'InfraCore Technologies',
    industry: 'DevOps & Infrastructure',
    openPositions: '1 open',
    city: 'Sétif',
    tags: ['Linux', 'CI/CD', 'AWS'],
    offer: 'DevOps Intern',
    initials: 'IT',
    avatarColor: '#374151',
  },
  {
    name: 'TechCorp Algeria',
    industry: 'Software & Technology',
    openPositions: '3 open',
    city: 'Algiers',
    tags: ['React', 'Node.js', 'TypeScript'],
    offer: 'Frontend Developer Intern',
    initials: 'TA',
    avatarColor: '#1a9e5c',
  },
  {
    name: 'DataSoft Solutions',
    industry: 'Data & AI',
    openPositions: '2 open',
    city: 'Oran',
    tags: ['Python', 'Pandas', 'SQL'],
    offer: 'Data Analyst Intern',
    initials: 'DS',
    avatarColor: '#2563eb',
  },
]

const rowTwo = [
  {
    name: 'TechCorp Algeria',
    industry: 'Software & Technology',
    openPositions: '3 open',
    city: 'Algiers',
    tags: ['React', 'Node.js', 'TypeScript'],
    offer: 'Frontend Developer Intern',
    initials: 'TA',
    avatarColor: '#1a9e5c',
  },
  {
    name: 'InfraCore Technologies',
    industry: 'DevOps & Infrastructure',
    openPositions: '1 open',
    city: 'Sétif',
    tags: ['Linux', 'CI/CD', 'AWS'],
    offer: 'DevOps Intern',
    initials: 'IT',
    avatarColor: '#374151',
  },
  {
    name: 'DataSoft Solutions',
    industry: 'Data & AI',
    openPositions: '2 open',
    city: 'Oran',
    tags: ['Python', 'Pandas', 'SQL'],
    offer: 'Data Analyst Intern',
    initials: 'DS',
    avatarColor: '#2563eb',
  },
  {
    name: 'AppVenture Labs',
    industry: 'Mobile Development',
    openPositions: '1 open',
    city: 'Blida',
    tags: ['React Native', 'Firebase', 'JavaScript'],
    offer: 'Mobile Developer Intern',
    initials: 'AL',
    avatarColor: '#f59e0b',
  },
  {
    name: 'DeepMind Algeria',
    industry: 'Artificial Intelligence',
    openPositions: '2 open',
    city: 'Algiers',
    tags: ['Python', 'TensorFlow', 'NLP'],
    offer: 'AI Research Intern',
    initials: 'DA',
    avatarColor: '#7c3aed',
  },
  {
    name: 'WebForge Studio',
    industry: 'Web Development',
    openPositions: '1 open',
    city: 'Oran',
    tags: ['React', 'Node.js', 'MongoDB'],
    offer: 'Full Stack Developer Intern',
    initials: 'WS',
    avatarColor: '#0d9488',
  },
  {
    name: 'SecureNet Algeria',
    industry: 'Cybersecurity',
    openPositions: '2 open',
    city: 'Annaba',
    tags: ['Penetration Testing', 'SIEM', 'Network Security'],
    offer: 'Cybersecurity Intern',
    initials: 'SA',
    avatarColor: '#ef4444',
  },
]

const rowOneLoop = computed(() => [...rowOne, ...rowOne])
const rowTwoLoop = computed(() => [...rowTwo, ...rowTwo])
</script>

<style scoped>
.spotlight-section {
  background: #0d1117;
  padding: 5rem 0 3rem;
  overflow: hidden;
}

.spotlight-container {
  max-width: 1100px;
  margin: 0 auto;
  text-align: center;
  padding: 0 1.5rem;
}

.spotlight-badge {
  width: fit-content;
  margin: 0 auto 1rem;
  display: inline-flex;
  align-items: center;
  gap: 0.48rem;
  padding: 0.42rem 0.92rem;
  border: 1px solid rgba(26, 158, 92, 0.6);
  border-radius: 999px;
  color: #a7f3d0;
  background: rgba(13, 17, 23, 0.65);
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.06em;
}

.badge-dot {
  width: 0.48rem;
  height: 0.48rem;
  border-radius: 999px;
  background: #1a9e5c;
}

.spotlight-title {
  margin: 0;
  color: #ffffff;
  font-size: clamp(2rem, 4vw, 3rem);
  letter-spacing: -0.03em;
  font-weight: 800;
}

.spotlight-subtitle {
  margin: 1rem auto 2.25rem;
  max-width: 760px;
  color: #8b949e;
  line-height: 1.65;
  font-size: clamp(1rem, 1.8vw, 1.12rem);
}

.rows-shell {
  display: grid;
  gap: 1rem;
}

.marquee-row {
  width: 100vw;
  margin-left: calc(50% - 50vw);
  overflow: hidden;
}

.marquee-track {
  width: max-content;
  display: flex;
  gap: 1rem;
  padding: 0.35rem 0.5rem;
}

.track-left {
  animation: loop-left 34s linear infinite;
}

.track-right {
  animation: loop-right 36s linear infinite;
}

.marquee-row:hover .marquee-track {
  animation-play-state: paused;
}

.company-card {
  width: 260px;
  background: #161b22;
  border: 1px solid #27313d;
  border-radius: 16px;
  padding: 0.95rem;
  text-align: left;
  flex: 0 0 auto;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.8rem;
}

.avatar {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  color: #ffffff;
  font-size: 1rem;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.company-headline {
  min-width: 0;
}

.company-name-row {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  width: 100%;
}

.company-name {
  margin: 0;
  color: #f0f6fc;
  font-size: 0.95rem;
  font-weight: 700;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.verified-icon {
  color: #60a5fa;
  width: 0.9rem;
  height: 0.9rem;
  display: inline-flex;
  flex-shrink: 0;
}

.verified-icon svg {
  width: 100%;
  height: 100%;
}

.industry {
  margin: 0.2rem 0 0;
  color: #8b949e;
  font-size: 0.82rem;
}

.meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 0.9rem;
  margin-bottom: 0.75rem;
}

.meta-item {
  color: #8b949e;
  font-size: 0.8rem;
}

.tags-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.tag {
  background: #0f141b;
  border: 1px solid #232d38;
  color: #9aa7b5;
  border-radius: 999px;
  padding: 0.2rem 0.52rem;
  font-size: 0.74rem;
  line-height: 1.25;
}

.divider {
  border: none;
  border-top: 1px solid #27313d;
  margin: 0.75rem 0;
}

.latest-label {
  margin: 0;
  color: #7b8793;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.09em;
}

.latest-offer {
  margin: 0.35rem 0 0;
  color: #1a9e5c;
  font-size: 0.85rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 0.36rem;
}

.offer-dot {
  width: 0.38rem;
  height: 0.38rem;
  border-radius: 999px;
  background: #1a9e5c;
}

.spotlight-footer-stats {
  max-width: 1100px;
  margin: 2rem auto 0;
  padding: 0 1.5rem;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.75rem;
  color: #8b949e;
  font-size: 0.95rem;
  flex-wrap: wrap;
}

.footer-divider {
  color: #4b5563;
}

@keyframes loop-left {
  from {
    transform: translateX(0);
  }

  to {
    transform: translateX(calc(-50% - 0.5rem));
  }
}

@keyframes loop-right {
  from {
    transform: translateX(calc(-50% - 0.5rem));
  }

  to {
    transform: translateX(0);
  }
}

@media (max-width: 768px) {
  .spotlight-section {
    padding: 4rem 0 2.4rem;
  }

  .spotlight-subtitle {
    margin-bottom: 1.6rem;
  }

  .rows-shell {
    gap: 0.85rem;
  }

  .company-card {
    width: 240px;
  }

  .spotlight-footer-stats {
    margin-top: 1.4rem;
    font-size: 0.88rem;
    gap: 0.5rem;
  }
}
</style>
