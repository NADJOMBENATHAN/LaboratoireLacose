const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const {
  similariteJaccard,
  longueurSousSequenceCommune,
  scoreProcedure,
  calculerNoteTentative,
  POIDS,
} = require("../utils/grading");

describe("Grading System - Tests unitaires", () => {
  describe("Similarité Jaccard (Équipements et Réactifs)", () => {
    it("doit renvoyer 1.0 lorsque les listes sont identiques", () => {
      const choisis = ["eq1", "eq2", "eq3"];
      const attendus = ["eq1", "eq2", "eq3"];
      assert.equal(similariteJaccard(choisis, attendus), 1.0);
    });

    it("doit renvoyer 0.5 quand il y a 1 élément commun sur une union de 2", () => {
      const choisis = ["eq1"];
      const attendus = ["eq1", "eq2"];
      // intersection = 1, union = 2 -> 0.5
      assert.equal(similariteJaccard(choisis, attendus), 0.5);
    });

    it("doit renvoyer 0.0 pour des listes complètement disjointes", () => {
      const choisis = ["eqA", "eqB"];
      const attendus = ["eqC", "eqD"];
      assert.equal(similariteJaccard(choisis, attendus), 0.0);
    });

    it("doit renvoyer 1.0 si aucun élément n'est attendu", () => {
      assert.equal(similariteJaccard(["eq1"], []), 1.0);
    });
  });

  describe("Plus longue sous-séquence commune (LCS)", () => {
    it("doit trouver la longueur exacte pour une séquence identique", () => {
      const seq = ["action1", "action2", "action3"];
      assert.equal(longueurSousSequenceCommune(seq, seq), 3);
    });

    it("doit trouver les éléments dans le bon ordre malgré des actions parasites", () => {
      const realisees = ["action1", "erreur", "action2", "action3"];
      const attendues = ["action1", "action2", "action3"];
      assert.equal(longueurSousSequenceCommune(realisees, attendues), 3);
    });

    it("doit pénaliser un ordre inversé", () => {
      const realisees = ["action3", "action2", "action1"];
      const attendues = ["action1", "action2", "action3"];
      assert.equal(longueurSousSequenceCommune(realisees, attendues), 1);
    });
  });

  describe("Calcul de la note globale de la tentative", () => {
    it("doit attribuer 20/20 pour un travail parfait avec simulation à 20/20", () => {
      const res = calculerNoteTentative({
        equipementsChoisisIds: ["e1", "e2"],
        equipementsAttendusIds: ["e1", "e2"],
        reactifsChoisisIds: ["r1", "r2"],
        reactifsAttendusIds: ["r1", "r2"],
        actionsRealisees: ["a1", "a2"],
        actionsAttendues: ["a1", "a2"],
        scoreSimulation: 20,
      });

      assert.equal(res.noteObtenue, 20.0);
      assert.equal(res.detail.scoreEquipements, 1.0);
      assert.equal(res.detail.scoreReactifs, 1.0);
      assert.equal(res.detail.scoreManipulations, 1.0);
      assert.equal(res.detail.scoreSimulation, 20.0);
    });

    it("doit attribuer 0/20 pour une tentative complètement fausse ou vide", () => {
      const res = calculerNoteTentative({
        equipementsChoisisIds: [],
        equipementsAttendusIds: ["e1", "e2"],
        reactifsChoisisIds: [],
        reactifsAttendusIds: ["r1", "r2"],
        actionsRealisees: [],
        actionsAttendues: ["a1", "a2"],
        scoreSimulation: 0,
      });

      assert.equal(res.noteObtenue, 0.0);
    });

    it("doit respecter les pondérations (20% eq, 20% réactifs, 30% proc, 30% sim)", () => {
      // 100% équipements (0.2 * 20 = 4)
      // 0% réactifs (0)
      // 100% procédure (0.3 * 20 = 6)
      // 50% simulation (10/20 -> 0.5 * 0.3 * 20 = 3)
      // Total attendu : 4 + 0 + 6 + 3 = 13.0
      const res = calculerNoteTentative({
        equipementsChoisisIds: ["e1"],
        equipementsAttendusIds: ["e1"],
        reactifsChoisisIds: [],
        reactifsAttendusIds: ["r1"],
        actionsRealisees: ["a1"],
        actionsAttendues: ["a1"],
        scoreSimulation: 10,
      });

      assert.equal(res.noteObtenue, 13.0);
    });
  });
});
