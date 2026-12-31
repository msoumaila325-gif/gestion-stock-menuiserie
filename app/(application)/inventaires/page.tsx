import type { Metadata } from 'next';
import Link from 'next/link';
import { Champ, Entete, EtatI, Tableau } from '@/composants/Elements';
import { Formulaire } from '@/composants/Formulaire';
import { base } from '@/lib/base';
import { date, dateHeure, numeroInventaire } from '@/lib/format';
import { exiger } from '@/lib/session';

export const metadata: Metadata = { title: 'Inventaires' };

export default async function Page() {
  await exiger('inventaires.gerer');
  const [inventaires, categories] = await Promise.all([
    base.inventaire.findMany({ include: { auteur: true, _count: { select: { lignes: true } } }, orderBy: { id: 'desc' }, take: 100 }), base.categorie.findMany({ where: { archive: false }, orderBy: { nom: 'asc' } })
  ]);
  return (
    <>
      <Entete titre="Inventaires" sous="Comptez les articles réels, puis corrigez le stock en une fois." />
      <Formulaire adresse="/api/inventaires" bouton="Commencer à compter" apres="/inventaires/:id" className="carte mb-8 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Champ nom="Titre"><input name="titre" className="champ" required maxLength={80} defaultValue={`Inventaire du ${date(new Date())}`} /></Champ>
        <Champ nom="Articles à compter"><select name="categorieId" className="champ"><option value="">Tout le magasin</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}</select></Champ>
      </Formulaire>
      <Tableau lignes={inventaires.length} vide="Aucun inventaire.">
        <thead><tr><th>Numéro</th><th>Titre</th><th className="n">Articles</th><th>État</th><th>Commencé</th><th>Par</th></tr></thead>
        <tbody>{inventaires.map((i) => <tr key={i.id} className="hover:bg-fond"><td><Link className="lien" href={`/inventaires/${i.id}`}>{numeroInventaire(i.id)}</Link></td><td className="font-medium">{i.titre}</td><td className="n">{i._count.lignes}</td><td><EtatI etat={i.etat} /></td><td className="whitespace-nowrap">{dateHeure(i.creeLe)}</td><td>{i.auteur.nom}</td></tr>)}</tbody>
      </Tableau>
    </>
  );
}
