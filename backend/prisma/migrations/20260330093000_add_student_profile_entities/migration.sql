-- CreateTable
CREATE TABLE "student_experiences" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "location" TEXT,
    "dates" TEXT,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_experiences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "student_projects" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "tags" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "digital_cvs" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "title" TEXT,
    "summary" TEXT,
    "education" JSONB,
    "experiences" JSONB,
    "projects" JSONB,
    "skills" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "languages" JSONB,
    "cvPdfUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "digital_cvs_pkey" PRIMARY KEY ("id")
);

-- AlterTable
ALTER TABLE "student_profiles"
ADD COLUMN "location" TEXT,
ADD COLUMN "linkedIn" TEXT,
ADD COLUMN "github" TEXT,
ADD COLUMN "portfolio" TEXT;

-- CreateIndex
CREATE INDEX "student_experiences_studentId_idx" ON "student_experiences"("studentId");

-- CreateIndex
CREATE INDEX "student_projects_studentId_idx" ON "student_projects"("studentId");

-- CreateIndex
CREATE UNIQUE INDEX "digital_cvs_studentId_key" ON "digital_cvs"("studentId");

-- AddForeignKey
ALTER TABLE "student_experiences" ADD CONSTRAINT "student_experiences_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_projects" ADD CONSTRAINT "student_projects_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "digital_cvs" ADD CONSTRAINT "digital_cvs_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
