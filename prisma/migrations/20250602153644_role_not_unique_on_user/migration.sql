/*
  Warnings:

  - Made the column `id_role` on table `Users` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "Users" DROP CONSTRAINT "Users_id_role_fkey";

-- AlterTable
ALTER TABLE "Users" ALTER COLUMN "id_role" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "Users" ADD CONSTRAINT "Users_id_role_fkey" FOREIGN KEY ("id_role") REFERENCES "Roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
