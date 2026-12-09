const { TP } = require('../prisma/DBInit');
const { v4: uuidv4 } = require('uuid');

// Correspondance entre les anciens identifiants de TP et les nouveaux UUIDs
const idMapping = {
  'tp-1': uuidv4(),
  'tp-2': uuidv4(),
  'tp-3': uuidv4(),
  'tp-4': uuidv4(),
  'tp-5': uuidv4(),
  'tp-7': uuidv4(),
  'tp-8': uuidv4()
};

async function fixTPIds() {
  console.log('Démarrage de la correction des identifiants des TP...');
  
  for (const [oldId, newId] of Object.entries(idMapping)) {
    try {
      // Vérifier si le TP existe
      const tp = await TP.findUnique({
        where: { id: oldId }
      });
      
      if (!tp) {
        console.log(`TP ${oldId} introuvable, étape ignorée...`);
        continue;
      }
      
      // Mettre à jour l'identifiant du TP
      await TP.update({
        where: { id: oldId },
        data: { id: newId }
      });
      
      console.log(`Mis à jour : ${oldId} -> ${newId} (${tp.titre})`);
    } catch (error) {
      console.error(`Échec de la mise à jour pour ${oldId} :`, error.message);
    }
  }
  
  console.log('Correction des identifiants des TP terminée avec succès !');
  process.exit();
}

fixTPIds().catch(console.error);