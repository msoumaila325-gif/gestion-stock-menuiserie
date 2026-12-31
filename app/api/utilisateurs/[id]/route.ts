import { route } from '@/lib/route';
import { modifierUtilisateur } from '@/services/utilisateurs';
import { utilisateurModifie } from '@/validations';

/** On désactive un compte au lieu de l'effacer, pour garder son nom dans l'historique */
export const PUT = route({ droit: 'admin', corps: utilisateurModifie }, ({ id, corps, personne }) => modifierUtilisateur(id, corps, personne.id));
