import Link from 'next/link';

export default function Introuvable() {
  return (
    <main className="mx-auto max-w-lg px-4 py-20">
      <h1>Page introuvable</h1>
      <p className="mt-2 text-gris">Cette page n&apos;existe pas, ou votre compte n&apos;a pas l&apos;autorisation de l&apos;ouvrir.</p>
      <Link href="/" className="bouton mt-6">Retour au tableau de bord</Link>
    </main>
  );
}
