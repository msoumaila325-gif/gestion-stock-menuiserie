import type { Metadata } from 'next';
import { ChoixPhoto } from '@/composants/ChoixPhoto';
import { Champ, Entete } from '@/composants/Elements';
import { Formulaire } from '@/composants/Formulaire';
import { Marque } from '@/composants/Marque';
import { entreprise } from '@/lib/entreprise';
import { exiger } from '@/lib/session';

export const metadata: Metadata = { title: 'Réglages' };

export default async function Page() {
  await exiger('admin');
  const e = await entreprise();
  return (
    <>
      <Entete titre="Réglages" sous="Le nom, le logo et l'adresse apparaissent dans l'application et sur les fiches imprimées." />
      <section className="mb-8 max-w-3xl"><h2 className="mb-3">Logo</h2><div className="carte"><ChoixPhoto adresse="/api/entreprise/logo" existe={!!e.logo} nom="le logo" transparent><Marque entreprise={e} grande /></ChoixPhoto></div></section>
      <h2 className="mb-3">Entreprise</h2>
      <Formulaire adresse="/api/entreprise" methode="PUT" bouton="Enregistrer" className="carte grid max-w-3xl gap-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Champ nom="Nom de l'entreprise"><input name="nom" className="champ" required maxLength={80} defaultValue={e.nom} /></Champ>
          <Champ nom="Activité"><input name="activite" className="champ" maxLength={80} defaultValue={e.activite ?? ''} /></Champ>
          <Champ nom="Téléphone"><input name="telephone" className="champ" maxLength={60} defaultValue={e.telephone ?? ''} /></Champ>
          <Champ nom="Adresse"><input name="adresse" className="champ" maxLength={200} defaultValue={e.adresse ?? ''} /></Champ>
        </div>
      </Formulaire>
    </>
  );
}
