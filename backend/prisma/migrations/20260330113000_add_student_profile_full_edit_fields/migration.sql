-- AlterTable
ALTER TABLE "student_profiles"
ADD COLUMN "avatarUrl" TEXT,
ADD COLUMN "education" TEXT,
ADD COLUMN "languages" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
