-- CreateEnum
CREATE TYPE "Status" AS ENUM ('GENERATED', 'RECEIVED', 'PAYED');

-- CreateTable
CREATE TABLE "Roles" (
    "id" SERIAL NOT NULL,
    "rol" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "Roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Admin_emails" (
    "email" TEXT NOT NULL,
    "id_role" INTEGER NOT NULL,

    CONSTRAINT "Admin_emails_pkey" PRIMARY KEY ("email")
);

-- CreateTable
CREATE TABLE "Providers" (
    "id" SERIAL NOT NULL,
    "id_sae" INTEGER,
    "company" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "Providers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Users" (
    "id" SERIAL NOT NULL,
    "id_role" INTEGER NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "activation_token" TEXT,
    "recovery_token" TEXT,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),
    "deleted_at" TIMESTAMP(3),
    "id_provider" INTEGER NOT NULL,

    CONSTRAINT "Users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pay_orders" (
    "id" SERIAL NOT NULL,
    "id_sae" INTEGER NOT NULL,
    "status" "Status" NOT NULL DEFAULT 'GENERATED',
    "id_provider" INTEGER NOT NULL,
    "id_sae_receipt" INTEGER,

    CONSTRAINT "Pay_orders_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Admin_emails_email_key" ON "Admin_emails"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Admin_emails_id_role_key" ON "Admin_emails"("id_role");

-- CreateIndex
CREATE UNIQUE INDEX "Providers_id_sae_key" ON "Providers"("id_sae");

-- CreateIndex
CREATE UNIQUE INDEX "Users_id_role_key" ON "Users"("id_role");

-- CreateIndex
CREATE UNIQUE INDEX "Users_email_key" ON "Users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Pay_orders_id_sae_key" ON "Pay_orders"("id_sae");

-- CreateIndex
CREATE UNIQUE INDEX "Pay_orders_id_sae_receipt_key" ON "Pay_orders"("id_sae_receipt");

-- AddForeignKey
ALTER TABLE "Admin_emails" ADD CONSTRAINT "Admin_emails_id_role_fkey" FOREIGN KEY ("id_role") REFERENCES "Roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Users" ADD CONSTRAINT "Users_id_role_fkey" FOREIGN KEY ("id_role") REFERENCES "Roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Users" ADD CONSTRAINT "Users_id_provider_fkey" FOREIGN KEY ("id_provider") REFERENCES "Providers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pay_orders" ADD CONSTRAINT "Pay_orders_id_provider_fkey" FOREIGN KEY ("id_provider") REFERENCES "Providers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
