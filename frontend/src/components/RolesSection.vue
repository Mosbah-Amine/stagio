<template>
  <section class="how-it-works-section">
    <div class="how-it-works-container">
      <div class="how-badge">HOW IT WORKS</div>
      <h2 class="how-title">From zero to hired in 4 steps</h2>
      <p class="how-subtitle">
        Whether you're a student looking for your first internship or a company searching for fresh
        talent — the process is simple.
      </p>

      <div class="tab-toggle" role="tablist" aria-label="Choose user type">
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'student'"
          class="tab-option"
          :class="{ active: activeTab === 'student' }"
          @click="activeTab = 'student'"
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M15 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <circle cx="9" cy="7" r="4" stroke="currentColor" stroke-width="1.8" />
            <path
              d="M19 8v6M16 11h6"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <span>I'm a Student</span>
        </button>

        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'company'"
          class="tab-option"
          :class="{ active: activeTab === 'company' }"
          @click="activeTab = 'company'"
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M3 21h18M4 21V6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v15"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M8 9h.01M12 9h.01M16 9h.01M8 13h.01M12 13h.01M16 13h.01"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <span>I'm a Company</span>
        </button>
      </div>

      <Transition name="steps-fade" mode="out-in">
        <div class="steps-flow" :key="activeTab">
          <template v-for="(step, index) in currentSteps" :key="step.id">
            <article class="step-card">
              <div class="step-icon-box" :style="{ borderColor: step.color, color: step.color }">
                <span class="step-number" :style="{ borderColor: step.color, color: step.color }">
                  {{ step.id }}
                </span>

                <svg
                  v-if="step.icon === 'userPlus'"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M15 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <circle cx="9" cy="7" r="4" stroke="currentColor" stroke-width="1.8" />
                  <path
                    d="M19 8v6M16 11h6"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>

                <svg
                  v-else-if="step.icon === 'document'"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <path
                    d="M14 2v5h5M9 13h6M9 17h6"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>

                <svg
                  v-else-if="step.icon === 'searchUser'"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="10" cy="8" r="3" stroke="currentColor" stroke-width="1.8" />
                  <path
                    d="M5 17a5 5 0 0 1 10 0M15.5 15.5l4.5 4.5"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>

                <svg
                  v-else-if="step.icon === 'trophy'"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M8 3h8v3a4 4 0 0 1-8 0zM12 10v4M9 20h6M7 14a4 4 0 0 1-4-4V7h5M17 14a4 4 0 0 0 4-4V7h-5"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>

                <svg
                  v-else-if="step.icon === 'building'"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 21h18M4 21V6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v15"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <path
                    d="M8 9h.01M12 9h.01M16 9h.01M8 13h.01M12 13h.01M16 13h.01"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>

                <svg
                  v-else-if="step.icon === 'briefcase'"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 7h18v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <path
                    d="M3 12h18"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                  />
                </svg>

                <svg
                  v-else-if="step.icon === 'group'"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="8" cy="9" r="3" stroke="currentColor" stroke-width="1.8" />
                  <circle cx="16" cy="9" r="3" stroke="currentColor" stroke-width="1.8" />
                  <path
                    d="M3.5 19a4.5 4.5 0 0 1 9 0M11.5 19a4.5 4.5 0 0 1 9 0"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>

                <svg v-else viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="8" r="3" stroke="currentColor" stroke-width="1.8" />
                  <path
                    d="M4 13h4l2 7h4l2-7h4M8 13V8m8 5V8"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <path
                    d="M12 5l1 2h2l-1.6 1.2.6 2-2-1.2L10 10l.6-2L9 7h2z"
                    stroke="currentColor"
                    stroke-width="1.2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </div>

              <h3 class="step-title">{{ step.title }}</h3>
              <p class="step-description">{{ step.description }}</p>
            </article>

            <span v-if="index < currentSteps.length - 1" class="step-arrow" aria-hidden="true"
              >›</span
            >
          </template>
        </div>
      </Transition>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'

const activeTab = ref('student')

