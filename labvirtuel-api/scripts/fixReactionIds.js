const { Reaction } = require('../prisma/DBInit');
const { v4: uuidv4 } = require('uuid');

// Correspondance entre les anciens identifiants de réactions et les nouveaux UUIDs
const idMapping = {
  'reaction-hcl-naoh': uuidv4(),
  'reaction-h2so4-naoh': uuidv4(),
  'reaction-ch3cooh-naoh': uuidv4(),
  'reaction-h3po4-naoh': uuidv4(),
  'reaction-melange-h2so4-h3po4-naoh': uuidv4(),
  'reaction-dosage-retour-nh3': uuidv4(),
  'reaction-preparation-hcl-n10': uuidv4(),
  'reaction-fe2-mno4': uuidv4(),
  'reaction-fe2-cr2o7': uuidv4(),
  'reaction-i2-thiosulfate': uuidv4(),
  'reaction-bunsen-etape1': uuidv4(),
  'reaction-bunsen-global': uuidv4(),
  'reaction-acide-benzoique-naoh': uuidv4()
};

async function fixReactionIds() {
  console.log('Démarrage de la correction des identifiants des réactions...');
  
  for (const [oldId, newId] of Object.entries(idMapping)) {
    try {
      // Vérifier si la réaction existe
      const reaction = await Reaction.findUnique({
        where: { id: oldId }
      });
      
      if (!reaction) {
        console.log(`Réaction ${oldId} introuvable, étape ignorée...`);
        continue;
      }
      
      // Mettre à jour l'identifiant de la réaction
      await Reaction.update({
        where: { id: oldId },
        data: { id: newId }
      });
      
      console.log(`Mis à jour : ${oldId} -> ${newId} (${reaction.equation})`);
    } catch (error) {
      console.error(`Échec de la mise à jour pour ${oldId} :`, error.message);
    }
  }
  
  console.log('Correction des identifiants des réactions terminée avec succès !');
  process.exit();
}

fixReactionIds().catch(console.error);