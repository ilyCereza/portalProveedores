/*
  Warnings:

  - A unique constraint covering the columns `[activation_token]` on the table `Users` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Users_activation_token_key" ON "Users"("activation_token");
