/*
  Warnings:

  - Added the required column `sexo` to the `producto` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `producto` ADD COLUMN `sexo` VARCHAR(20) NOT NULL;
