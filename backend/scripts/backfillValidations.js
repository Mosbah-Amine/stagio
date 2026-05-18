const prisma = require("../src/utils/prisma");

async function backfill() {
  try {
    console.log(
      "Searching for ACCEPTED applications without internship validations...",
    );

    const applications = await prisma.application.findMany({
      where: { status: "ACCEPTED" },
      select: {
        id: true,
        studentId: true,
        offerId: true,
        offer: {
          select: { companyId: true },
        },
      },
    });

    let created = 0;
    for (const app of applications) {
      const existing = await prisma.internshipValidation.findUnique({
        where: { applicationId: app.id },
        select: { id: true },
      });

      if (existing) continue;

      const companyId = app.offer?.companyId;
      if (!companyId) {
        console.warn(`Skipping application ${app.id}: missing companyId`);
        continue;
      }

      await prisma.internshipValidation.create({
        data: {
          applicationId: app.id,
          companyId,
          studentId: app.studentId,
          offerId: app.offerId,
          status: "PENDING",
        },
      });

      created += 1;
      console.log(`Created internshipValidation for application ${app.id}`);
    }

    console.log(
      `Backfill complete. Created ${created} internshipValidation(s).`,
    );
  } catch (err) {
    console.error("Backfill error:", err);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

backfill();
