// Crée le premier administrateur en ligne : npm run creer-admin -- <identifiant> "<Nom>"
// Le mot de passe est lu dans MOT_DE_PASSE, pour ne pas rester dans l'historique du terminal.
import { existsSync } from 'node:fs';
import { nouvelUtilisateur } from '@/validations';

async function principal() {
  if (existsSync('.env')) process.loadEnvFile('.env');
  const [identifiant, nom] = process.argv.slice(2);
  const compte = nouvelUtilisateur.safeParse({ identifiant, nom, role: 'ADMINISTRATEUR', droits: [], motDePasse: process.env.MOT_DE_PASSE });
  if (!compte.success) throw new Error(compte.error.issues[0].message);
  const { base } = await import('@/lib/base');
  const { creerUtilisateur } = await import('@/services/utilisateurs');
  await creerUtilisateur(compte.data);
  await base.$disconnect();
  console.log(`Compte « ${identifiant} » créé.`);
}

principal().catch((e) => { console.error(e.message); process.exit(1); });
