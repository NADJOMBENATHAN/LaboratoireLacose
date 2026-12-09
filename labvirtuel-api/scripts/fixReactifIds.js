const { Reactif } = require('../prisma/DBInit');
const { v4: uuidv4 } = require('uuid');

// Correspondance entre les anciens identifiants de réactifs et les nouveaux UUIDs
const idMapping = {
  'reactif-hcl': uuidv4(),
  'reactif-naoh': uuidv4(),
  'reactif-h2so4': uuidv4(),
  'reactif-ch3cooh': uuidv4(),
  'reactif-h3po4': uuidv4(),
  'reactif-kmno4': uuidv4(),
  'reactif-k2cr2o7': uuidv4(),
  'reactif-feso4': uuidv4(),
  'reactif-i2': uuidv4(),
  'reactif-na2s2o3': uuidv4(),
  'reactif-naclo': uuidv4(),
  'reactif-ki': uuidv4(),
  'reactif-acide-benzoique': uuidv4(),
  'reactif-na2s': uuidv4(),
  'reactif-nh3': uuidv4(),
  'reactif-ether': uuidv4(),
  'reactif-borax': uuidv4(),
  'reactif-acide-acetique': uuidv4(),
  'indicateur-bbt': uuidv4(),
  'indicateur-phenolphtaleine': uuidv4(),
  'indicateur-heliantine': uuidv4(),
  'indicateur-amidon': uuidv4(),
  'indicateur-diphenylamine': uuidv4()
};

async function fixReactifIds() {
  console.log('Démarrage de la correction des identifiants des réactifs...');
  
  for (const [oldId, newId] of Object.entries(idMapping)) {
    try {
      // Vérifier si le réactif existe
      const reactif = await Reactif.findUnique({
        where: { id: oldId }
      });
      
      if (!reactif) {
        console.log(`Réactif ${oldId} introuvable, étape ignorée...`);
        continue;
      }
      
      // Mettre à jour l'identifiant du réactif
      await Reactif.update({
        where: { id: oldId },
        data: { id: newId }
      });
      
      console.log(`Mis à jour : ${oldId} -> ${newId} (${reactif.nom})`);
    } catch (error) {
      console.error(`Échec de la mise à jour pour ${oldId} :`, error.message);
    }
  }
  
  console.log('Correction des identifiants des réactifs terminée avec succès !');
  process.exit();
}

fixReactifIds().catch(console.error);