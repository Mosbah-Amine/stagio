<template>
  <Transition name="modal-fade">
    <div v-if="modelValue && canOpenForm" class="modal-overlay" @click="close">
      <div
        class="modal-card"
        role="dialog"
        aria-modal="true"
        aria-label="Create New Offer"
        @click.stop
      >
        <header class="modal-header">
          <h2>Create New Offer</h2>
          <button type="button" class="close-btn" aria-label="Close" @click="close">✕</button>
        </header>

        <div class="modal-body">
          <div class="field-group">
            <label>Job Title <span class="required">*</span></label>
            <input
              v-model="form.jobTitle"
              type="text"
              placeholder="e.g. Frontend Developer Intern"
              :class="{ error: errors.jobTitle }"
            />
            <p v-if="errors.jobTitle" class="error-text">{{ errors.jobTitle }}</p>
          </div>

          <div class="field-group">
            <label>Description <span class="required">*</span></label>
            <textarea
              v-model="form.description"
              rows="5"
              placeholder="Describe the role, responsibilities and expectations..."
              :class="{ error: errors.description }"
            ></textarea>
            <p v-if="errors.description" class="error-text">{{ errors.description }}</p>
          </div>

          <div class="two-col">
            <div class="field-group">
              <label>Location</label>
              <select v-model="form.location">
                <option v-for="wilaya in wilayas" :key="wilaya" :value="wilaya">
                  {{ wilaya }}
                </option>
              </select>
            </div>
            <div class="field-group">
              <label>Type</label>
              <select v-model="form.type">
                <option>On-site</option>
                <option>Hybrid</option>
                <option>Remote</option>
              </select>
            </div>
          </div>

          <div class="two-col">
            <div class="field-group">
              <label>Start Date</label>
              <input
                v-model="form.startDate"
                type="date"
              />
            </div>
            <div class="field-group">
              <label>End Date</label>
              <input
                v-model="form.endDate"
                type="date"
              />
            </div>
            <div class="field-group">
              <label>Salary (DZD/month)</label>
              <input v-model="form.salary" type="number" min="0" placeholder="e.g. 25,000" />
            </div>
          </div>

          <div class="field-group">
            <label>Application Deadline <span class="required">*</span></label>
            <input v-model="form.deadline" type="date" :class="{ error: errors.deadline }" />
            <p v-if="errors.deadline" class="error-text">{{ errors.deadline }}</p>
          </div>

          <div class="field-group">
            <label>Required Skills</label>
            <div class="skills-input-wrap">
              <input
                v-model="skillInput"
                type="text"
                placeholder="Add a skill and press Enter"
                @keydown.enter.prevent="addSkill"
              />
              <button type="button" class="add-btn" @click="addSkill">Add</button>
            </div>
            <div class="skills-row">
              <span
                v-for="(skill, index) in form.skills"
                :key="`${skill}-${index}`"
                class="skill-tag"
              >
                {{ skill }}
                <button type="button" @click="removeSkill(index)">✕</button>
              </span>
            </div>
          </div>

          <p v-if="submitError" class="error-text">{{ submitError }}</p>
        </div>

        <footer class="modal-footer">
          <button type="button" class="publish-btn" :disabled="submitting" @click="publishOffer">
            {{ submitting ? 'Publishing...' : 'Publish' }}
          </button>
        </footer>
      </div>
    </div>
  </Transition>

  <VerificationNoticeModal
    v-model="showVerificationNotice"
    title="Verification required"
    :message="verificationNoticeMessage"
  />
</template>

<script setup>
import { ref, watch } from 'vue'
import { authAPI, companyAPI, tokenService } from '../services/api'
import VerificationNoticeModal from './VerificationNoticeModal.vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue', 'offer-created'])

const skillInput = ref('')
const submitting = ref(false)
const submitError = ref('')
const canOpenForm = ref(true)
const showVerificationNotice = ref(false)
const verificationNoticeMessage = ref('You need to be verified first to post offers.')

