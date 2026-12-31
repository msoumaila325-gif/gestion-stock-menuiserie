import { base } from '@/lib/base';
import { route } from '@/lib/route';
import { creerUtilisateur } from '@/services/utilisateurs';
import { nouvelUtilisateur } from '@/validations';

export const GET = route({ droit: 'admin' }, () => base.utilisateur.findMany({ select: { id: true, nom: true, identifiant: true, role: true, droits: true, actif: true }, orderBy: { nom: 'asc' } }));
export const POST = route({ droit: 'admin', corps: nouvelUtilisateur }, ({ corps }) => creerUtilisateur(corps));
