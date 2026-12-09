/*
  Warnings:

  - You are about to drop the column `etudiantId` on the `Notification` table. All the data in the column will be lost.
  - You are about to drop the column `administrateurId` on the `Publication` table. All the data in the column will be lost.
  - You are about to drop the column `etudiantId` on the `Tentative` table. All the data in the column will be lost.
  - You are about to drop the `Administrateur` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Enseignant` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Etudiant` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_EtudiantToGroupe` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `utilisateurId` to the `Notification` table without a default value. This is not possible if the table is not empty.
  - Added the required column `utilisateurId` to the `Publication` table without a default value. This is not possible if the table is not empty.
  - Added the required column `utilisateurId` to the `Tentative` table without a default value. This is not possible if the table is not empty.
  - Added the required column `role` to the `Utilisateur` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMINISTRATEUR', 'ENSEIGNANT', 'ETUDIANT');

-- DropForeignKey
ALTER TABLE "Administrateur" DROP CONSTRAINT "Administrateur_utilisateurId_fkey";

-- DropForeignKey
ALTER TABLE "Enseignant" DROP CONSTRAINT "Enseignant_utilisateurId_fkey";

-- DropForeignKey
ALTER TABLE "Etudiant" DROP CONSTRAINT "Etudiant_utilisateurId_fkey";

-- DropForeignKey
ALTER TABLE "Groupe" DROP CONSTRAINT "Groupe_administrateurId_fkey";

-- DropForeignKey
ALTER TABLE "Groupe" DROP CONSTRAINT "Groupe_enseignantId_fkey";

-- DropForeignKey
ALTER TABLE "Notification" DROP CONSTRAINT "Notification_etudiantId_fkey";

-- DropForeignKey
ALTER TABLE "Publication" DROP CONSTRAINT "Publication_administrateurId_fkey";

-- DropForeignKey
ALTER TABLE "Tentative" DROP CONSTRAINT "Tentative_etudiantId_fkey";

-- DropForeignKey
ALTER TABLE "_EtudiantToGroupe" DROP CONSTRAINT "_EtudiantToGroupe_A_fkey";

-- DropForeignKey
ALTER TABLE "_EtudiantToGroupe" DROP CONSTRAINT "_EtudiantToGroupe_B_fkey";

-- AlterTable
ALTER TABLE "Notification" DROP COLUMN "etudiantId",
ADD COLUMN     "utilisateurId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Publication" DROP COLUMN "administrateurId",
ADD COLUMN     "utilisateurId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Tentative" DROP COLUMN "etudiantId",
ADD COLUMN     "utilisateurId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Utilisateur" ADD COLUMN     "role" "Role" NOT NULL;

-- DropTable
DROP TABLE "Administrateur";

-- DropTable
DROP TABLE "Enseignant";

-- DropTable
DROP TABLE "Etudiant";

-- DropTable
DROP TABLE "_EtudiantToGroupe";

-- CreateTable
CREATE TABLE "_EtudiantGroupe" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_EtudiantGroupe_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_EtudiantGroupe_B_index" ON "_EtudiantGroupe"("B");

-- AddForeignKey
ALTER TABLE "Groupe" ADD CONSTRAINT "Groupe_administrateurId_fkey" FOREIGN KEY ("administrateurId") REFERENCES "Utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Groupe" ADD CONSTRAINT "Groupe_enseignantId_fkey" FOREIGN KEY ("enseignantId") REFERENCES "Utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tentative" ADD CONSTRAINT "Tentative_utilisateurId_fkey" FOREIGN KEY ("utilisateurId") REFERENCES "Utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_utilisateurId_fkey" FOREIGN KEY ("utilisateurId") REFERENCES "Utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Publication" ADD CONSTRAINT "Publication_utilisateurId_fkey" FOREIGN KEY ("utilisateurId") REFERENCES "Utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_EtudiantGroupe" ADD CONSTRAINT "_EtudiantGroupe_A_fkey" FOREIGN KEY ("A") REFERENCES "Groupe"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_EtudiantGroupe" ADD CONSTRAINT "_EtudiantGroupe_B_fkey" FOREIGN KEY ("B") REFERENCES "Utilisateur"("id") ON DELETE CASCADE ON UPDATE CASCADE;