const form = ref({
  jobTitle: '',
  description: '',
  location: 'Alger',
  type: 'On-site',
  duration: 3,
  salary: '',
  deadline: '',
  skills: [],
})

const errors = ref({
  jobTitle: '',
  description: '',
  deadline: '',
})

const wilayas = [
  'Adrar',
  'Chlef',
  'Laghouat',
  'Oum El Bouaghi',
  'Batna',
  'Béjaïa',
  'Biskra',
  'Béchar',
  'Blida',
  'Bouira',
  'Tamanrasset',
  'Tébessa',
  'Tlemcen',
  'Tiaret',
  'Tizi Ouzou',
  'Alger',
  'Djelfa',
  'Jijel',
  'Sétif',
  'Saïda',
  'Skikda',
  'Sidi Bel Abbès',
  'Annaba',
  'Guelma',
  'Constantine',
  'Médéa',
  'Mostaganem',
  "M'Sila",
  'Mascara',
  'Ouargla',
  'Oran',
  'El Bayadh',
  'Illizi',
  'Bordj Bou Arreridj',
  'Boumerdès',
  'El Tarf',
  'Tindouf',
  'Tissemsilt',
  'El Oued',
  'Khenchela',
  'Souk Ahras',
  'Tipaza',
  'Mila',
  'Aïn Defla',
  'Naâma',
  'Aïn Témouchent',
  'Ghardaïa',
  'Relizane',
  'Timimoun',
  'Bordj Badji Mokhtar',
  'Ouled Djellal',
  'Béni Abbès',
  'In Salah',
  'In Guezzam',
  'Touggourt',
  'Djanet',
  "El M'Ghair",
  'El Meniaâ',
  'Aflou',
  'Barika',
  'El Kantara',
  'Bir el-Ater',
  'El Aricha',
  'Ksar Chellala',
  'Aïn Oussera',
  'Messaad',
  'Ksar El Boukhari',
  'Bou Saâda',
  'El Abiodh Sidi Cheikh',
]

const close = () => {
  emit('update:modelValue', false)
}

const openVerificationNotice = (message = 'You need to be verified first to post offers.') => {
  verificationNoticeMessage.value = message
  showVerificationNotice.value = true
}

const checkCompanyVerification = async () => {
  const cachedUser = tokenService.getUser()

  try {
    const response = await authAPI.getMe()
    const user = response?.data?.user

    if (user) {
      tokenService.setUser(user)
    }

    if (user?.verified === false) {
      canOpenForm.value = false
      emit('update:modelValue', false)
      openVerificationNotice()
      return
    }

    canOpenForm.value = true
  } catch (error) {
    console.error('Error checking company verification:', error)

    if (cachedUser?.verified === false) {
      canOpenForm.value = false
      emit('update:modelValue', false)
      openVerificationNotice()
      return
    }

    canOpenForm.value = true
  }
}

watch(
  () => props.modelValue,
  (isOpen) => {
    if (!isOpen) {
      canOpenForm.value = true
      return
    }

    checkCompanyVerification()
  },
)

const addSkill = () => {
  const skill = skillInput.value.trim()
  if (!skill) return
  form.value.skills.push(skill)
  skillInput.value = ''
}

const removeSkill = (index) => {
  form.value.skills.splice(index, 1)
}

const resetForm = () => {
  form.value = {
    jobTitle: '',
    description: '',
    location: 'Alger',
    type: 'On-site',
    startDate: '',
    endDate: '',
    salary: '',
    deadline: '',
    skills: [],
  }

  errors.value = {
    jobTitle: '',
    description: '',
    deadline: '',
  }

  skillInput.value = ''
  submitError.value = ''
}

