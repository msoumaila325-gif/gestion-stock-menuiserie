import { base } from '@/lib/base';
import { route } from '@/lib/route';
import { listerMouvements } from '@/services/rapports';
import { changerStock } from '@/services/stock';
import { correction } from '@/validations';

export const GET = route({ droit: 'rapports.voir' }, ({ requete }) => listerMouvements(Object.fromEntries(requete.nextUrl.searchParams), 100));

/** Casse, perte ou correction. Les autres mouvements viennent des livraisons, demandes et inventaires. */
export const POST = route({ droit: 'stock.corriger', corps: correction }, ({ corps, personne }) =>
  base.$transaction((tx) => changerStock(tx, { ...corps, quantite: corps.type === 'CASSE' ? -corps.quantite : corps.quantite, auteurId: personne.id })));
