import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import { base } from '@/lib/base';
import { DROITS_PAR_ROLE, peut } from '@/reglages/droits';
import { archiverArticle, creerArticle, dejaDemandees } from '@/services/articles';
import { changerAvancement, creerCommande } from '@/services/commandes';
import { annulerDemande, creerDemande, modifierDemande, remettre, reprendre } from '@/services/demandes';
import { enregistrerEntree } from '@/services/entrees';
import { annulerInventaire, enregistrerComptage, ouvrirInventaire, validerInventaire } from '@/services/inventaires';
import { filtreMouvements } from '@/services/rapports';
import { changerStock } from '@/services/stock';
import { creerUtilisateur, modifierUtilisateur } from '@/services/utilisateurs';
import * as v from '@/validations';

let auteur = '', menuisier = '', autre = '', categorieId = 0, n = 0;
let bois = 0, vis = 0;

const compte = (identifiant: string, role: 'ADMINISTRATEUR' | 'MENUISIER') =>
  creerUtilisateur({ nom: identifiant, identifiant, telephone: null, role, droits: [], motDePasse: 'motdepasse' }).then((u) => u.id);
const article = (stockDepart: number) => creerArticle({ reference: `R${++n}`, nom: `Article ${n}`, categorieId, unite: 'pièce', seuil: 2, prixAchat: null, stockDepart }, auteur).then((a) => a.id);
const stock = async (id: number) => (await base.article.findUniqueOrThrow({ where: { id } })).stock.toNumber();
const lire = (id: number) => base.demande.findUniqueOrThrow({ where: { id }, include: { lignes: { orderBy: { articleId: 'asc' } } } });
const demander = (lignes: [number, number][]) => creerDemande({ menuisierId: menuisier, commandeId: null, note: null, lignes: lignes.map(([articleId, quantite]) => ({ articleId, quantite })) }, auteur).then((d) => d.id);
/** Remet les quantités données, dans l'ordre des articles */
async function donner(id: number, ...q: number[]) {
  const d = await lire(id);
  return remettre(id, d.lignes.map((l, i) => ({ id: l.id, quantite: q[i] ?? 0 })), d.version, auteur);
}

beforeAll(async () => {
  auteur = await compte('chef', 'ADMINISTRATEUR'); menuisier = await compte('menuisier', 'MENUISIER'); autre = await compte('autre', 'MENUISIER');
  categorieId = (await base.categorie.create({ data: { nom: 'Bois' } })).id;
});
beforeEach(async () => { bois = await article(10); vis = await article(5); });
afterAll(async () => {
  // Pour chaque article, le stock doit toujours être la somme de ses mouvements.
  const articles = await base.article.findMany({ include: { mouvements: true } });
  for (const a of articles) expect(a.mouvements.reduce((s, m) => s + m.quantite.toNumber(), 0)).toBeCloseTo(a.stock.toNumber(), 6);
  await base.$disconnect();
});

test('une demande ne change pas le stock, la remise le baisse', async () => {
  const id = await demander([[bois, 4], [vis, 2]]);
  expect(await stock(bois)).toBe(10);
  expect((await dejaDemandees()).get(bois)).toBe(4);
  await donner(id, 4, 2);
  expect([await stock(bois), await stock(vis)]).toEqual([6, 3]);
  expect((await lire(id)).etat).toBe('REMISE');
  expect((await dejaDemandees()).get(bois)).toBeUndefined();
});

test('une remise en deux fois', async () => {
  const id = await demander([[bois, 4]]);
  await donner(id, 1.5);
  expect((await lire(id)).etat).toBe('PARTIELLE');
  expect(await stock(bois)).toBe(8.5);
  await expect(donner(id, 3)).rejects.toThrow('plus que la quantité demandée');
  await donner(id, 2.5);
  expect((await lire(id)).etat).toBe('REMISE');
  expect(await stock(bois)).toBe(6);
});

test("s'il manque un article, rien n'est enregistré", async () => {
  const id = await demander([[bois, 3], [vis, 50]]);
  await expect(donner(id, 3, 50)).rejects.toThrow('Stock insuffisant');
  expect([await stock(bois), await stock(vis)]).toEqual([10, 5]);
  expect((await lire(id)).etat).toBe('EN_ATTENTE');
});

test('deux validations au même instant ne sortent les articles qu’une fois', async () => {
  const id = await demander([[bois, 4]]);
  const d = await lire(id), q = [{ id: d.lignes[0].id, quantite: 4 }];
  const r = await Promise.allSettled([remettre(id, q, d.version, auteur), remettre(id, q, d.version, auteur), remettre(id, q, d.version, auteur)]);
  expect(r.filter((x) => x.status === 'fulfilled')).toHaveLength(1);
  expect(await stock(bois)).toBe(6);
});

test('deux demandes en même temps ne rendent jamais le stock négatif', async () => {
  const [a, b] = [await demander([[bois, 7]]), await demander([[bois, 7]])];
  const r = await Promise.allSettled([donner(a, 7), donner(b, 7)]);
  expect(r.filter((x) => x.status === 'fulfilled')).toHaveLength(1);
  expect(await stock(bois)).toBe(3);
});

test('modifier une demande : possible avant la remise, refusé après ou sur une ancienne page', async () => {
  const id = await demander([[bois, 4]]);
  const nouvelle = { menuisierId: menuisier, commandeId: null, note: null, lignes: [{ articleId: vis, quantite: 1 }] };
  await modifierDemande(id, { ...nouvelle, version: 1 });
  await expect(modifierDemande(id, { ...nouvelle, version: 1 })).rejects.toThrow('Rechargez');
  await donner(id, 1);
  await expect(modifierDemande(id, { ...nouvelle, version: 3 })).rejects.toThrow('ne peut plus être modifiée');
  await expect(annulerDemande(id)).rejects.toThrow('déjà terminée');
});

