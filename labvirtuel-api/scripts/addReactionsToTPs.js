const { TP, Reaction } = require('../prisma/DBInit');

async function addReactionsToTPs() {
  console.log('=== Ajout des réactions aux TP ===\n');
  
  // Pour le TP N°3 - Préparation d'une solution étalon
  // Doit inclure la réaction de dilution
  const tp3Id = '69468b59-d3a2-4e1d-af59-35310fbd5a0e';
  const dilutionReactionId = '9fd5e8b2-6637-405a-ac6d-4cfa120e9364'; // "Dilutions successives : n = Ni.Vi = Nf.Vf"
  
  // Pour le TP N°5 - Dosages d'oxydo-réduction
  // Doit inclure les réactions redox
  const tp5Id = '5a4acd80-a42b-4e0d-b416-59f4ea0df67d';
  const permanganateReactionId = '2d1fd1c3-360e-4370-95e6-cbe607fff870'; // "MnO4- + 8H+ + 5Fe2+ -> Mn2+ + 5Fe3+ + 4H2O"
  const bichromateReactionId = '809c421a-c86d-4d6d-a39b-0b113718ec91'; // "Cr2O7^2- + 14H+ + 6Fe2+ -> 2Cr3+ + 6Fe3+ + 7H2O"
  const iodometryReactionId = '5fa3d417-5c16-4caf-8dd5-b75bf16da606'; // "I2 + 2S2O3^2- -> 2I- + S4O6^2-"
  
  console.log('Ajout de la réaction au TP N°3...');
  try {
    await TP.update({
      where: { id: tp3Id },
      data: {
        reactions: {
          connect: { id: dilutionReactionId }
        }
      }
    });
    console.log(`  ✓ Réaction de dilution ajoutée au TP N°3`);
  } catch (error) {
    console.error(`  ✗ Échec de l'ajout de la réaction au TP N°3 : ${error.message}`);
  }
  
  console.log('\nAjout des réactions au TP N°5...');
  try {
    await TP.update({
      where: { id: tp5Id },
      data: {
        reactions: {
          connect: [
            { id: permanganateReactionId },
            { id: bichromateReactionId },
            { id: iodometryReactionId }
          ]
        }
      }
    });
    console.log(`  ✓ 3 réactions redox ajoutées au TP N°5`);
  } catch (error) {
    console.error(`  ✗ Échec de l'ajout des réactions au TP N°5 : ${error.message}`);
  }
  
  // Vérification des mises à jour
  console.log('\n=== Vérification ===');
  const tp3 = await TP.findUnique({
    where: { id: tp3Id },
    include: { reactions: { select: { id: true, equation: true } } }
  });
  console.log(`Le TP N°3 possède désormais ${tp3.reactions.length} réaction(s) :`);
  tp3.reactions.forEach(r => console.log(`  - ${r.equation}`));
  
  const tp5 = await TP.findUnique({
    where: { id: tp5Id },
    include: { reactions: { select: { id: true, equation: true } } }
  });
  console.log(`\nLe TP N°5 possède désormais ${tp5.reactions.length} réaction(s) :`);
  tp5.reactions.forEach(r => console.log(`  - ${r.equation}`));
  
  console.log('\nAssociation des réactions terminée avec succès !');
  process.exit();
}

addReactionsToTPs().catch(console.error);