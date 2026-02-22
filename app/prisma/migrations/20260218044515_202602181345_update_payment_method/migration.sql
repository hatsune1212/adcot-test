/*
  Warnings:

  - You are about to drop the column `paymentMethod` on the `user` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `user` DROP COLUMN `paymentMethod`,
    ADD COLUMN `payment_method` ENUM('Cash', 'Card', 'PayPay') NULL;
