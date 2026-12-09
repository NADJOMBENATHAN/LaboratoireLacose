-- CreateTable
CREATE TABLE "EtapeAttendue" (
    "id" TEXT NOT NULL,
    "ordre" INTEGER NOT NULL,
    "typeAction" TEXT NOT NULL,
    "tpId" TEXT NOT NULL,

    CONSTRAINT "EtapeAttendue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_EquipementsChoisisTentative" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_EquipementsChoisisTentative_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_ReactifsChoisisTentative" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_ReactifsChoisisTentative_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_ReactionToTP" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_ReactionToTP_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_EquipementsChoisisTentative_B_index" ON "_EquipementsChoisisTentative"("B");

-- CreateIndex
CREATE INDEX "_ReactifsChoisisTentative_B_index" ON "_ReactifsChoisisTentative"("B");

-- CreateIndex
CREATE INDEX "_ReactionToTP_B_index" ON "_ReactionToTP"("B");

-- AddForeignKey
ALTER TABLE "EtapeAttendue" ADD CONSTRAINT "EtapeAttendue_tpId_fkey" FOREIGN KEY ("tpId") REFERENCES "TP"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_EquipementsChoisisTentative" ADD CONSTRAINT "_EquipementsChoisisTentative_A_fkey" FOREIGN KEY ("A") REFERENCES "Equipement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_EquipementsChoisisTentative" ADD CONSTRAINT "_EquipementsChoisisTentative_B_fkey" FOREIGN KEY ("B") REFERENCES "Tentative"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ReactifsChoisisTentative" ADD CONSTRAINT "_ReactifsChoisisTentative_A_fkey" FOREIGN KEY ("A") REFERENCES "Reactif"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ReactifsChoisisTentative" ADD CONSTRAINT "_ReactifsChoisisTentative_B_fkey" FOREIGN KEY ("B") REFERENCES "Tentative"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ReactionToTP" ADD CONSTRAINT "_ReactionToTP_A_fkey" FOREIGN KEY ("A") REFERENCES "Reaction"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ReactionToTP" ADD CONSTRAINT "_ReactionToTP_B_fkey" FOREIGN KEY ("B") REFERENCES "TP"("id") ON DELETE CASCADE ON UPDATE CASCADE;
