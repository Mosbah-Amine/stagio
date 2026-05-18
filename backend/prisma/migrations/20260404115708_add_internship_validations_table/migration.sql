-- CreateEnum
CREATE TYPE "InternshipValidationStatus" AS ENUM ('PENDING', 'VALIDATED', 'REJECTED');

-- CreateTable
CREATE TABLE "internship_validations" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "offerId" TEXT NOT NULL,
    "status" "InternshipValidationStatus" NOT NULL DEFAULT 'PENDING',
    "agreementPdfUrl" TEXT,
    "validatedById" TEXT,
    "validatedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "internship_validations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "internship_validations_applicationId_key" ON "internship_validations"("applicationId");

-- CreateIndex
CREATE INDEX "internship_validations_status_idx" ON "internship_validations"("status");

-- CreateIndex
CREATE INDEX "internship_validations_companyId_idx" ON "internship_validations"("companyId");

-- CreateIndex
CREATE INDEX "internship_validations_studentId_idx" ON "internship_validations"("studentId");

-- CreateIndex
CREATE INDEX "internship_validations_offerId_idx" ON "internship_validations"("offerId");

-- AddForeignKey
ALTER TABLE "internship_validations" ADD CONSTRAINT "internship_validations_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "applications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internship_validations" ADD CONSTRAINT "internship_validations_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "company_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internship_validations" ADD CONSTRAINT "internship_validations_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internship_validations" ADD CONSTRAINT "internship_validations_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "offers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "internship_validations" ADD CONSTRAINT "internship_validations_validatedById_fkey" FOREIGN KEY ("validatedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
