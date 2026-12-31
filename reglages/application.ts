// Les réglages simples de l'application. Changez-les ici, ils changent partout.

/** Unités proposées pour les articles */
export const UNITES = ['pièce', 'mètre', 'm²', 'feuille', 'planche', 'litre', 'kg', 'boîte', 'paquet', 'rouleau'] as const;

export const MONNAIE = 'FCFA';
export const LANGUE = 'fr-FR';
/** Heure du Mali et du Burkina Faso */
export const FUSEAU = 'Africa/Bamako';

/** Nom affiché tant que l'écran « Réglages » n'a pas été rempli */
export const ENTREPRISE_PROVISOIRE = { nom: 'Ma Menuiserie', activite: 'Meubles sur mesure', telephone: '00 00 00 00', adresse: 'Adresse à compléter' };

export const ROLES = {
  ADMINISTRATEUR: 'Administrateur',
  BUREAU: 'Bureau',
  MAGASINIER: 'Magasinier',
  MENUISIER: 'Menuisier'
} as const;

export const AVANCEMENTS = { A_FAIRE: 'À faire', EN_COURS: 'En cours', TERMINE: 'Terminé', LIVRE: 'Livré', ANNULE: 'Annulé' } as const;
export const ETATS_DEMANDE = { EN_ATTENTE: 'En attente', PARTIELLE: 'Remise en partie', REMISE: 'Remise', ANNULEE: 'Annulée' } as const;
export const ETATS_INVENTAIRE = { OUVERT: 'En cours', VALIDE: 'Validé', ANNULE: 'Annulé' } as const;
export const TYPES_MOUVEMENT = { ENTREE: 'Entrée', REMISE: 'Remise', RETOUR: 'Retour', CASSE: 'Casse ou perte', CORRECTION: 'Correction', INVENTAIRE: 'Inventaire' } as const;