test('un surplus revient en stock, sans dépasser ce qui a été remis', async () => {
  const id = await demander([[bois, 4]]);
  await donner(id, 4);
  const [l] = (await lire(id)).lignes;
  await reprendre(id, [{ id: l.id, quantite: 1 }], auteur);
  expect(await stock(bois)).toBe(7);
  await expect(reprendre(id, [{ id: l.id, quantite: 4 }], auteur)).rejects.toThrow('dépasse');
});

test('arrêter une demande remise en partie garde ce qui est sorti', async () => {
  const id = await demander([[bois, 4]]);
  await donner(id, 1);
  await annulerDemande(id);
  expect((await lire(id)).etat).toBe('REMISE');
  expect(await stock(bois)).toBe(9);
  const jamaisRemise = await demander([[bois, 1]]);
  await annulerDemande(jamaisRemise);
  expect((await lire(jamaisRemise)).etat).toBe('ANNULEE');
});

test('une livraison augmente le stock et retient le dernier prix', async () => {
  await enregistrerEntree({ fournisseurId: null, note: null, lignes: [{ articleId: bois, quantite: 2.5, prixUnitaire: 900 }] }, auteur);
  expect(await stock(bois)).toBe(12.5);
  expect((await base.article.findUniqueOrThrow({ where: { id: bois } })).prixAchat).toBe(900);
});

test('une casse ne peut pas dépasser le stock', async () => {
  const casser = (q: number) => base.$transaction((tx) => changerStock(tx, { articleId: vis, type: 'CASSE', quantite: -q, auteurId: auteur }));
  await expect(casser(6)).rejects.toThrow('Stock insuffisant');
  await casser(5);
  expect(await stock(vis)).toBe(0);
});

test("l'inventaire reste juste si des articles sortent après le comptage", async () => {
  const { id } = await ouvrirInventaire({ titre: 'Test', categorieId: null }, auteur);
  await base.$transaction((tx) => changerStock(tx, { articleId: bois, type: 'CASSE', quantite: -2, auteurId: auteur }));
  const lignes = await base.ligneInventaire.findMany({ where: { inventaireId: id } });
  await enregistrerComptage(id, [{ id: lignes.find((l) => l.articleId === bois)!.id, compte: 7 }]);
  await base.$transaction((tx) => changerStock(tx, { articleId: bois, type: 'CASSE', quantite: -3, auteurId: auteur }));
  await validerInventaire(id, auteur);
  expect(await stock(bois)).toBe(4);
  expect(await stock(vis)).toBe(5);
  await expect(validerInventaire(id, auteur)).rejects.toThrow('déjà terminé');
  await expect(annulerInventaire(id)).rejects.toThrow('déjà terminé');
});

test('un article demandé ne peut pas être retiré', async () => {
  const id = await demander([[bois, 1]]);
  await expect(archiverArticle(bois, true)).rejects.toThrow('demande en attente');
  await annulerDemande(id);
  await archiverArticle(bois, true);
  await expect(demander([[bois, 1]])).rejects.toThrow("n'est plus utilisé");
});

test('un menuisier ne change que ses propres meubles, et ne livre pas', async () => {
  const { id } = await creerCommande({ client: 'A', meuble: 'Lit', telephone: null, description: null, datePrevue: null, menuisierId: menuisier }, auteur);
  const personne = (p: string) => ({ id: p, nom: '', identifiant: '', role: 'MENUISIER' as const, droits: [] });
  await changerAvancement(id, { avancement: 'EN_COURS', note: null }, personne(menuisier));
  await expect(changerAvancement(id, { avancement: 'TERMINE', note: null }, personne(autre))).rejects.toThrow('autorisation');
  await expect(changerAvancement(id, { avancement: 'LIVRE', note: null }, personne(menuisier))).rejects.toThrow('bureau');
});

test('les autorisations', async () => {
  const p = (role: keyof typeof DROITS_PAR_ROLE, droits: string[] = DROITS_PAR_ROLE[role]) => ({ role, droits });
  expect(peut(p('MAGASINIER'), 'remises.valider')).toBe(true);
  expect(peut(p('BUREAU'), 'remises.valider')).toBe(false);
  expect(peut(p('MENUISIER'), 'articles.voir')).toBe(false);
  expect(peut(p('MENUISIER', ['articles.voir']), 'articles.voir')).toBe(true);
  expect(peut(p('BUREAU', ['admin']), 'admin')).toBe(false);
  const moi = { nom: 'chef', identifiant: 'chef', telephone: null, droits: [], actif: true };
  await expect(modifierUtilisateur(auteur, { ...moi, role: 'BUREAU' }, auteur)).rejects.toThrow('vos propres droits');
});

test('les saisies incorrectes sont refusées', () => {
  const quantite = (q: unknown) => v.demande.safeParse({ menuisierId: 'x', commandeId: '', lignes: [{ articleId: 1, quantite: q }] });
  expect(quantite('2,5').data?.lignes[0].quantite).toBe(2.5);
  for (const q of ['', '0', '-1', 'abc', '1,234', 'Infinity', null]) expect(quantite(q).success, String(q)).toBe(false);
  expect(v.demande.safeParse({ menuisierId: 'x', lignes: [{ articleId: 1, quantite: 1 }, { articleId: 1, quantite: 2 }] }).success).toBe(false);
  expect(v.comptage.parse({ lignes: [{ id: 1, compte: null }, { id: 2, compte: '0' }] }).lignes.map((l) => l.compte)).toEqual([null, 0]);
  expect(filtreMouvements({ type: 'toString', du: 'hier' })).toMatchObject({ type: undefined, creeLe: { gte: undefined } });
});
