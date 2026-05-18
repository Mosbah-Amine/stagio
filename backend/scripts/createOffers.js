require("dotenv").config({ override: true });
const prisma = require("../src/utils/prisma");

const offersData = [
  {
    jobTitle: "Frontend Developer Intern",
    description:
      "Join our team to develop modern web applications using React and Vue.js. You will work on building responsive user interfaces and collaborate with backend developers.",
    location: "Algiers",
    type: "hybrid",
    startDate: new Date("2026-06-01"),
    endDate: new Date("2026-11-30"),
    salary: 45000,
    applicationDeadline: new Date("2026-05-31"),
    requiredSkills: ["React", "JavaScript", "HTML/CSS", "Git"],
  },
  {
    jobTitle: "Backend Developer Intern",
    description:
      "Develop scalable backend services using Node.js and PostgreSQL. You will learn about API development, database design, and microservices architecture.",
    location: "Algiers",
    type: "onsite",
    startDate: new Date("2026-06-15"),
    endDate: new Date("2026-12-15"),
    salary: 50000,
    applicationDeadline: new Date("2026-06-10"),
    requiredSkills: ["Node.js", "PostgreSQL", "REST APIs", "Docker"],
  },
  {
    jobTitle: "Data Science Intern",
    description:
      "Work on machine learning models and data analysis projects. Gain hands-on experience with Python, TensorFlow, and data visualization tools.",
    location: "Blida",
    type: "remote",
    startDate: new Date("2026-07-01"),
    endDate: new Date("2026-12-31"),
    salary: 48000,
    applicationDeadline: new Date("2026-06-25"),
    requiredSkills: ["Python", "Machine Learning", "SQL", "Pandas"],
  },
  {
    jobTitle: "UI/UX Designer Intern",
    description:
      "Design beautiful and user-friendly interfaces for web and mobile applications. Learn design principles, prototyping, and user testing methodologies.",
    location: "Algiers",
    type: "hybrid",
    startDate: new Date("2026-06-01"),
    endDate: new Date("2026-11-30"),
    salary: 40000,
    applicationDeadline: new Date("2026-05-31"),
    requiredSkills: ["Figma", "UI/UX Design", "Prototyping", "User Research"],
  },
  {
    jobTitle: "DevOps Engineer Intern",
    description:
      "Deploy and manage cloud infrastructure using AWS and Docker. Learn CI/CD pipelines, containerization, and infrastructure as code.",
    location: "Constantine",
    type: "remote",
    startDate: new Date("2026-07-15"),
    endDate: new Date("2027-01-15"),
    salary: 52000,
    applicationDeadline: new Date("2026-07-10"),
    requiredSkills: ["Docker", "AWS", "Kubernetes", "Linux"],
  },
  {
    jobTitle: "QA Engineer Intern",
    description:
      "Test web and mobile applications to ensure quality and performance. Learn manual testing, automation testing with Selenium, and bug reporting.",
    location: "Oran",
    type: "hybrid",
    startDate: new Date("2026-06-01"),
    endDate: new Date("2026-11-30"),
    salary: 42000,
    applicationDeadline: new Date("2026-05-31"),
    requiredSkills: ["Testing", "Selenium", "Bug Tracking", "SQL"],
  },
];

async function main() {
  try {
    // Find the company with email company@test.com
    const company = await prisma.user.findUnique({
      where: { email: "company@test.com" },
      include: { companyProfile: true },
    });

    if (!company) {
      console.error("❌ Company with email company@test.com not found");
      return;
    }

    if (!company.companyProfile) {
      console.error("❌ Company profile not found for company@test.com");
      return;
    }

    console.log(`✅ Found company: ${company.companyProfile.companyName}`);

    // Create 6 offers
    const createdOffers = [];
    for (const offerData of offersData) {
      const offer = await prisma.offer.create({
        data: {
          ...offerData,
          companyId: company.companyProfile.id,
        },
      });
      createdOffers.push(offer);
      console.log(`✅ Created offer: ${offer.jobTitle}`);
    }

    console.log(`\n✅ Successfully created ${createdOffers.length} offers!`);
  } catch (error) {
    console.error("❌ Error creating offers:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
