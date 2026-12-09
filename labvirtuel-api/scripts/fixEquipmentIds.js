const { Equipement, TP, Tentative } = require('../prisma/DBInit');
const { v4: uuidv4 } = require('uuid');

// Correspondance entre les anciens identifiants et les nouveaux UUIDs
const idMapping = {
  'eq_burette_mohr': uuidv4(),
  'eq_pipette_graduee': uuidv4(),
  'eq_eprouvette_graduee': uuidv4(),
  'eq_pipette_jaugee': uuidv4(),
  'eq_fiole_jaugee': uuidv4(),
  'eq_becher': uuidv4(),
  'eq_erlenmeyer': uuidv4(),
  'eq_ballon': uuidv4(),
  'eq_statif': uuidv4(),
  'eq_pince': uuidv4(),
  'eq_entonnoir': uuidv4(),
  'eq_propipette': uuidv4(),
  'eq_spatule': uuidv4(),
  'eq_balance_precision': uuidv4(),
  'eq_ampoule_decanter': uuidv4(),
  'eq_anneau_support': uuidv4()
};

async function fixEquipmentIds() {
  console.log('Démarrage de la correction des identifiants des équipements...');
  
  for (const [oldId, newId] of Object.entries(idMapping)) {
    try {
      // Vérifier si l'équipement existe
      const equipment = await Equipement.findUnique({
        where: { id: oldId }
      });
      
      if (!equipment) {
        console.log(`Équipement ${oldId} introuvable, étape ignorée...`);
        continue;
      }
      
      // Mettre à jour l'identifiant de l'équipement
      await Equipement.update({
        where: { id: oldId },
        data: { id: newId }
      });
      
      console.log(`Mis à jour : ${oldId} -> ${newId} (${equipment.nom})`);
    } catch (error) {
      console.error(`Échec de la mise à jour pour ${oldId} :`, error.message);
    }
  }
  
  console.log('Correction des identifiants des équipements terminée avec succès !');
  process.exit();
}

fixEquipmentIds().catch(console.error);