const { TP, Tentative } = require('../prisma/DBInit');

async function fixDuplicateTPs() {
  console.log('=== Analyse des TP en doublon ===\n');
  
  // TP N°3 - Deux versions existent
  const tp3_old = '656e9cb5-85c9-4ed1-9e27-e7faf1698108'; // Ancienne version liée à des tentatives
  const tp3_new = '69468b59-d3a2-4e1d-af59-35310fbd5a0e'; // Nouvelle version mise à jour
  
  // TP N°5 - Deux versions existent  
  const tp5_old = '4909fb3d-cc35-48ba-a6a0-1423f399f356'; // Ancienne version liée à des tentatives
  const tp5_new = '5a4acd80-a42b-4e0d-b416-59f4ea0df67d'; // Nouvelle version mise à jour
  
  console.log('TP N°3 :');
  console.log(`  Ancien ID : ${tp3_old} (utilisé par des tentatives)`);
  console.log(`  Nouvel ID : ${tp3_new} (version à conserver)`);
  
  console.log('\nTP N°5 :');
  console.log(`  Ancien ID : ${tp5_old} (utilisé par des tentatives)`);
  console.log(`  Nouvel ID : ${tp5_new} (version à conserver)`);
  
  // Vérification du contenu des deux versions
  const tp3_old_data = await TP.findUnique({ where: { id: tp3_old }, include: { equipements: true, reactifs: true, reactions: true } });
  const tp3_new_data = await TP.findUnique({ where: { id: tp3_new }, include: { equipements: true, reactifs: true, reactions: true } });
  
  const tp5_old_data = await TP.findUnique({ where: { id: tp5_old }, include: { equipements: true, reactifs: true, reactions: true } });
  const tp5_new_data = await TP.findUnique({ where: { id: tp5_new }, include: { equipements: true, reactifs: true, reactions: true } });
  
  console.log('\n=== Comparaison TP N°3 ===');
  console.log(`Ancienne version : ${tp3_old_data.equipements.length} équipements, ${tp3_old_data.reactifs.length} réactifs, ${tp3_old_data.reactions.length} réactions`);
  console.log(`Nouvelle version : ${tp3_new_data.equipements.length} équipements, ${tp3_new_data.reactifs.length} réactifs, ${tp3_new_data.reactions.length} réactions`);
  
  console.log('\n=== Comparaison TP N°5 ===');
  console.log(`Ancienne version : ${tp5_old_data.equipements.length} équipements, ${tp5_old_data.reactifs.length} réactifs, ${tp5_old_data.reactions.length} réactions`);
  console.log(`Nouvelle version : ${tp5_new_data.equipements.length} équipements, ${tp5_new_data.reactifs.length} réactifs, ${tp5_new_data.reactions.length} réactions`);
  
  // Stratégie : conserver les versions les plus complètes, réassigner les tentatives, supprimer les doublons
  console.log('\n=== Stratégie ===');
  console.log('Conserver les versions complètes et réassigner les tentatives');
  
  // Réassignation des tentatives vers les versions complètes
  console.log('\nRéassignation des tentatives...');
  
  const tp3_tentatives = await Tentative.findMany({ where: { tpId: tp3_old } });
  console.log(`${tp3_tentatives.length} tentative(s) trouvée(s) pour l'ancienne version du TP N°3`);
  
  for (const tentative of tp3_tentatives) {
    await Tentative.update({
      where: { id: tentative.id },
      data: { tpId: tp3_new }
    });
    console.log(`  Tentative ${tentative.id} réassignée vers le nouveau TP N°3`);
  }
  
  const tp5_tentatives = await Tentative.findMany({ where: { tpId: tp5_old } });
  console.log(`${tp5_tentatives.length} tentative(s) trouvée(s) pour l'ancienne version du TP N°5`);
  
  for (const tentative of tp5_tentatives) {
    await Tentative.update({
      where: { id: tentative.id },
      data: { tpId: tp5_new }
    });
    console.log(`  Tentative ${tentative.id} réassignée vers le nouveau TP N°5`);
  }
  
  // Suppression des versions obsolètes / doublons
  console.log('\nSuppression des versions obsolètes en doublon...');
  
  try {
    await TP.delete({ where: { id: tp3_old } });
    console.log(`  Ancien TP N°3 supprimé (${tp3_old})`);
  } catch (error) {
    console.error(`  Échec de la suppression de l'ancien TP N°3 : ${error.message}`);
  }
  
  try {
    await TP.delete({ where: { id: tp5_old } });
    console.log(`  Ancien TP N°5 supprimé (${tp5_old})`);
  } catch (error) {
    console.error(`  Échec de la suppression de l'ancien TP N°5 : ${error.message}`);
  }
  
  console.log('\n=== Correction des doublons de TP terminée avec succès ===');
  process.exit();
}

fixDuplicateTPs().catch(console.error);