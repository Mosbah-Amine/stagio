/*
  Warnings:

  - You are about to drop the `digital_cvs` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "digital_cvs" DROP CONSTRAINT "digital_cvs_studentId_fkey";

-- DropTable
DROP TABLE "digital_cvs";
