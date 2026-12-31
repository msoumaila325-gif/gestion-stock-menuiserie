import type { Metadata } from 'next';
import { Entete } from '@/composants/Elements';
import { Imprimer } from '@/composants/Imprimer';
import { Marque } from '@/composants/Marque';
import { entreprise } from '@/lib/entreprise';
import { dateHeure, jour, nombre, numeroCommande, numeroDemande, quantite } from '@/lib/format';
import { exiger } from '@/lib/session';
import { ETATS_DEMANDE } from '@/reglages/application';
import { lireDemande } from '@/services/lecture-demande';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  return { title: `Fiche ${numeroDemande(Number((await params).id) || 0)}` };
}

/** La fiche que le menuisier apporte au magasin */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const [personne, e] = await Promise.all([exiger(), entreprise()]);
  const d = await lireDemande((await params).id, personne);
  const partielle = d.lignes.some((l) => !l.remis.isZero());
  return (
    <>
      <Entete titre="Fiche à imprimer" sous="Donnez-la au menuisier, il la porte au magasin." retour={{ href: `/demandes/${d.id}`, nom: 'Retour à la demande' }}><Imprimer className="bouton">Imprimer la fiche</Imprimer></Entete>
      <article className="mx-auto max-w-[210mm] rounded-lg border border-trait bg-white p-6 sm:p-10 print:max-w-none print:border-0 print:p-0">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-encre pb-4">
          <div><Marque entreprise={e} /><p className="mt-2 text-sm">{[e.telephone, e.adresse].filter(Boolean).join(' · ')}</p></div>
          <div className="text-right"><p className="text-sm">Demande de matériel</p><p className="text-3xl font-bold">{numeroDemande(d.id)}</p><p className="text-sm">{dateHeure(d.creeLe)}</p></div>
        </div>
        {d.etat !== 'EN_ATTENTE' && <p className="mt-4 border border-encre px-3 py-2 font-semibold">État : {ETATS_DEMANDE[d.etat]}</p>}
        <dl className="my-5 grid grid-cols-2 gap-x-8 gap-y-3">
          <div><dt className="text-sm">Menuisier</dt><dd className="text-lg font-semibold">{d.menuisier.nom}</dd></div>
          <div><dt className="text-sm">Meuble</dt><dd className="text-lg font-semibold">{d.commande?.meuble ?? 'Sans commande'}</dd>{d.commande && <dd className="text-sm">{numeroCommande(d.commande.id)} · {d.commande.client}{d.commande.datePrevue && ` · pour le ${jour(d.commande.datePrevue)}`}</dd>}</div>
        </dl>
        <table className="w-full border-collapse [&_td]:border [&_td]:border-encre [&_td]:px-2 [&_td]:py-2 [&_th]:border [&_th]:border-encre [&_th]:px-2 [&_th]:py-1.5 [&_th]:text-left [&_tr]:break-inside-avoid">
          <thead><tr><th>N°</th><th>Article</th><th>Demandé</th>{partielle && <th>Déjà remis</th>}<th className="w-28">Remis</th></tr></thead>
          <tbody>{d.lignes.map((l, i) => <tr key={l.id}><td>{i + 1}</td><td><span className="font-semibold">{l.article.nom}</span> <span className="text-sm">({l.article.reference})</span></td><td className="font-semibold whitespace-nowrap">{quantite(l.quantite, l.article.unite)}</td>{partielle && <td>{nombre(l.remis)}</td>}<td /></tr>)}</tbody>
        </table>
        {d.note && <p className="mt-4 whitespace-pre-line"><span className="font-semibold">Note : </span>{d.note}</p>}
        <div className="mt-10 grid grid-cols-2 gap-10 break-inside-avoid"><p className="h-24 border-t border-encre pt-2">Signature du menuisier</p><p className="h-24 border-t border-encre pt-2">Signature du magasinier</p></div>
        <p className="text-sm">Préparée par {d.auteur.nom}. Version {d.version} de la fiche.</p>
      </article>
    </>
  );
}
