'use client';
import { ArrowDownToLine, ChartColumn, ClipboardList, HandHelping, House, LayoutGrid, type LucideIcon, Menu, Package, Ruler, ScanLine, Settings, Tags, Truck, UserCog, Users, Wrench, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef } from 'react';

const ICONES = {
  accueil: House, travaux: Ruler, commandes: LayoutGrid, demandes: ClipboardList, personnel: Users, magasin: HandHelping, articles: Package, entrees: ArrowDownToLine,
  corrections: Wrench, inventaires: ScanLine, categories: Tags, fournisseurs: Truck, rapports: ChartColumn, utilisateurs: UserCog, reglages: Settings
} satisfies Record<string, LucideIcon>;
/** Les quatre premiers que la personne a le droit d'ouvrir vont dans la barre du bas, sur téléphone */
const EN_BAS: string[] = ['accueil', 'travaux', 'magasin', 'demandes', 'articles', 'commandes', 'personnel', 'entrees'];
export type Lien = { href: string; nom: string; icone: keyof typeof ICONES; compte?: number; /** Nom court, pour la barre du bas */ court?: string };
export type Groupe = { nom: string; liens: Lien[] };

const estIci = (chemin: string, href: string) => (href === '/' ? chemin === '/' : chemin === href || chemin.startsWith(`${href}/`));
const Compte = ({ n }: { n?: number }) => (n ? <span className="rounded-md bg-attente-vif px-1.5 text-sm font-bold text-nuit tabular-nums">{n}</span> : null);

function Liens({ groupes, fermer }: { groupes: Groupe[]; fermer?: () => void }) {
  const chemin = usePathname();
  return groupes.map((g) => (
    <div key={g.nom}>
      <p className="px-3 pb-1 text-sm text-nuit-texte">{g.nom}</p>
      <ul className="grid gap-0.5">
        {g.liens.map((l) => {
          const ici = estIci(chemin, l.href), Icone = ICONES[l.icone];
          return (
            <li key={l.href}>
              <Link href={l.href} onClick={fermer} aria-current={ici ? 'page' : undefined} className={`flex min-h-10 items-center gap-2.5 rounded-lg px-3 font-medium whitespace-nowrap ${ici ? 'bg-marque text-white' : 'text-[#e4e9f4] hover:bg-nuit-2'}`}>
                <Icone size={19} strokeWidth={1.75} aria-hidden className={ici ? '' : 'text-nuit-texte'} /><span className="flex-1">{l.nom}</span><Compte n={l.compte} />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  ));
}

export function Navigation({ groupes, marque, compte }: { groupes: Groupe[]; marque: React.ReactNode; compte: React.ReactNode }) {
  const menu = useRef<HTMLDialogElement>(null), chemin = usePathname();
  const fermer = () => menu.current?.close();
  const bas = groupes.flatMap((g) => g.liens).filter((l) => l.court).sort((x, y) => EN_BAS.indexOf(x.icone) - EN_BAS.indexOf(y.icone)).slice(0, 4);
  const cote = 'flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-semibold';
  return (
    <>
      <nav aria-label="Raccourcis" className="fixed inset-x-0 bottom-0 z-20 flex border-t border-trait bg-white pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden">
        {bas.map((l) => {
          const ici = estIci(chemin, l.href), Icone = ICONES[l.icone];
          return <Link key={l.href} href={l.href} aria-current={ici ? 'page' : undefined} className={`${cote} ${ici ? 'text-marque' : 'text-gris'}`}><span className="relative"><Icone size={22} strokeWidth={ici ? 2.25 : 1.75} aria-hidden />{!!l.compte && <span className="absolute -top-1.5 left-4 min-w-4 rounded-md bg-attente-vif px-1 text-center text-xs font-bold text-nuit">{l.compte}</span>}</span>{l.court}</Link>;
        })}
        <button type="button" className={`${cote} text-gris`} onClick={() => menu.current?.showModal()}><Menu size={22} strokeWidth={1.75} aria-hidden />Menu</button>
      </nav>
      <dialog ref={menu} aria-label="Menu" onClick={(e) => e.target === menu.current && fermer()} className="m-0 ml-auto h-dvh max-h-none w-[min(320px,88vw)] bg-nuit text-white backdrop:bg-nuit/60">
        <div className="flex min-h-full flex-col gap-5 bg-nuit p-4">
          <div className="flex items-center justify-between gap-3">{marque}<button type="button" aria-label="Fermer" className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-nuit-2" onClick={fermer}><X aria-hidden /></button></div>
          <nav aria-label="Menu principal" className="grid gap-5"><Liens groupes={groupes} fermer={fermer} /></nav>
          <div className="mt-auto" onClick={fermer}>{compte}</div>
        </div>
      </dialog>
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-5 bg-nuit p-4 lg:flex print:hidden">
        {marque}
        <nav aria-label="Menu principal" className="-mx-2 grid flex-1 content-start gap-5 overflow-y-auto px-2 [scrollbar-color:#3c4a6d_transparent] [scrollbar-width:thin]"><Liens groupes={groupes} /></nav>
        <div>{compte}</div>
      </aside>
    </>
  );
}
