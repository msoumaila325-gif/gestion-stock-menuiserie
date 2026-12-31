'use client';

export default function Erreur({ reset }: { reset: () => void }) {
  return (
    <div className="max-w-lg py-10">
      <h1>La page ne s&apos;est pas ouverte</h1>
      <p className="mt-2 text-gris">Le serveur ou la base de données n&apos;a pas répondu. Vos données enregistrées sont intactes.</p>
      <button type="button" className="bouton mt-6" onClick={reset}>Réessayer</button>
    </div>
  );
}
