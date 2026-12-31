// Les petits morceaux d'écran utilisés partout.
import Link from 'next/link';
import { Armchair, Bolt, ChevronLeft, Layers, type LucideIcon, Package, PaintBucket, Search, Square } from 'lucide-react';
import type { Avancement, EtatDemande, EtatInventaire } from '@/prisma/client/enums';
import { AVANCEMENTS, ETATS_DEMANDE, ETATS_INVENTAIRE } from '@/reglages/application';
import { adresse, PAR_PAGE } from '@/lib/filtres';

export function Entete({ titre, sous, retour, children }: { titre: React.ReactNode; sous?: React.ReactNode; retour?: { href: string; nom: string }; children?: React.ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 print:hidden">
      <div>
        {retour && <Link href={retour.href} className="mb-1 inline-flex min-h-8 items-center gap-1 text-sm font-semibold text-gris hover:text-marque"><ChevronLeft size={16} aria-hidden /> {retour.nom}</Link>}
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
  if (!lignes) return <p className="carte py-10 text-center text-gris">{vide}</p>;
  return <div className="cadre-tableau"><table className="tableau">{children}</table></div>;
}

const TONS = {
  neutre: 'bg-trait text-encre', attente: 'bg-attente-clair text-attente', actif: 'bg-marque-clair text-marque',
  bon: 'bg-bon-clair text-bon', danger: 'bg-danger-clair text-danger'
};
export const Etiquette = ({ ton, children }: { ton: keyof typeof TONS; children: React.ReactNode }) => <span className={`etiquette ${TONS[ton]}`}>{children}</span>;
export const EtatD = ({ etat }: { etat: EtatDemande }) => <Etiquette ton={({ EN_ATTENTE: 'attente', PARTIELLE: 'actif', REMISE: 'bon', ANNULEE: 'neutre' } as const)[etat]}>{ETATS_DEMANDE[etat]}</Etiquette>;
export const EtatC = ({ etat }: { etat: Avancement }) => <Etiquette ton={({ A_FAIRE: 'attente', EN_COURS: 'actif', TERMINE: 'bon', LIVRE: 'neutre', ANNULE: 'neutre' } as const)[etat]}>{AVANCEMENTS[etat]}</Etiquette>;
export const EtatI = ({ etat }: { etat: EtatInventaire }) => <Etiquette ton={({ OUVERT: 'actif', VALIDE: 'bon', ANNULE: 'neutre' } as const)[etat]}>{ETATS_INVENTAIRE[etat]}</Etiquette>;

/** Précédent / Suivant */
export function Pages({ page, total, filtres, base }: { page: number; total: number; filtres: Record<string, string | undefined>; base: string }) {
  const derniere = Math.max(1, Math.ceil(total / PAR_PAGE));
  if (derniere === 1) return null;
  const vers = (p: number) => adresse(base, { ...filtres, page: String(p) });
  return (
    <nav aria-label="Pages" className="mt-4 flex items-center gap-3 print:hidden">
      {page > 1 && <Link className="bouton-2" href={vers(page - 1)}>Précédent</Link>}
      <span className="text-gris">Page {page} sur {derniere}</span>
      {page < derniere && <Link className="bouton-2" href={vers(page + 1)}>Suivant</Link>}
    </nav>
  );
}

const DESSINS: [RegExp, LucideIcon, string][] = [
  [/bois|panneau|contreplaqu|planche/i, Layers, 'bg-[#f6e7d3] text-[#7a4a12]'],
  [/quincaill|vis|clou|charni|serrure/i, Bolt, 'bg-[#e3e8f1] text-[#3a4a68]'],
  [/colle|vernis|peinture|finition/i, PaintBucket, 'bg-[#fbe3dc] text-[#8f3517]'],
  [/tissu|mousse|cuir/i, Armchair, 'bg-[#ece3f8] text-[#5b358f]'],
  [/verre|miroir/i, Square, 'bg-[#d9f0f3] text-[#13606c]']
];
export type AvecPhoto = { id: number; photoLe: Date | null; categorie: { nom: string } };
/** La photo de l'article, ou un dessin provisoire selon sa catégorie. Avec « pleine », elle remplit son cadre. */
export function Vignette({ article, taille = 44, pleine }: { article: AvecPhoto; taille?: number; pleine?: boolean }) {
  const style = pleine ? undefined : { width: taille, height: taille };
  const forme = pleine ? 'aspect-[4/3] w-full' : 'shrink-0 rounded-lg';
  // eslint-disable-next-line @next/next/no-img-element -- photo privée, déjà réduite par le navigateur
  if (article.photoLe) return <img src={`/api/articles/${article.id}/photo?v=${article.photoLe.getTime()}`} alt="" loading="lazy" style={style} className={`${forme} bg-fond object-cover`} />;
  const [, Dessin, couleurs] = DESSINS.find(([r]) => r.test(article.categorie.nom)) ?? [null, Package, 'bg-trait text-gris'];
  return <span style={style} className={`grid place-items-center ${forme} ${couleurs}`} aria-hidden><Dessin size={pleine ? 52 : taille * 0.52} strokeWidth={pleine ? 1.25 : 1.75} /></span>;
}

type Stock = { stock: number; seuil: number; demande?: number };
/** Fini, à racheter, pas assez pour les demandes, ou disponible */
export function EtatA({ a }: { a: Stock }) {
  if (a.stock === 0) return <Etiquette ton="danger">Fini</Etiquette>;
  if (a.stock <= a.seuil) return <Etiquette ton="attente">À racheter</Etiquette>;
  if ((a.demande ?? 0) > a.stock) return <Etiquette ton="attente">Pas assez</Etiquette>;
  return <Etiquette ton="bon">Disponible</Etiquette>;
}
/** La barre de stock : le trait noir est le seuil d'alerte, les hachures sont la partie déjà demandée */
export function Jauge({ a, className = '' }: { a: Stock; className?: string }) {
  const max = Math.max(a.seuil * 3, a.stock, 1), part = (n: number) => `${Math.min(100, (n / max) * 100)}%`;
  return (
    <span aria-hidden className={`relative block h-2 rounded-full bg-trait ${className}`}>
      <span className={`absolute inset-y-0 left-0 overflow-hidden rounded-full ${a.stock <= a.seuil ? 'bg-attente-vif' : 'bg-bon-vif'}`} style={{ width: part(a.stock) }}>
        {!!a.demande && a.stock > 0 && <span className="hachures absolute inset-y-0 right-0" style={{ width: `${Math.min(100, (a.demande / a.stock) * 100)}%` }} />}
      </span>
      {a.seuil > 0 && <span className="absolute -inset-y-1 w-0.5 rounded bg-encre" style={{ left: part(a.seuil) }} />}
    </span>
  );
}

/** Les premières lettres du nom, dans un rond */
export const Initiales = ({ nom, taille = 40 }: { nom: string; taille?: number }) => (
  <span aria-hidden style={{ width: taille, height: taille, fontSize: taille * 0.38 }} className="grid shrink-0 place-items-center rounded-full bg-marque-clair font-bold text-marque">{nom.trim().split(/\s+/).slice(0, 2).map((m) => m[0]?.toUpperCase()).join('')}</span>
);

/** Des onglets avec leur nombre, au-dessus d'une liste */
export function Onglets({ nom, base, filtres, cle, choix }: { nom: string; base: string; filtres: Record<string, string | undefined>; cle: string; choix: { valeur: string; nom: string; n: number; alerte?: boolean }[] }) {
  return (
    <nav aria-label={nom} className="mb-4 flex gap-1 overflow-x-auto border-b border-trait print:hidden">
      {choix.map((c) => {
        const ici = (filtres[cle] ?? '') === c.valeur;
        return (
          <Link key={c.valeur} href={adresse(base, { ...filtres, page: undefined, [cle]: c.valeur })} aria-current={ici ? 'true' : undefined} className={`flex min-h-11 shrink-0 items-center gap-2 border-b-3 px-3 font-semibold whitespace-nowrap ${ici ? 'border-marque text-marque' : 'border-transparent text-gris hover:text-encre'}`}>
            {c.nom}<span className={`rounded-md px-1.5 text-sm tabular-nums ${c.alerte && c.n ? 'bg-danger-clair text-danger' : ici ? 'bg-marque-clair' : 'bg-trait/70'}`}>{c.n}</span>
          </Link>
        );
      })}
    </nav>
  );
}

/** Le champ de recherche d'une liste, qui garde les autres filtres */
export function Chercher({ nom, exemple, filtres, children }: { nom: string; exemple: string; filtres: Record<string, string | undefined>; children?: React.ReactNode }) {
  return (
    <form className="mb-4 flex flex-wrap gap-2 print:hidden">
      {Object.entries(filtres).filter(([k, v]) => v && k !== 'recherche' && k !== 'page').map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <span className="relative min-w-44 flex-1"><Search size={18} aria-hidden className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-gris" /><input name="recherche" type="search" aria-label={nom} placeholder={exemple} defaultValue={filtres.recherche} className="champ pl-10" /></span>
      <button className="bouton-2 max-sm:hidden">Chercher</button>
      {children}
    </form>
  );
}
