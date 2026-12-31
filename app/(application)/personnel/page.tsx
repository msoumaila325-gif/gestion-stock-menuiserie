import type { Metadata } from 'next';
import Link from 'next/link';
import { Entete, Tableau } from '@/composants/Elements';
import { exiger } from '@/lib/session';
import { suiviPersonnel } from '@/services/rapports';

export const metadata: Metadata = { title: 'Suivi du personnel' };

export default async function Page() {
  await exiger('personnel.voir');
  const menuisiers = await suiviPersonnel();
  return (
    <>
      <Entete titre="Suivi du personnel" sous="Le travail de chaque menuisier. Ouvrez un nom pour voir ses meubles et son matériel." />
      <Tableau lignes={menuisiers.length} vide="Aucun menuisier. L'administrateur peut en ajouter dans « Utilisateurs ».">
        <thead><tr><th>Menuisier</th><th className="n">À faire</th><th className="n">En cours</th><th className="n">Terminés</th></tr></thead>
        <tbody>{menuisiers.map((m) => <tr key={m.id} className="hover:bg-lin"><td><Link className="lien" href={`/personnel/${m.id}`}>{m.nom}</Link>{!m.actif && ' (compte fermé)'}{m.telephone && <span className="block text-sm text-gris">{m.telephone}</span>}</td><td className="n">{m.aFaire}</td><td className="n font-semibold">{m.enCours}</td><td className="n">{m.termines}</td></tr>)}</tbody>
      </Tableau>
    </>
  );
}
