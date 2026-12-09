/**
 * Banque commune de phrases decrivant des actions de manipulation en laboratoire.
 *
 * Elle sert deux usages :
 *  - cote administrateur : construire la procedure de reference (etapesAttendues) d'un TP,
 *    ordre par ordre ;
 *  - cote etudiant : reconstituer, dans le bon ordre, la procedure qu'il pense correcte
 *    pendant sa tentative.
 *
 * L'API compare les manipulations de l'etudiant a la procedure de reference par egalite
 * exacte de chaine de caracteres (cf. utils/grading.js, plus longue sous-sequence commune).
 * Piocher des deux cotes dans CETTE MEME liste garantit que les phrases correspondent
 * mot pour mot, et donc que la notation automatique est cohérente.
 */
export const ACTIONS_LABO = [
  'Vérifier la propreté et le bon état de la verrerie',
  'Peser le réactif solide à la balance de précision',
  'Prélever le réactif liquide à la pipette',
  'Prélever le réactif liquide à la pipette graduée',
  'Prélever le réactif liquide à la pipette jaugée',
  'Transvaser la solution dans le bécher',
  'Transvaser la solution dans l\'erlenmeyer',
  'Diluer la solution dans la fiole jaugée',
  'Ajouter l\'indicateur coloré',
  'Remplir la burette avec la solution titrante',
  'Faire le zéro de la burette',
  'Fixer la burette sur le statif',
  'Agiter la solution',
  'Chauffer doucement la solution',
  'Porter la solution à ébullition',
  'Laisser refroidir la solution',
  'Verser progressivement le réactif titrant en agitant',
  'Verser jusqu\'au changement de couleur (virage)',
  'Noter le volume versé à l\'équivalence',
  'Filtrer le mélange',
  'Rincer le précipité',
  'Sécher le précipité',
  'Décanter les deux phases dans l\'ampoule à décanter',
  'Séparer les phases après décantation',
  'Mesurer le pH de la solution',
  'Mesurer la masse volumique de la solution',
  'Étalonner l\'appareil de mesure',
  'Nettoyer et ranger le matériel utilisé',
  'Consigner les résultats dans le compte-rendu',
];
