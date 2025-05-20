/*
  Warnings:

  - Made the column `verified` on table `Providers` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Providers" ALTER COLUMN "verified" SET NOT NULL,
ALTER COLUMN "verified" SET DEFAULT false;
