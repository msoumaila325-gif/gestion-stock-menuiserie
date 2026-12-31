'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef } from 'react';

export type Groupe = { nom: string; liens: { href: string; nom: string; compte?: number }[] };

function Liens({ groupes, fermer }: { groupes: Groupe[]; fermer?: () => void }) {
  const chemin = usePathname();
  return groupes.map((g) => (
    <div key={g.nom}>
      <p className="px-3 pb-1 text-sm text-gris">{g.nom}</p>
      <ul>
        {g.liens.map((l) => {
          const ici = l.href === '/' ? chemin === '/' : chemin === l.href || chemin.startsWith(`${l.href}/`);
          return (
            <li key={l.href}>
              <Link href={l.href} onClick={fermer} aria-current={ici ? 'page' : undefined} className={`flex min-h-10 items-center justify-between rounded-md px-3 font-medium ${ici ? 'bg-vert text-white' : 'hover:bg-trait/60'}`}>
                {l.nom}{!!l.compte && <span className="rounded-full bg-or px-2 text-sm font-semibold text-encre">{l.compte}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  ));
}

export function Navigation({ groupes, marque, compte }: { groupes: Groupe[]; marque: React.ReactNode; compte: React.ReactNode }) {
  const menu = useRef<HTMLDialogElement>(null);
  const fermer = () => menu.current?.close();
  return (
    <>
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-trait bg-lin px-4 py-2 lg:hidden print:hidden">
        {marque}
        <button type="button" className="bouton-2" onClick={() => menu.current?.showModal()}>Menu</button>
      </div>
      <dialog ref={menu} aria-label="Menu" onClick={(e) => e.target === menu.current && fermer()} className="m-0 ml-auto h-dvh max-h-none w-[min(320px,88vw)] bg-lin backdrop:bg-encre/50">
        <div className="flex min-h-full flex-col gap-5 p-4">
          <button type="button" className="bouton-2 self-end" onClick={fermer}>Fermer</button>
          <nav aria-label="Menu principal" className="grid gap-5"><Liens groupes={groupes} fermer={fermer} /></nav>
          <div className="mt-auto" onClick={fermer}>{compte}</div>
        </div>
      </dialog>
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-6 overflow-y-auto border-r border-trait bg-lin p-4 lg:flex print:hidden">
        {marque}
        <nav aria-label="Menu principal" className="grid gap-5"><Liens groupes={groupes} /></nav>
        <div className="mt-auto">{compte}</div>
      </aside>
    </>
  );
}
