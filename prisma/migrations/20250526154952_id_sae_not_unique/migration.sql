-- DropIndex
DROP INDEX "Providers_id_sae_key";

-- AlterTable
ALTER TABLE "Providers" ALTER COLUMN "id_sae" SET DATA TYPE TEXT;
