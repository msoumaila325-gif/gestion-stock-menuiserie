import { Minus, Plus } from 'lucide-react';
import { lireQuantite } from '@/lib/format';

type Props = { id?: string; nom: string; /** Nom de l'article, lu par les boutons */ article: string; valeur: string; changer: (v: string) => void; max?: number; requis?: boolean };

/** Une quantité qu'on écrit, ou qu'on change avec de gros boutons moins et plus */
export function ChampNombre({ id, nom, article, valeur, changer, max = Infinity, requis }: Props) {
  const n = lireQuantite(valeur);
  const aller = (x: number) => changer(String(Math.round(Math.min(max, Math.max(0, x)) * 100) / 100).replace('.', ','));
  const cote = 'grid w-11 shrink-0 place-items-center text-marque hover:bg-marque-clair disabled:text-[#a9b2c2] disabled:hover:bg-transparent';
  return (
    <span className="flex w-40 overflow-hidden rounded-lg border border-bord bg-white focus-within:outline-3 focus-within:outline-marque">
      <button type="button" className={cote} aria-label={`Un de moins, ${article}`} disabled={n <= 0} onClick={() => aller(n - 1)}><Minus size={18} aria-hidden /></button>
      <input id={id} className="min-h-11 w-full border-x border-trait text-center font-semibold tabular-nums outline-none" inputMode="decimal" aria-label={nom} required={requis} value={valeur} onChange={(e) => changer(e.target.value)} />
      <button type="button" className={cote} aria-label={`Un de plus, ${article}`} disabled={n >= max} onClick={() => aller(n + 1)}><Plus size={18} aria-hidden /></button>
    </span>
  );
}
