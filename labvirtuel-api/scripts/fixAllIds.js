const { Equipement, Reactif, Reaction, TP, Tentative, Utilisateur, Groupe, EtapeAttendue, Manipulation, Notification, Publication } = require('../prisma/DBInit');
const { v4: uuidv4 } = require('uuid');

// Vérifie si une chaîne est un UUID v4 valide
function isValidUUID(str) {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
}

// Corrige les identifiants d'un modèle en base
async function fixTableIds(model, modelName) {
  console.log(`\n=== Vérification du modèle ${modelName} ===`);
  
  const records = await model.findMany();
  const nonUuidRecords = records.filter(r => !isValidUUID(r.id));
  
  if (nonUuidRecords.length === 0) {
    console.log(`✓ Tous les identifiants de ${modelName} sont des UUID valides`);
    return 0;
  }
  
  console.log(`${nonUuidRecords.length} enregistrement(s) avec des identifiants non-UUID trouvés dans ${modelName}`);
  
  let fixedCount = 0;
  for (const record of nonUuidRecords) {
    try {
      const newId = uuidv4();
      await model.update({
        where: { id: record.id },
        data: { id: newId }
      });
      console.log(`  ✓ Mis à jour : ${record.id} -> ${newId}`);
      fixedCount++;
    } catch (error) {
      console.error(`  ✗ Échec de mise à jour pour ${record.id} :`, error.message);
    }
  }
  
  return fixedCount;
}

async function fixAllIds() {
  console.log('Démarrage de la correction globale des identifiants pour toutes les tables...\n');
  
  const tables = [
    { model: Equipement, name: 'Equipement' },
    { model: Reactif, name: 'Reactif' },
    { model: Reaction, name: 'Reaction' },
    { model: TP, name: 'TP' },
    { model: Tentative, name: 'Tentative' },
    { model: Utilisateur, name: 'Utilisateur' },
    { model: Groupe, name: 'Groupe' },
    { model: EtapeAttendue, name: 'EtapeAttendue' },
    { model: Manipulation, name: 'Manipulation' },
    { model: Notification, name: 'Notification' },
    { model: Publication, name: 'Publication' }
  ];
  
  let totalFixed = 0;
  for (const table of tables) {
    totalFixed += await fixTableIds(table.model, table.name);
  }
  
  console.log(`\n=== Résumé ===`);
  console.log(`Nombre total d'identifiants corrigés : ${totalFixed}`);
  console.log('Correction globale des identifiants terminée avec succès !');
  process.exit();
}

fixAllIds().catch(console.error);