// Tous les contrôles des données envoyées par les écrans.
import { z } from 'zod';
import { AVANCEMENTS, ROLES, UNITES } from '@/reglages/application';
import { LISTE_DROITS } from '@/reglages/droits';

const cles = <T extends object>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]];

const texte = (champ: string, max = 120) => z.string({ error: `${champ} : à remplir.` }).trim().min(1, `${champ} : à remplir.`).max(max, `${champ} : ${max} caractères au maximum.`);
const facultatif = (champ: string, max = 200) => z.string().trim().max(max, `${champ} : ${max} caractères au maximum.`).nullish().transform((t) => t || null);

const deuxDecimales = (n: number) => Math.abs(Math.round(n * 100) - n * 100) < 1e-6;
/** Accepte « 2,5 » comme « 2.5 » */
const lireNombre = (v: unknown) => (typeof v === 'string' ? (v.trim() ? Number(v.replace(/\s/g, '').replace(',', '.')) : undefined) : v);
const nombre = (champ: string) => z.preprocess(lireNombre, z.number({ error: `${champ} : écrivez un nombre.` }))
  .refine(deuxDecimales, `${champ} : 2 chiffres après la virgule au maximum.`).refine((n) => Math.abs(n) <= 10_000_000, `${champ} : nombre trop grand.`);
const positif = (champ: string) => nombre(champ).refine((n) => n > 0, `${champ} : le nombre doit être plus grand que zéro.`);
const zeroOuPlus = (champ: string) => nombre(champ).refine((n) => n >= 0, `${champ} : le nombre ne peut pas être négatif.`);
const prix = z.union([z.literal('').transform(() => null), z.null(), z.coerce.number({ error: 'Prix : écrivez un nombre.' }).int('Prix : sans virgule.').min(0, 'Prix : pas de nombre négatif.').max(2_000_000_000, 'Prix trop grand.')]).optional().transform((p) => p ?? null);

const id = (champ: string) => z.coerce.number({ error: `${champ} : à choisir.` }).int().min(1, `${champ} : à choisir.`);
const idFacultatif = z.union([z.literal('').transform(() => null), z.null(), z.coerce.number().int().min(1)]).optional().transform((v) => v ?? null);
const personneFacultative = z.string().nullish().transform((v) => v || null);

/** Une liste d'articles avec leurs quantités, sans doublon */
const lignes = <S extends z.ZodRawShape>(forme: S) => z.array(z.object({ articleId: id('Article'), quantite: positif('Quantité'), ...forme }))
  .min(1, 'Ajoutez au moins un article.').max(200, '200 articles au maximum.')
  .refine((l) => new Set(l.map((x) => (x as { articleId: number }).articleId)).size === l.length, 'Un article est écrit deux fois dans la liste.');

export const nomSeul = z.object({ nom: texte('Nom', 60) });
export const archivage = z.object({ archive: z.boolean() });

export const article = z.object({
  reference: texte('Référence', 30), nom: texte('Nom'), categorieId: id('Catégorie'),
  unite: z.enum(UNITES, { error: 'Unité : à choisir.' }), seuil: zeroOuPlus("Seuil d'alerte"), prixAchat: prix
});
export const nouvelArticle = article.extend({ stockDepart: zeroOuPlus('Stock de départ').optional() });

export const fournisseur = z.object({ nom: texte('Nom'), telephone: facultatif('Téléphone', 40), adresse: facultatif('Adresse') });

export const entree = z.object({ fournisseurId: idFacultatif, note: facultatif('Note', 500), lignes: lignes({ prixUnitaire: prix }) });

export const demande = z.object({ menuisierId: texte('Menuisier'), commandeId: idFacultatif, note: facultatif('Note', 500), lignes: lignes({}) });
export const demandeModifiee = demande.extend({ version: z.number().int() });

/** Quantités remises ou rendues, ligne par ligne */
export const quantites = z.object({
  lignes: z.array(z.object({ id: id('Ligne'), quantite: zeroOuPlus('Quantité') })).max(200)
    .refine((l) => new Set(l.map((x) => x.id)).size === l.length, 'Une ligne est écrite deux fois.')
});
export const remise = quantites.extend({ version: z.number().int() });

export const correction = z.discriminatedUnion('type', [
  z.object({ type: z.literal('CASSE'), articleId: id('Article'), quantite: positif('Quantité'), motif: texte('Motif', 200) }),
  z.object({ type: z.literal('CORRECTION'), articleId: id('Article'), quantite: nombre('Quantité').refine((n) => n !== 0, 'Quantité : écrivez un nombre différent de zéro.'), motif: texte('Motif', 200) })
], { error: 'Choisissez le type de changement.' });

export const inventaire = z.object({ titre: texte('Titre', 80), categorieId: idFacultatif });
export const comptage = z.object({ lignes: z.array(z.object({ id: id('Ligne'), compte: z.union([z.null(), zeroOuPlus('Quantité comptée')]) })).max(5000) });

export const commande = z.object({
  client: texte('Client'), telephone: facultatif('Téléphone', 40), meuble: texte('Meuble'), description: facultatif('Description', 1000),
  menuisierId: personneFacultative,
  datePrevue: z.union([z.literal('').transform(() => null), z.null(), z.iso.date('Date incorrecte.').transform((d) => new Date(d))]).optional().transform((d) => d ?? null)
});
export const avancement = z.object({ avancement: z.enum(cles(AVANCEMENTS), { error: 'Avancement : à choisir.' }), note: facultatif('Note', 500) });

const motDePasse = z.string().min(8, 'Mot de passe : 8 caractères au minimum.').max(128, 'Mot de passe trop long.');
export const utilisateur = z.object({
  nom: texte('Nom', 80), telephone: facultatif('Téléphone', 40),
  identifiant: z.string().trim().toLowerCase().regex(/^[a-z0-9._-]{2,30}$/, 'Identifiant : 2 à 30 lettres sans accent, chiffres, points ou tirets.'),
  role: z.enum(cles(ROLES), { error: 'Rôle : à choisir.' }), droits: z.array(z.enum(LISTE_DROITS as [string, ...string[]])).transform((d) => [...new Set(d)]),
  actif: z.boolean()
});
export const nouvelUtilisateur = utilisateur.omit({ actif: true }).extend({ motDePasse });
export const utilisateurModifie = utilisateur.extend({ motDePasse: z.union([z.literal(''), motDePasse]).optional() });

export const entreprise = z.object({ nom: texte('Nom', 80), activite: facultatif('Activité', 80), telephone: facultatif('Téléphone', 60), adresse: facultatif('Adresse') });
