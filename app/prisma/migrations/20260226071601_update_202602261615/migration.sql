/*
  Warnings:

  - You are about to drop the column `user_id` on the `authorization_code` table. All the data in the column will be lost.
  - Added the required column `email` to the `authorization_code` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `authorization_code` DROP FOREIGN KEY `authorization_code_user_id_fkey`;

-- DropIndex
DROP INDEX `authorization_code_user_id_fkey` ON `authorization_code`;

-- AlterTable
ALTER TABLE `authorization_code` DROP COLUMN `user_id`,
    ADD COLUMN `email` VARCHAR(255) NOT NULL;
