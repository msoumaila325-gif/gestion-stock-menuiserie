import { numero, route } from '@/lib/route';
import { annulerDemande, modifierDemande } from '@/services/demandes';
import { demandeModifiee } from '@/validations';

export const PUT = route({ droit: 'demandes.gerer', corps: demandeModifiee }, ({ id, corps }) => modifierDemande(numero(id), corps));
/** Annule la demande. Elle reste visible dans l'historique. */
export const DELETE = route({ droit: 'demandes.gerer' }, ({ id }) => annulerDemande(numero(id)));
