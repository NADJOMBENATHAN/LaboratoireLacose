const { Utilisateur } = require("../prisma/DBInit");
const { hashpassword } = require("../utils/hash");

async function creerComptesTest() {
  console.log("--- Création des comptes de test Professeur et Administrateur ---");

  const comptes = [
    {
      nom: "Dupont",
      prenom: "Professeur",
      email: "professeur@test.com",
      motDePasseBrut: "Prof1234!",
      role: "ENSEIGNANT",
    },
    {
      nom: "Admin",
      prenom: "Super",
      email: "admin@test.com",
      motDePasseBrut: "Admin1234!",
      role: "ADMINISTRATEUR",
    },
  ];

  for (const compte of comptes) {
    try {
      const existant = await Utilisateur.findUnique({
        where: { email: compte.email },
      });

      const motDePasseHache = await hashpassword(compte.motDePasseBrut);

      if (existant) {
        // Mise à jour du mot de passe et du rôle si le compte existe déjà
        await Utilisateur.update({
          where: { email: compte.email },
          data: {
            motDePasse: motDePasseHache,
            role: compte.role,
            nom: compte.nom,
            prenom: compte.prenom,
          },
        });
        console.log(`✓ Compte existant mis à jour : ${compte.email} (${compte.role})`);
      } else {
        // Création du nouveau compte
        await Utilisateur.create({
          data: {
            nom: compte.nom,
            prenom: compte.prenom,
            email: compte.email,
            motDePasse: motDePasseHache,
            role: compte.role,
          },
        });
        console.log(`✓ Nouveau compte créé : ${compte.email} (${compte.role})`);
      }
    } catch (err) {
      console.error(`✗ Erreur pour ${compte.email} :`, err.message);
    }
  }

  console.log("\n--- Identifiants créés / vérifiés avec succès ---");
  console.log("1. Professeur (Enseignant) :");
  console.log("   - Email       : professeur@test.com");
  console.log("   - Mot de passe: Prof1234!");
  console.log("   - Rôle        : ENSEIGNANT\n");
  console.log("2. Administrateur :");
  console.log("   - Email       : admin@test.com");
  console.log("   - Mot de passe: Admin1234!");
  console.log("   - Rôle        : ADMINISTRATEUR\n");

  process.exit(0);
}

creerComptesTest().catch((err) => {
  console.error("Erreur critique :", err);
  process.exit(1);
});
