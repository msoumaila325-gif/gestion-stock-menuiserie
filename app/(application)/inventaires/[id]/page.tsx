import { notFound } from 'next/navigation';
import { BoutonAction } from '@/composants/BoutonAction';
import { Comptage } from '@/composants/Comptage';
import { Entete, EtatI, Tableau } from '@/composants/Elements';
import { Imprimer } from '@/composants/Imprimer';
import { base } from '@/lib/base';
import { lireNumero } from '@/lib/filtres';
import { dateHeure, nombre, numeroInventaire, quantite, signe } from '@/lib/format';
import { exiger } from '@/lib/session';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await exiger('inventaires.gerer');
  const id = lireNumero((await params).id);
  const i = id && await base.inventaire.findUnique({ where: { id }, include: { auteur: true, lignes: { include: { article: true }, orderBy: { article: { nom: 'asc' } } } } });
  if (!i) notFound();
  const comptees = i.lignes.filter((l) => l.compte !== null);
  return (
    <>
      <Entete titre={<>{i.titre} <EtatI etat={i.etat} /></>} sous={`${numeroInventaire(i.id)} · commencé le ${dateHeure(i.creeLe)} par ${i.auteur.nom}${i.valideLe ? `, validé le ${dateHeure(i.valideLe)}` : ''}`} retour={{ href: '/inventaires', nom: 'Inventaires' }}>
        <Imprimer />
        {i.etat === 'OUVERT' && <BoutonAction adresse={`/api/inventaires/${i.id}`} methode="DELETE" className="bouton-danger" question="Annuler cet inventaire ? Le stock ne change pas." oui="Annuler l'inventaire">Annuler</BoutonAction>}
      </Entete>
      {i.etat === 'OUVERT'
        ? <Comptage id={i.id} lignes={i.lignes.map((l) => ({ id: l.id, nom: l.article.nom, reference: l.article.reference, unite: l.article.unite, prevu: l.compte === null ? l.article.stock.toNumber() : l.prevu.toNumber(), compte: l.compte?.toNumber() ?? null }))} />
        : <Tableau lignes={comptees.length} vide="Aucun article compté."><thead><tr><th>Article</th><th className="n">Prévu</th><th className="n">Compté</th><th className="n">Écart</th></tr></thead>
            <tbody>{comptees.map((l) => { const ecart = l.compte!.minus(l.prevu); return <tr key={l.id}><td className="font-medium">{l.article.nom}</td><td className="n">{quantite(l.prevu, l.article.unite)}</td><td className="n">{nombre(l.compte!)}</td><td className={`n font-semibold ${ecart.isZero() ? '' : 'text-danger'}`}>{signe(ecart)}</td></tr>; })}</tbody></Tableau>}
    </>
  );
}
