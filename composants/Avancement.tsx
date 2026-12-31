import type { Avancement as A } from '@/prisma/client/enums';
import { AVANCEMENTS } from '@/reglages/application';
import { Champ } from './Elements';
import { Formulaire } from './Formulaire';

/** Changer l'avancement d'un meuble. Livrer et annuler sont réservés au bureau. */
export function Avancement({ id, actuel, bureau }: { id: number; actuel: A; bureau: boolean }) {
  const choix = Object.entries(AVANCEMENTS).filter(([k]) => bureau || (k !== 'LIVRE' && k !== 'ANNULE'));
  return (
    <Formulaire key={actuel} adresse={`/api/commandes/${id}/avancement`} bouton="Mettre à jour" vider className="grid gap-3 sm:grid-cols-[12rem_1fr_auto] sm:items-end">
      <Champ nom="Avancement"><select name="avancement" className="champ" defaultValue={actuel}>{choix.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></Champ>
      <Champ nom="Note"><input name="note" className="champ" maxLength={500} placeholder="Facultatif : ce qui est fait, ce qui bloque" /></Champ>
    </Formulaire>
  );
}
