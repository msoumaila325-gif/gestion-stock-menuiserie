import type { Entreprise } from '@/lib/entreprise';

/** Le logo et le nom, ou la première lettre tant qu'il n'y a pas de logo. « claire » : sur un fond foncé. */
export function Marque({ entreprise: e, grande, claire }: { entreprise: Entreprise; grande?: boolean; claire?: boolean }) {
  const taille = grande ? 56 : 40;
  return (
    <div className="flex items-center gap-3">
      {e.logo
        // eslint-disable-next-line @next/next/no-img-element -- logo envoyé depuis l'écran Réglages
        ? <img src={e.logo} alt="" style={{ width: taille, height: taille }} className={`shrink-0 object-contain ${claire ? 'rounded-lg bg-white p-1' : ''}`} />
        : <span aria-hidden style={{ width: taille, height: taille }} className="grid shrink-0 place-items-center rounded-lg bg-marque text-xl font-bold text-white">{e.nom.trim()[0]?.toUpperCase()}</span>}
      <div className="leading-tight">
        <p className={`font-semibold ${grande ? 'text-xl' : ''} ${claire ? 'text-white' : ''}`}>{e.nom}</p>
        {e.activite && <p className={`text-sm ${claire ? 'text-nuit-texte' : 'text-gris'}`}>{e.activite}</p>}
      </div>
    </div>
  );
}
