import type { Metadata } from 'next';
import { BoutonAction } from '@/composants/BoutonAction';
import { Champ, Entete } from '@/composants/Elements';
import { Formulaire } from '@/composants/Formulaire';
import { base } from '@/lib/base';
import { exiger } from '@/lib/session';

export const metadata: Metadata = { title: 'Fournisseurs' };

const Champs = ({ f }: { f?: { nom: string; telephone: string | null; adresse: string | null } }) => (
  <div className="grid gap-4 sm:grid-cols-3">
    <Champ nom="Nom"><input name="nom" className="champ" required maxLength={120} defaultValue={f?.nom} /></Champ>
    <Champ nom="Téléphone"><input name="telephone" type="tel" className="champ" maxLength={40} defaultValue={f?.telephone ?? ''} /></Champ>
    <Champ nom="Adresse"><input name="adresse" className="champ" maxLength={200} defaultValue={f?.adresse ?? ''} /></Champ>
  </div>
);

export default async function Page() {
  await exiger('articles.gerer');
  const fournisseurs = await base.fournisseur.findMany({ orderBy: [{ archive: 'asc' }, { nom: 'asc' }] });
  return (
    <>
      <Entete titre="Fournisseurs" sous="Ceux qui livrent le magasin." />
      <Formulaire adresse="/api/fournisseurs" bouton="Ajouter le fournisseur" vider className="carte mb-8 grid gap-4"><Champs /></Formulaire>
      <ul className="divide-y divide-trait border-y border-trait">
        {fournisseurs.map((f) => (
          <li key={f.id} className="py-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className={f.archive ? 'text-gris' : ''}><span className="font-semibold">{f.nom}</span>{f.archive && ' (retiré)'}<span className="block text-sm text-gris">{[f.telephone, f.adresse].filter(Boolean).join(' · ')}</span></div>
              <BoutonAction adresse={`/api/fournisseurs/${f.id}`} methode="PATCH" corps={{ archive: !f.archive }}>{f.archive ? 'Remettre' : 'Retirer'}</BoutonAction>
            </div>
            <details className="mt-1"><summary className="lien inline-block min-h-8">Modifier</summary><Formulaire adresse={`/api/fournisseurs/${f.id}`} methode="PUT" bouton="Enregistrer" className="mt-3 grid gap-4"><Champs f={f} /></Formulaire></details>
          </li>
        ))}
        {!fournisseurs.length && <li className="py-4 text-gris">Aucun fournisseur.</li>}
      </ul>
    </>
  );
}
