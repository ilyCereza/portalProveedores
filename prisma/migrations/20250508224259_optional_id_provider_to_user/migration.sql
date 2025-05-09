-- DropForeignKey
ALTER TABLE "Users" DROP CONSTRAINT "Users_id_provider_fkey";

-- AlterTable
ALTER TABLE "Users" ALTER COLUMN "id_provider" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Users" ADD CONSTRAINT "Users_id_provider_fkey" FOREIGN KEY ("id_provider") REFERENCES "Providers"("id") ON DELETE SET NULL ON UPDATE CASCADE;