const publishOffer = async () => {
  submitError.value = ''

  errors.value = {
    jobTitle: form.value.jobTitle.trim() ? '' : 'Job title is required.',
    description: form.value.description.trim() ? '' : 'Description is required.',
    deadline: form.value.deadline ? '' : 'Application deadline is required.',
  }

    if (errors.value.jobTitle || errors.value.description || errors.value.deadline) return

    // validate date range
    if (!form.value.startDate || !form.value.endDate) {
      submitError.value = 'Start date and end date are required.'
      return
    }
    if (new Date(form.value.endDate) < new Date(form.value.startDate)) {
      submitError.value = 'End date cannot be before start date.'
      return
    }

  try {
    submitting.value = true

    const typeMap = {
      'On-site': 'onsite',
      Hybrid: 'hybrid',
      Remote: 'remote',
    }

    const offerData = {
      jobTitle: form.value.jobTitle.trim(),
      description: form.value.description.trim(),
      location: form.value.location,
      type: typeMap[form.value.type] || 'onsite',
      startDate: form.value.startDate,
      endDate: form.value.endDate,
      salary: form.value.salary ? Number(form.value.salary) : null,
      applicationDeadline: form.value.deadline,
      requiredSkills: form.value.skills,
    }

    const response = await companyAPI.createOffer(offerData)

    if (!response.success) {
      submitError.value = response.message || 'Failed to create offer.'
      return
    }

    emit('offer-created')
    resetForm()
    close()
  } catch (error) {
    const message = error?.response?.data?.message || 'Error creating offer. Please try again.'

    if (error?.response?.status === 403 && /verified/i.test(message)) {
      close()
      openVerificationNotice(message)
      return
    }

    submitError.value = message
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  z-index: 1200;
}

.modal-card {
  width: min(620px, 100%);
  max-height: 92vh;
  background: #ffffff;
  border-radius: 14px;
  box-shadow: 0 20px 45px rgba(15, 23, 42, 0.22);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.modal-header {
  padding: 1rem 1rem 0.8rem;
  border-bottom: 1px solid #e8edf1;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.2rem;
}

.close-btn {
  border: none;
  background: transparent;
  color: #64748b;
  font-size: 1rem;
  cursor: pointer;
}

.modal-body {
  overflow-y: auto;
  padding: 1rem;
}

.field-group {
  margin-bottom: 0.9rem;
}

.field-group label {
  display: block;
  margin-bottom: 0.35rem;
  color: #334155;
  font-weight: 700;
  font-size: 0.84rem;
}

.required {
  color: #dc2626;
}

input,
textarea,
select {
  width: 100%;
  border: 1px solid #dbe1e7;
  border-radius: 10px;
  padding: 0.62rem 0.72rem;
  font-family: inherit;
  font-size: 0.92rem;
  color: #0f172a;
  outline: none;
  transition: border-color 0.2s ease;
  background: #ffffff;
}

input:focus,
textarea:focus,
select:focus {
  border-color: #1a9e5c;
}

input.error,
textarea.error {
  border-color: #dc2626;
}

.error-text {
  margin: 0.35rem 0 0;
  color: #dc2626;
  font-size: 0.78rem;
}

.skills-row {
  margin-top: 0.45rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.42rem;
}

.skill-tag {
  background: #dcfce7;
  color: #166534;
  border-radius: 999px;
  padding: 0.2rem 0.55rem;
  font-size: 0.75rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.skill-tag button {
  border: none;
  background: transparent;
  color: #166534;
  cursor: pointer;
  padding: 0;
}

.modal-footer {
  padding: 0.8rem 1rem;
  border-top: 1px solid #e8edf1;
  display: flex;
  justify-content: flex-end;
  background: #ffffff;
  position: sticky;
  bottom: 0;
}

.publish-btn {
  border: none;
  border-radius: 10px;
  background: #1a9e5c;
  color: #ffffff;
  font-weight: 700;
  padding: 0.55rem 1rem;
  cursor: pointer;
}

.publish-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.2s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

@media (max-width: 640px) {
  .two-col {
    grid-template-columns: 1fr;
  }

  .skills-input-wrap {
    flex-direction: column;
  }

  .add-btn,
  .publish-btn {
    width: 100%;
  }

  .modal-footer {
    justify-content: stretch;
  }
}
</style>
