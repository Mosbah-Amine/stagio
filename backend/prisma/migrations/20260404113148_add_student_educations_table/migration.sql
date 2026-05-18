-- AlterEnum
ALTER TYPE "ApplicationStatus" ADD VALUE 'VALIDATED';

-- CreateTable
CREATE TABLE "student_educations" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "diploma" TEXT NOT NULL,
    "year" INTEGER,
    "average" DOUBLE PRECISION,
    "mention" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_educations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "student_educations_studentId_idx" ON "student_educations"("studentId");

-- AddForeignKey
ALTER TABLE "student_educations" ADD CONSTRAINT "student_educations_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
