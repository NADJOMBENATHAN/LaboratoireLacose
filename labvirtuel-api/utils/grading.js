const NOTE_MAXIMALE = 20;

const POIDS = {
  equipements: 0.20,
  reactifs: 0.20,
  procedure: 0.30,
  simulation: 0.30,
};

//Evalution des choix d'equipement ou de reactifs de l'etudiant par la methode d'intersection et d'union
const similariteJaccard = (idsChoisis, idsAttendus) => {
  if (idsAttendus.length === 0) return 1;

  const choisis = new Set(idsChoisis);
  const attendus = new Set(idsAttendus);
  const union = new Set([...choisis, ...attendus]);
  if (union.size === 0) return 1;

  let intersection = 0;
  for (const id of choisis) {
    if (attendus.has(id)) intersection += 1;
  }

  return intersection / union.size;
};

// Trouver la longeur des sequences commune pour la manipulation
//  en comparant l'action de etudiant avec celui prevu par le tp
const longueurSousSequenceCommune = (sequenceA, sequenceB) => {
  const n = sequenceA.length;
  const m = sequenceB.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      if (sequenceA[i - 1] === sequenceB[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  return dp[n][m];
};

const scoreProcedure = (actionsRealisees, actionsAttendues) => {
  if (actionsAttendues.length === 0) return 1;
  const lcs = longueurSousSequenceCommune(actionsRealisees, actionsAttendues);
  return lcs / actionsAttendues.length;
};

//Calculer la note finale en ponderation avec la note obtenu pour equipement, reactif, manipulation et simulation
module.exports.calculerNoteTentative = ({
  equipementsChoisisIds,
  equipementsAttendusIds,
  reactifsChoisisIds,
  reactifsAttendusIds,
  actionsRealisees,
  actionsAttendues,
  scoreSimulation = null,
}) => {
  const scoreEquipements = similariteJaccard(
    equipementsChoisisIds,
    equipementsAttendusIds,
  );
  const scoreReactifs = similariteJaccard(
    reactifsChoisisIds,
    reactifsAttendusIds,
  );
  const scoreManipulations = scoreProcedure(actionsRealisees, actionsAttendues);

  // Si pas de score de simulation, on redistribue les pondérations
  let scoreSimulationNormalise = 0;
  if (scoreSimulation !== null && scoreSimulation !== undefined) {
    scoreSimulationNormalise = scoreSimulation / 20; // Normaliser sur 0-1
  }

  let noteBrute;
  if (scoreSimulation !== null && scoreSimulation !== undefined) {
    noteBrute =
      NOTE_MAXIMALE *
      (POIDS.equipements * scoreEquipements +
        POIDS.reactifs * scoreReactifs +
        POIDS.procedure * scoreManipulations +
        POIDS.simulation * scoreSimulationNormalise);
  } else {
    // Redistribution si pas de simulation
    const totalPoidsSansSim = POIDS.equipements + POIDS.reactifs + POIDS.procedure;
    const factor = 1 / totalPoidsSansSim;
    noteBrute =
      NOTE_MAXIMALE *
      (POIDS.equipements * factor * scoreEquipements +
        POIDS.reactifs * factor * scoreReactifs +
        POIDS.procedure * factor * scoreManipulations);
  }

  return {
    noteObtenue: Number(noteBrute.toFixed(2)),
    detail: {
      scoreEquipements: Number(scoreEquipements.toFixed(2)),
      scoreReactifs: Number(scoreReactifs.toFixed(2)),
      scoreManipulations: Number(scoreManipulations.toFixed(2)),
      scoreSimulation: scoreSimulation !== null ? Number(scoreSimulation.toFixed(2)) : null,
      ponderation: POIDS,
    },
  };
};

module.exports.NOTE_MAXIMALE = NOTE_MAXIMALE;
module.exports.POIDS = POIDS;
module.exports.similariteJaccard = similariteJaccard;
module.exports.longueurSousSequenceCommune = longueurSousSequenceCommune;
module.exports.scoreProcedure = scoreProcedure;
