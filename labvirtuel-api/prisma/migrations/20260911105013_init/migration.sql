-- CreateTable
CREATE TABLE "Utilisateur" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "motDePasse" TEXT NOT NULL,
    "dateCreation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Utilisateur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Administrateur" (
    "id" TEXT NOT NULL,
    "utilisateurId" TEXT NOT NULL,

    CONSTRAINT "Administrateur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Enseignant" (
    "id" TEXT NOT NULL,
    "utilisateurId" TEXT NOT NULL,

    CONSTRAINT "Enseignant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Etudiant" (
    "id" TEXT NOT NULL,
    "numeroEtudiant" INTEGER NOT NULL,
    "utilisateurId" TEXT NOT NULL,

    CONSTRAINT "Etudiant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Groupe" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "niveauFormation" TEXT NOT NULL,
    "semestre" TEXT NOT NULL,
    "administrateurId" TEXT NOT NULL,
    "enseignantId" TEXT NOT NULL,

    CONSTRAINT "Groupe_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tentative" (
    "id" TEXT NOT NULL,
    "dateDebut" TIMESTAMP(3) NOT NULL,
    "dateFin" TIMESTAMP(3),
    "noteObtenue" DECIMAL(65,30) NOT NULL,
    "statutReussi" TEXT NOT NULL,
    "estValide" BOOLEAN NOT NULL,
    "dateValidation" TIMESTAMP(3),
    "etudiantId" TEXT NOT NULL,
    "tpId" TEXT NOT NULL,

    CONSTRAINT "Tentative_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Manipulation" (
    "id" TEXT NOT NULL,
    "typeAction" TEXT NOT NULL,
    "horodatage" TIMESTAMP(3) NOT NULL,
    "tentativeId" TEXT NOT NULL,

    CONSTRAINT "Manipulation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TP" (
    "id" TEXT NOT NULL,
    "titre" TEXT NOT NULL,
    "description" TEXT NOT NULL,

    CONSTRAINT "TP_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Equipement" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "modele3D" TEXT NOT NULL,

    CONSTRAINT "Equipement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Reactif" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "formule" TEXT NOT NULL,
    "etat" TEXT NOT NULL,
    "couleur" TEXT NOT NULL,

    CONSTRAINT "Reactif_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Reaction" (
    "id" TEXT NOT NULL,
    "equation" TEXT NOT NULL,
    "typeReaction" TEXT NOT NULL,
    "effetVisuel" TEXT NOT NULL,

    CONSTRAINT "Reaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "contenu" TEXT NOT NULL,
    "dateEnvoi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "etudiantId" TEXT NOT NULL,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Publication" (
    "id" TEXT NOT NULL,
    "titre" TEXT NOT NULL,
    "contenu" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "datePublication" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "administrateurId" TEXT NOT NULL,

    CONSTRAINT "Publication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_EtudiantToGroupe" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_EtudiantToGroupe_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_EquipementToTP" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_EquipementToTP_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_ReactifToTP" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_ReactifToTP_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_ReactifToReaction" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_ReactifToReaction_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "Utilisateur_email_key" ON "Utilisateur"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Administrateur_utilisateurId_key" ON "Administrateur"("utilisateurId");

-- CreateIndex
CREATE UNIQUE INDEX "Enseignant_utilisateurId_key" ON "Enseignant"("utilisateurId");

-- CreateIndex
CREATE UNIQUE INDEX "Etudiant_numeroEtudiant_key" ON "Etudiant"("numeroEtudiant");

-- CreateIndex
CREATE UNIQUE INDEX "Etudiant_utilisateurId_key" ON "Etudiant"("utilisateurId");

-- CreateIndex
CREATE INDEX "_EtudiantToGroupe_B_index" ON "_EtudiantToGroupe"("B");

-- CreateIndex
CREATE INDEX "_EquipementToTP_B_index" ON "_EquipementToTP"("B");

-- CreateIndex
CREATE INDEX "_ReactifToTP_B_index" ON "_ReactifToTP"("B");

-- CreateIndex
CREATE INDEX "_ReactifToReaction_B_index" ON "_ReactifToReaction"("B");

-- AddForeignKey
ALTER TABLE "Administrateur" ADD CONSTRAINT "Administrateur_utilisateurId_fkey" FOREIGN KEY ("utilisateurId") REFERENCES "Utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Enseignant" ADD CONSTRAINT "Enseignant_utilisateurId_fkey" FOREIGN KEY ("utilisateurId") REFERENCES "Utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Etudiant" ADD CONSTRAINT "Etudiant_utilisateurId_fkey" FOREIGN KEY ("utilisateurId") REFERENCES "Utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Groupe" ADD CONSTRAINT "Groupe_administrateurId_fkey" FOREIGN KEY ("administrateurId") REFERENCES "Administrateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Groupe" ADD CONSTRAINT "Groupe_enseignantId_fkey" FOREIGN KEY ("enseignantId") REFERENCES "Enseignant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tentative" ADD CONSTRAINT "Tentative_etudiantId_fkey" FOREIGN KEY ("etudiantId") REFERENCES "Etudiant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tentative" ADD CONSTRAINT "Tentative_tpId_fkey" FOREIGN KEY ("tpId") REFERENCES "TP"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Manipulation" ADD CONSTRAINT "Manipulation_tentativeId_fkey" FOREIGN KEY ("tentativeId") REFERENCES "Tentative"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_etudiantId_fkey" FOREIGN KEY ("etudiantId") REFERENCES "Etudiant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Publication" ADD CONSTRAINT "Publication_administrateurId_fkey" FOREIGN KEY ("administrateurId") REFERENCES "Administrateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_EtudiantToGroupe" ADD CONSTRAINT "_EtudiantToGroupe_A_fkey" FOREIGN KEY ("A") REFERENCES "Etudiant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_EtudiantToGroupe" ADD CONSTRAINT "_EtudiantToGroupe_B_fkey" FOREIGN KEY ("B") REFERENCES "Groupe"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_EquipementToTP" ADD CONSTRAINT "_EquipementToTP_A_fkey" FOREIGN KEY ("A") REFERENCES "Equipement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_EquipementToTP" ADD CONSTRAINT "_EquipementToTP_B_fkey" FOREIGN KEY ("B") REFERENCES "TP"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ReactifToTP" ADD CONSTRAINT "_ReactifToTP_A_fkey" FOREIGN KEY ("A") REFERENCES "Reactif"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ReactifToTP" ADD CONSTRAINT "_ReactifToTP_B_fkey" FOREIGN KEY ("B") REFERENCES "TP"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ReactifToReaction" ADD CONSTRAINT "_ReactifToReaction_A_fkey" FOREIGN KEY ("A") REFERENCES "Reactif"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ReactifToReaction" ADD CONSTRAINT "_ReactifToReaction_B_fkey" FOREIGN KEY ("B") REFERENCES "Reaction"("id") ON DELETE CASCADE ON UPDATE CASCADE;
