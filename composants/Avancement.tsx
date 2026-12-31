import { Check } from 'lucide-react';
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

/** Les étapes du meuble, de « À faire » à « Livré » */
export function Etapes({ actuel }: { actuel: A }) {
  const etapes = ['A_FAIRE', 'EN_COURS', 'TERMINE', 'LIVRE'] as const, ici = etapes.indexOf(actuel as typeof etapes[number]);
  return (
    <ol className="mb-6 flex">
      {etapes.map((e, i) => (
        <li key={e} aria-current={i === ici ? 'step' : undefined} className="relative flex flex-1 flex-col items-center gap-1.5 text-center text-sm font-semibold">
          {i > 0 && <span aria-hidden className={`absolute top-3.5 right-1/2 h-0.5 w-full ${i <= ici ? 'bg-marque' : 'bg-[#c3cad6]'}`} />}
          <span aria-hidden className={`relative z-1 grid size-7.5 place-items-center rounded-full border-2 ${i < ici || actuel === 'LIVRE' ? 'border-marque bg-marque text-white' : i === ici ? 'border-marque bg-white' : 'border-[#c3cad6] bg-white'}`}>{i < ici || actuel === 'LIVRE' ? <Check size={16} strokeWidth={3} /> : i === ici && <span className="size-3 rounded-full bg-marque" />}</span>
          <span className={i <= ici ? '' : 'text-gris'}>{AVANCEMENTS[e]}</span>
        </li>
      ))}
    </ol>
  );
}
