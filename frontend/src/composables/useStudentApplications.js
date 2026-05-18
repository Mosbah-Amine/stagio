const STORAGE_KEY = 'stagio_student_applications'

const readApplications = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const writeApplications = (applications) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(applications))
}

export const getStoredApplications = () => {
  return readApplications()
}

export const hasAppliedToOffer = (offerId) => {
  if (!offerId) return false
  return readApplications().some((app) => app.offerId === offerId)
}

export const addApplicationFromInternship = (internship) => {
  if (!internship?.id) return false

  const existing = readApplications()
  if (existing.some((app) => app.offerId === internship.id)) {
    return false
  }

  const today = new Date().toISOString().split('T')[0]

  const application = {
    id: `app-${Date.now()}`,
    offerId: internship.id,
    initials: internship.companyInitials || 'CO',
    avatarColor: internship.color || '#1a9e5c',
    title: internship.title,
    company: internship.company,
    city: internship.city,
    workType: internship.type,
    verified: true,
    duration: `${internship.duration} months`,
    salary: `${internship.salaryMin}–${internship.salaryMax} DZD/mo`,
    appliedDate: today,
    deadline: internship.deadline,
    tags: internship.skills || [],
    step: 'Step 1 of 6',
    progress: 17,
    status: 'PENDING',
  }

  writeApplications([application, ...existing])
  return true
}
