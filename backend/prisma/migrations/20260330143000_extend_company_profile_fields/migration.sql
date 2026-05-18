-- AlterTable
ALTER TABLE "company_profiles"
ADD COLUMN "logoUrl" TEXT,
ADD COLUMN "tagline" TEXT,
ADD COLUMN "foundedYear" INTEGER,
ADD COLUMN "linkedIn" TEXT,
ADD COLUMN "twitter" TEXT,
ADD COLUMN "github" TEXT,
ADD COLUMN "mission" TEXT,
ADD COLUMN "techStack" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "values" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "totalInterns" INTEGER,
ADD COLUMN "currentInterns" INTEGER,
ADD COLUMN "hireRate" TEXT;
