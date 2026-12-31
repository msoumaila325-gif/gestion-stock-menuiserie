import type { Role } from '@/prisma/client/enums';

/** Toutes les autorisations qu'on peut cocher pour un utilisateur */
export const DROITS = {
  'articles.voir': 'Voir le stock et les articles',
  'articles.gerer': 'Ajouter et modifier les articles, catégories et fournisseurs',
  'prix.voir': "Voir les prix d'achat",
  'entrees.gerer': 'Enregistrer les livraisons',
  'demandes.voir': 'Voir toutes les demandes de matériel',
  'demandes.gerer': 'Créer, modifier et annuler les demandes',
  'remises.valider': 'Remettre les articles et reprendre les surplus',
  'stock.corriger': 'Noter une casse ou corriger le stock',
  'inventaires.gerer': 'Faire les inventaires',
  'commandes.voir': 'Voir toutes les commandes des clients',
  'commandes.gerer': 'Créer et modifier les commandes',
  'personnel.voir': 'Suivre le travail de tout le personnel',
  'rapports.voir': "Voir l'historique et exporter vers Excel"
} as const;

export type Droit = keyof typeof DROITS;
export const LISTE_DROITS = Object.keys(DROITS) as Droit[];

/** Autorisations cochées au départ selon le rôle. L'administrateur a toujours tout. */
export const DROITS_PAR_ROLE: Record<Role, Droit[]> = {
  ADMINISTRATEUR: LISTE_DROITS,
  BUREAU: ['articles.voir', 'articles.gerer', 'prix.voir', 'demandes.voir', 'demandes.gerer', 'commandes.voir', 'commandes.gerer', 'personnel.voir', 'rapports.voir'],
  MAGASINIER: ['articles.voir', 'articles.gerer', 'prix.voir', 'entrees.gerer', 'demandes.voir', 'remises.valider', 'stock.corriger', 'inventaires.gerer', 'rapports.voir'],
  // Le menuisier voit toujours ses propres travaux et demandes, sans rien cocher.
  MENUISIER: []
};

export type Personne = { id: string; nom: string; identifiant: string; role: Role; droits: string[] };

/** « admin » = réservé à l'administrateur (comptes et réglages) */
export function peut(personne: Pick<Personne, 'role' | 'droits'>, droit: Droit | 'admin') {
  return personne.role === 'ADMINISTRATEUR' || (droit !== 'admin' && personne.droits.includes(droit));
}