const stepsByTab = {
  student: [
    {
      id: '01',
      icon: 'userPlus',
      color: '#1a9e5c',
      title: 'Create your account',
      description:
        'Sign up in under 2 minutes. A guided onboarding wizard walks you through building your profile, picking skills, and setting your preferences — all before you hit the dashboard.',
    },
    {
      id: '02',
      icon: 'document',
      color: '#00bcd4',
      title: 'Build your profile',
      description:
        'Add your education, skills, projects, and upload your CV. The profile completion tracker tells you exactly what to add — companies see this with every application.',
    },
    {
      id: '03',
      icon: 'searchUser',
      color: '#f59e0b',
      title: 'Get matched & apply',
      description:
        'Browse AI-recommended internships matched to your skills. Save favourites, compare companies side-by-side, and apply with your full profile in a single click.',
    },
    {
      id: '04',
      icon: 'trophy',
      color: '#ef4444',
      title: 'Track & get hired',
      description:
        'Track your application through a 6-stage visual timeline. Book your interview slot directly, receive your acceptance, and download your official completion certificate.',
    },
  ],
  company: [
    {
      id: '01',
      icon: 'building',
      color: '#1a9e5c',
      title: 'Register your company',
      description:
        'Create a company profile with your industry, size, location, perks, and culture. Apply for the verified badge to build instant trust with student applicants.',
    },
    {
      id: '02',
      icon: 'briefcase',
      color: '#00bcd4',
      title: 'Post internship offers',
      description:
        'Create detailed offers with skills, salary ranges, deadlines and type (remote/hybrid/on-site). Our AI immediately surfaces them to the best-matched students.',
    },
    {
      id: '03',
      icon: 'group',
      color: '#f59e0b',
      title: 'Review & schedule',
      description:
        'Browse your applicant pipeline, filter by skills, view full profiles and CVs. Set interview time slots and students self-book — no back-and-forth emails needed.',
    },
    {
      id: '04',
      icon: 'medal',
      color: '#7c3aed',
      title: 'Hire & earn reviews',
      description:
        'Accept your top candidate, update their status — the platform auto-notifies them. After the internship, they leave a public review that builds your reputation for future hiring.',
    },
  ],
}

const currentSteps = computed(() => stepsByTab[activeTab.value])
</script>

<style scoped>
.how-it-works-section {
  padding: 5.2rem 1.5rem;
  background: #ffffff;
}

.how-it-works-container {
  max-width: 1100px;
  margin: 0 auto;
  text-align: center;
}

.how-badge {
  width: fit-content;
  margin: 0 auto 1rem;
  border: 1px solid #1a9e5c;
  border-radius: 999px;
  padding: 0.38rem 0.9rem;
  font-size: 0.79rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #1a9e5c;
}

.how-title {
  margin: 0;
  color: #0d1f2d;
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: 800;
  letter-spacing: -0.03em;
}

.how-subtitle {
  margin: 1rem auto 2rem;
  max-width: 760px;
  color: #667985;
  line-height: 1.65;
  font-size: clamp(1rem, 1.8vw, 1.15rem);
}

.tab-toggle {
  width: fit-content;
  margin: 0 auto 2.4rem;
  background: #f2f4f6;
  border-radius: 999px;
  padding: 0.28rem;
  display: inline-flex;
  gap: 0.2rem;
}

.tab-option {
  border: none;
  background: transparent;
  border-radius: 999px;
  padding: 0.72rem 1.1rem;
  color: #6b7280;
  font-weight: 600;
  font-size: 0.95rem;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  cursor: pointer;
  transition: all 0.25s ease;
}

.tab-option svg {
  width: 1rem;
  height: 1rem;
}

.tab-option.active {
  background: #1a9e5c;
  color: #ffffff;
}

.steps-flow {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 0.9rem;
}

.step-card {
  flex: 1 1 0;
  max-width: 250px;
  text-align: center;
}

.step-icon-box {
  position: relative;
  width: 86px;
  height: 86px;
  margin: 0 auto 1rem;
  border: 2px solid;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.step-icon-box svg {
  width: 38px;
  height: 38px;
}

.step-number {
  position: absolute;
  top: -10px;
  right: -10px;
  width: 26px;
  height: 26px;
  border-radius: 999px;
  border: 1.5px solid;
  background: #ffffff;
  font-size: 0.72rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.step-title {
  margin: 0 0 0.65rem;
  font-size: 1.1rem;
  line-height: 1.35;
  color: #0d1f2d;
  font-weight: 700;
}

.step-description {
  margin: 0;
  color: #6a7783;
  line-height: 1.55;
  font-size: 0.95rem;
  min-height: 8.8em;
}

.step-link {
  display: inline-block;
  margin-top: 0.85rem;
  font-size: 0.95rem;
  font-weight: 700;
  text-decoration: none;
}

.step-arrow {
  margin-top: 1.8rem;
  color: #c2c9d0;
  font-size: 2rem;
  line-height: 1;
  user-select: none;
}

.steps-fade-enter-active,
.steps-fade-leave-active {
  transition:
    opacity 0.22s ease,
    transform 0.22s ease;
}

.steps-fade-enter-from,
.steps-fade-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (max-width: 768px) {
  .how-it-works-section {
    padding: 4rem 1rem;
  }

  .tab-toggle {
    width: 100%;
    max-width: 380px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    margin-bottom: 1.7rem;
  }

  .tab-option {
    justify-content: center;
    padding: 0.64rem 0.55rem;
    font-size: 0.9rem;
  }

  .steps-flow {
    flex-direction: column;
    align-items: center;
    gap: 1.5rem;
  }

  .step-card {
    max-width: 480px;
  }

  .step-description {
    min-height: 0;
  }

  .step-arrow {
    display: none;
  }
}
</style>
