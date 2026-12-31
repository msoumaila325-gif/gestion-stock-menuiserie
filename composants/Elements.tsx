// Les petits morceaux d'écran utilisés partout.
import Link from 'next/link';
import type { Avancement, EtatDemande, EtatInventaire } from '@/prisma/client/enums';
import { AVANCEMENTS, ETATS_DEMANDE, ETATS_INVENTAIRE } from '@/reglages/application';
import { PAR_PAGE } from '@/lib/filtres';

export function Entete({ titre, sous, retour, children }: { titre: React.ReactNode; sous?: React.ReactNode; retour?: { href: string; nom: string }; children?: React.ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 print:hidden">
      <div>
        {retour && <Link href={retour.href} className="mb-1 inline-flex min-h-8 items-center text-sm font-semibold text-gris hover:text-vert">‹ {retour.nom}</Link>}
        <h1>{titre}</h1>
        {sous && <p className="mt-1 text-gris">{sous}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </header>
  );
}

export function Champ({ nom, aide, large, children }: { nom: string; aide?: string; large?: boolean; children: React.ReactNode }) {
  return (
    <label className={`block ${large ? 'sm:col-span-full' : ''}`}>
      <span className="mb-1 block font-semibold">{nom}</span>
      {children}
      {aide && <span className="mt-1 block text-sm text-gris">{aide}</span>}
    </label>
  );
}

/** Un tableau qui défile sur les petits écrans, ou un message s'il est vide */
export function Tableau({ vide, lignes, children }: { vide: React.ReactNode; lignes: number; children: React.ReactNode }) {
  if (!lignes) return <p className="rounded-lg border border-dashed border-trait px-4 py-8 text-center text-gris">{vide}</p>;
  return <div className="overflow-x-auto rounded-lg border border-trait"><table className="tableau">{children}</table></div>;
}

const TONS = {
  neutre: 'bg-lin text-encre', attente: 'bg-or-clair text-or-texte', actif: 'bg-bleu-clair text-bleu',
  bon: 'bg-vert-clair text-vert', danger: 'bg-rouge-clair text-rouge'
};
export const Etiquette = ({ ton, children }: { ton: keyof typeof TONS; children: React.ReactNode }) => <span className={`etiquette ${TONS[ton]}`}>{children}</span>;
export const EtatD = ({ etat }: { etat: EtatDemande }) => <Etiquette ton={({ EN_ATTENTE: 'attente', PARTIELLE: 'actif', REMISE: 'bon', ANNULEE: 'neutre' } as const)[etat]}>{ETATS_DEMANDE[etat]}</Etiquette>;
export const EtatC = ({ etat }: { etat: Avancement }) => <Etiquette ton={({ A_FAIRE: 'attente', EN_COURS: 'actif', TERMINE: 'bon', LIVRE: 'neutre', ANNULE: 'neutre' } as const)[etat]}>{AVANCEMENTS[etat]}</Etiquette>;
export const EtatI = ({ etat }: { etat: EtatInventaire }) => <Etiquette ton={({ OUVERT: 'actif', VALIDE: 'bon', ANNULE: 'neutre' } as const)[etat]}>{ETATS_INVENTAIRE[etat]}</Etiquette>;

/** Précédent / Suivant */
export function Pages({ page, total, filtres, base }: { page: number; total: number; filtres: Record<string, string | undefined>; base: string }) {
  const derniere = Math.max(1, Math.ceil(total / PAR_PAGE));
  if (derniere === 1) return null;
  const vers = (p: number) => `${base}?${new URLSearchParams({ ...Object.fromEntries(Object.entries(filtres).filter(([, v]) => v)) as Record<string, string>, page: String(p) })}`;
  return (
    <nav aria-label="Pages" className="mt-4 flex items-center gap-3 print:hidden">
      {page > 1 && <Link className="bouton-2" href={vers(page - 1)}>Précédent</Link>}
      <span className="text-gris">Page {page} sur {derniere}</span>
      {page < derniere && <Link className="bouton-2" href={vers(page + 1)}>Suivant</Link>}
    </nav>
  );
}

const DESSINS: [RegExp, string][] = [
  [/bois|panneau|contreplaqu|planche/i, 'M3 8l12-4 6 3-12 4zM3 8v5l6 3v-5M9 16l12-4V7M6 9.5v5'],
  [/quincaill|vis|clou|charni|serrure/i, 'M8 3h8l-1.5 4h-5zM10 7v11l2 3 2-3V7M10 10l4 2M10 13l4 2M10 16l4 2'],
  [/colle|vernis|peinture|finition/i, 'M6 8h12v12H6zM8 8V5h8v3M6 12h12M10 15.5h4'],
  [/tissu|mousse|cuir/i, 'M4 6h13a3 3 0 0 1 0 6H4zM4 12v7h13v-7M17 9h.01'],
  [/verre|miroir/i, 'M5 3h14v18H5zM8 10l4-4M8 15l8-8']
];
/** La photo de l'article, ou un dessin provisoire selon sa catégorie */
export function Vignette({ article, taille = 44 }: { article: { id: number; nom: string; photoLe: Date | null; categorie: { nom: string } }; taille?: number }) {
  const style = { width: taille, height: taille };
  // eslint-disable-next-line @next/next/no-img-element -- photo privée, déjà réduite par le navigateur
  if (article.photoLe) return <img src={`/api/articles/${article.id}/photo?v=${article.photoLe.getTime()}`} alt="" loading="lazy" style={style} className="shrink-0 rounded-md bg-lin object-cover" />;
  const dessin = DESSINS.find(([r]) => r.test(article.categorie.nom))?.[1] ?? 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8';
  return (
    <span style={style} className="grid shrink-0 place-items-center rounded-md bg-or-clair text-or-texte" aria-hidden>
      <svg viewBox="0 0 24 24" width="60%" height="60%" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round"><path d={dessin} /></svg>
    </span>
  );
}
