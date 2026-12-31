import Link from 'next/link';

export default function Introuvable() {
  return (
    <div className="max-w-lg py-10">
      <h1>Page introuvable</h1>
      <p className="mt-2 text-gris">Cette page n&apos;existe pas, ou votre compte n&apos;a pas l&apos;autorisation de l&apos;ouvrir.</p>
      <Link href="/" className="bouton mt-6">Retour au tableau de bord</Link>
    </div>
  );
}
