-- DropForeignKey
ALTER TABLE "Users" DROP CONSTRAINT "Users_id_role_fkey";

-- AlterTable
ALTER TABLE "Providers" ADD COLUMN     "verified" BOOLEAN;

-- AlterTable
ALTER TABLE "Users" ALTER COLUMN "id_role" DROP NOT NULL;

-- CreateTable
CREATE TABLE "sessionLog" (
    "id" SERIAL NOT NULL,
    "id_user" INTEGER NOT NULL,
    "expires_at" TIMESTAMP(3),

    CONSTRAINT "sessionLog_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Users" ADD CONSTRAINT "Users_id_role_fkey" FOREIGN KEY ("id_role") REFERENCES "Roles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sessionLog" ADD CONSTRAINT "sessionLog_id_user_fkey" FOREIGN KEY ("id_user") REFERENCES "Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
