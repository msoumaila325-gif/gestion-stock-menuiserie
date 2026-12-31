import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { FormulaireConnexion } from '@/composants/Connexion';
import { Marque } from '@/composants/Marque';
import { entreprise } from '@/lib/entreprise';
import { personneConnectee } from '@/lib/session';

export const metadata: Metadata = { title: 'Connexion' };

export default async function Page() {
  if (await personneConnectee()) redirect('/');
  return (
    <main className="grid min-h-dvh place-items-center bg-lin p-4">
      <div className="w-full max-w-sm">
        <Marque entreprise={await entreprise()} grande />
        <div className="carte mt-6">
          <h1 className="mb-4">Connexion</h1>
          <FormulaireConnexion />
        </div>
        <p className="mt-4 text-gris">Mot de passe oublié ? Demandez à l&apos;administrateur d&apos;en mettre un nouveau.</p>
      </div>
    </main>
  );
}
