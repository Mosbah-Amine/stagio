import { ref } from 'vue'

const STORAGE_KEY = 'stagio_company_offers'

const defaultOffers = [
  {
    title: 'Frontend Developer Intern',
    status: 'Active',
    workType: 'Hybrid',
    description:
      'Join our frontend team to build modern web applications using React and TypeScript. You will work closely with our senior developers and UX designers to deliver high-quality user interfaces.',
    city: 'Algiers',
    duration: '3 months',
    salary: '25,000',
    deadline: '2026-04-30',
    applicants: 24,
    views: 312,
    tags: ['React', 'TypeScript', 'Tailwind CSS', 'Git'],
  },
  {
    title: 'Backend Developer Intern',
    status: 'Active',
    workType: 'On-site',
    description:
      'Work on scalable backend services using Node.js and PostgreSQL. Collaborate with the DevOps team to deploy microservices and ensure high availability.',
    city: 'Oran',
    duration: '6 months',
    salary: '30,000',
    deadline: '2026-05-15',
    applicants: 18,
    views: 245,
    tags: ['Node.js', 'PostgreSQL', 'REST APIs', 'Docker'],
  },
  {
    title: 'UI/UX Designer Intern',
    status: 'Active',
    workType: 'Remote',
    description:
      'Design beautiful and intuitive interfaces for our suite of products. You will conduct user research, create wireframes and prototypes, and work with developers to implement your designs.',
    city: 'Constantine',
    duration: '3 months',
    salary: '20,000',
    deadline: '2026-04-20',
    applicants: 12,
    views: 178,
    tags: ['Figma', 'Adobe XD', 'User Research', 'Prototyping'],
  },
  {
    title: 'Data Science Intern',
    status: 'Active',
    workType: 'Hybrid',
    description:
      'Analyze large datasets and build predictive models to support business decisions. Work with the data engineering team to build data pipelines and dashboards.',
    city: 'Algiers',
    duration: '4 months',
    salary: '28,000',
    deadline: '2026-05-01',
    applicants: 21,
    views: 198,
    tags: ['Python', 'Pandas', 'Machine Learning', 'SQL'],
  },
  {
    title: 'Mobile Developer Intern',
    status: 'Draft',
    workType: 'Hybrid',
    description:
      'Build and maintain cross-platform mobile applications using React Native. You will work on new features, bug fixes, and performance improvements for our student-facing app.',
    city: 'Algiers',
    duration: '3 months',
    salary: '22,000',
    deadline: '2026-05-20',
    applicants: 0,
    views: 0,
    tags: ['React Native', 'JavaScript', 'Firebase', 'Redux'],
  },
]

const offers = ref([])
let initialized = false

const persistOffers = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(offers.value))
}

const initOffers = () => {
  if (initialized) return

  const saved = localStorage.getItem(STORAGE_KEY)

  if (saved) {
    try {
      offers.value = JSON.parse(saved)
    } catch {
      offers.value = [...defaultOffers]
      persistOffers()
    }
  } else {
    offers.value = [...defaultOffers]
    persistOffers()
  }

  initialized = true
}

export const useCompanyOffers = () => {
  initOffers()

  const addOffer = (offer) => {
    offers.value = [offer, ...offers.value]
    persistOffers()
  }

  return {
    offers,
    addOffer,
  }
}
