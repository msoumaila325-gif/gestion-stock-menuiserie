'use client';
import { ChevronDown, Plus, Search } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

/** En haut de chaque page : chercher partout, et créer sans passer par le menu */
export function BarreHaut({ marque, creer }: { marque: React.ReactNode; creer: { href: string; nom: string }[] }) {
  const menu = useRef<HTMLDetailsElement>(null), chemin = usePathname();
  const fermer = () => { if (menu.current) menu.current.open = false; };
  useEffect(() => {
    fermer();
    const dehors = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === 'Escape' : !menu.current?.contains(e.target as Node)) fermer(); };
    document.addEventListener('pointerdown', dehors); document.addEventListener('keydown', dehors);
    return () => { document.removeEventListener('pointerdown', dehors); document.removeEventListener('keydown', dehors); };
  }, [chemin]);
  return (
    <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-trait bg-white px-4 py-2 sm:px-8 print:hidden">
      <div className="flex-1 lg:hidden">{marque}</div>
      <form action="/recherche" role="search" className="relative hidden max-w-xl flex-1 lg:block">
        <Search size={18} aria-hidden className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-gris" />
        <input key={chemin} name="recherche" type="search" aria-label="Chercher partout" placeholder="Chercher un article, une demande, un meuble, un client" className="champ border-transparent bg-fond pl-10" />
      </form>
      <Link href="/recherche" aria-label="Chercher partout" className="grid size-11 shrink-0 place-items-center rounded-lg text-gris hover:bg-fond lg:hidden"><Search size={22} aria-hidden /></Link>
      {creer.length > 0 && (
        <details ref={menu} className="relative ml-auto shrink-0">
          <summary className="bouton-2 list-none max-sm:px-3 [&::-webkit-details-marker]:hidden"><Plus size={20} aria-hidden /><span className="max-sm:sr-only">Créer</span><ChevronDown size={16} aria-hidden className="max-sm:hidden" /></summary>
          <ul className="absolute right-0 mt-2 w-60 rounded-xl border border-trait bg-white p-1.5 shadow-[0_12px_32px_rgb(19_28_51/.18)]">
            {creer.map((c) => <li key={c.href}><Link href={c.href} onClick={fermer} className="flex min-h-11 items-center rounded-lg px-3 font-medium hover:bg-marque-clair">{c.nom}</Link></li>)}
          </ul>
        </details>
      )}
    </div>
  );
}
