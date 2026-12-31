import type { Metadata } from 'next';
import Link from 'next/link';
import { Entete, Initiales } from '@/composants/Elements';
import { exiger } from '@/lib/session';
import { suiviPersonnel } from '@/services/rapports';

export const metadata: Metadata = { title: 'Suivi du personnel' };

export default async function Page() {
  await exiger('personnel.voir');
  const menuisiers = await suiviPersonnel();
  return (
    <>
      <Entete titre="Suivi du personnel" sous="Le travail de chaque menuisier. Ouvrez un nom pour voir ses meubles et son matériel." />
      {!menuisiers.length && <p className="carte py-10 text-center text-gris">Aucun menuisier. L&apos;administrateur peut en ajouter dans « Utilisateurs ».</p>}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {menuisiers.map((m) => (
          <li key={m.id}><Link href={`/personnel/${m.id}`} className="block h-full rounded-xl border border-trait bg-white p-4 hover:border-marque">
            <span className="flex items-center gap-3"><Initiales nom={m.nom} taille={48} /><span><span className="block text-lg font-semibold">{m.nom}</span><span className="block text-sm text-gris">{m.actif ? m.telephone : 'Compte fermé'}</span></span></span>
            <span className="mt-4 flex divide-x divide-trait border-t border-trait pt-3">{[['À faire', m.aFaire], ['En cours', m.enCours], ['Terminés', m.termines]].map(([nom, n]) => <span key={nom} className="flex-1 text-center"><span className="block text-xl font-bold tabular-nums">{n}</span><span className="text-sm text-gris">{nom}</span></span>)}</span>
          </Link></li>
        ))}
      </ul>
    </>
  );
}
