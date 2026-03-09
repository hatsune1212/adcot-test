/*
  Warnings:

  - You are about to drop the column `password` on the `admin` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[sub]` on the table `admin` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `sub` to the `admin` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `admin` DROP COLUMN `password`,
    ADD COLUMN `sub` VARCHAR(191) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX `admin_sub_key` ON `admin`(`sub`);
