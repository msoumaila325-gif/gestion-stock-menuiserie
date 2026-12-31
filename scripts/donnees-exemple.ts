// Données provisoires, pour essayer l'application. Elles ne sont ajoutées que dans une base vide,
// et jamais en ligne (npm start et npm run migrer ne lancent pas ce fichier).
import { base } from '@/lib/base';
import { DROITS_PAR_ROLE } from '@/reglages/droits';
import { ENTREPRISE_PROVISOIRE } from '@/reglages/application';
import { creerArticle } from '@/services/articles';
import { changerAvancement, creerCommande } from '@/services/commandes';
import { creerDemande, remettre } from '@/services/demandes';
import { enregistrerEntree } from '@/services/entrees';
import { creerUtilisateur } from '@/services/utilisateurs';

const MOT_DE_PASSE = 'atelier2026';

const ARTICLES: [string, string, string, string, number, number, number][] = [
  // référence, nom, catégorie, unité, seuil, prix, stock
  ['CP-18', 'Contreplaqué 18 mm', 'Bois et panneaux', 'feuille', 5, 18500, 24],
  ['MDF-16', 'Panneau MDF 16 mm', 'Bois et panneaux', 'feuille', 5, 14000, 4],
  ['PL-ACA', "Planche d'acajou", 'Bois et panneaux', 'planche', 10, 9500, 36],
  ['TAS-40', 'Tasseau 40 x 40', 'Bois et panneaux', 'mètre', 20, 900, 85],
  ['VIS-35', 'Vis 35 mm', 'Quincaillerie', 'boîte', 4, 2500, 15],
  ['CHA-01', 'Charnière invisible', 'Quincaillerie', 'pièce', 20, 750, 60],
  ['POI-01', 'Poignée de porte', 'Quincaillerie', 'pièce', 10, 1500, 8],
  ['GLI-45', 'Glissière de tiroir 45 cm', 'Quincaillerie', 'paquet', 6, 3500, 14],
  ['COL-01', 'Colle à bois', 'Colle et finition', 'kg', 5, 3000, 12.5],
  ['VER-01', 'Vernis brillant', 'Colle et finition', 'litre', 5, 4500, 0],
  ['TIS-01', 'Tissu pour fauteuil', 'Tissu et mousse', 'mètre', 10, 4000, 30],
  ['MOU-10', 'Mousse 10 cm', 'Tissu et mousse', 'pièce', 3, 12000, 7]
];

async function principal() {
  if (await base.utilisateur.count()) return;
  await base.entreprise.upsert({ where: { id: 1 }, create: { id: 1, ...ENTREPRISE_PROVISOIRE }, update: {} });

  const compte = (nom: string, identifiant: string, role: keyof typeof DROITS_PAR_ROLE) =>
    creerUtilisateur({ nom, identifiant, telephone: null, role, droits: role === 'ADMINISTRATEUR' ? [] : DROITS_PAR_ROLE[role], motDePasse: MOT_DE_PASSE }).then((u) => u.id);
  const admin = await compte('Administrateur', 'admin', 'ADMINISTRATEUR');
  const bureau = await compte('Personne du bureau', 'bureau', 'BUREAU');
  const magasin = await compte('Magasinier', 'magasin', 'MAGASINIER');
  const un = await compte('Menuisier 1', 'menuisier1', 'MENUISIER');
  const deux = await compte('Menuisier 2', 'menuisier2', 'MENUISIER');

  const categories = new Map<string, number>();
  for (const nom of new Set(ARTICLES.map((a) => a[2]))) categories.set(nom, (await base.categorie.create({ data: { nom } })).id);
  const ids = new Map<string, number>();
  for (const [reference, nom, categorie, unite, seuil, prixAchat, stockDepart] of ARTICLES)
    ids.set(reference, (await creerArticle({ reference, nom, categorieId: categories.get(categorie)!, unite: unite as 'pièce', seuil, prixAchat, stockDepart }, admin)).id);
  const a = (reference: string, quantite: number) => ({ articleId: ids.get(reference)!, quantite });

  const fournisseur = await base.fournisseur.create({ data: { nom: 'Fournisseur exemple', telephone: '00 00 00 00' } });
  await enregistrerEntree({ fournisseurId: fournisseur.id, note: 'Livraison exemple', lignes: [{ ...a('CP-18', 10), prixUnitaire: 18500 }, { ...a('CHA-01', 40), prixUnitaire: 750 }] }, magasin);

  const dans = (jours: number) => new Date(new Date(Date.now() + jours * 864e5).toISOString().slice(0, 10));
  const commande = (meuble: string, client: string, menuisierId: string | null, jours: number, description: string | null = null) =>
    creerCommande({ meuble, client, telephone: null, description, menuisierId, datePrevue: dans(jours) }, bureau).then((c) => c.id);
  const armoire = await commande('Armoire 3 portes', 'Client exemple A', un, 10, 'Hauteur 2,20 m, largeur 1,80 m, couleur acajou.');
  const fauteuils = await commande('2 fauteuils', 'Client exemple B', deux, 5);
  const lit = await commande('Lit 2 places', 'Client exemple C', un, 20);
  await commande('Bibliothèque murale', 'Client exemple D', null, 30);

  const { id } = await creerDemande({ menuisierId: un, commandeId: armoire, note: null, lignes: [a('CP-18', 6), a('CHA-01', 9), a('VIS-35', 2)] }, bureau);
  const demande = await base.demande.findUniqueOrThrow({ where: { id }, include: { lignes: true } });
  await remettre(id, demande.lignes.map((l) => ({ id: l.id, quantite: l.quantite.toNumber() })), demande.version, magasin);
  await creerDemande({ menuisierId: deux, commandeId: fauteuils, note: null, lignes: [a('TIS-01', 8), a('MOU-10', 4), a('VER-01', 1)] }, bureau);
  await creerDemande({ menuisierId: un, commandeId: lit, note: null, lignes: [a('PL-ACA', 8), a('COL-01', 1.5)] }, bureau);
  await changerAvancement(armoire, { avancement: 'EN_COURS', note: 'Les panneaux sont coupés' }, { id: un, nom: '', identifiant: '', role: 'MENUISIER', droits: [] });

  console.log(`\nDonnées provisoires ajoutées. Comptes : admin, bureau, magasin, menuisier1, menuisier2. Mot de passe : ${MOT_DE_PASSE}\n`);
}

principal().then(() => base.$disconnect()).catch((e) => { console.error(e); process.exit(1); });
