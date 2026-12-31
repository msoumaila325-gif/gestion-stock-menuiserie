/** Une erreur prévue, dont le message est montré à l'utilisateur */
export class ErreurMetier extends Error {
  constructor(message: string, public statut = 400) { super(message); }
}
export const introuvable = (quoi: string) => new ErreurMetier(`${quoi} introuvable.`, 404);
export const interdit = () => new ErreurMetier("Vous n'avez pas l'autorisation de faire cela.", 403);
