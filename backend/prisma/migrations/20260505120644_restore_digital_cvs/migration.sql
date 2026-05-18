-- CreateTable
CREATE TABLE "digital_cvs" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "title" TEXT,
    "summary" TEXT,
    "education" JSONB,
    "experiences" JSONB,
    "projects" JSONB,
    "skills" TEXT[],
    "languages" JSONB,
    "cvPdfUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "digital_cvs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "digital_cvs_studentId_key" ON "digital_cvs"("studentId");

-- AddForeignKey
ALTER TABLE "digital_cvs" ADD CONSTRAINT "digital_cvs_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
