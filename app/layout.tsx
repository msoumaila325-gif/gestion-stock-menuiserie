import type { Metadata, Viewport } from 'next';
import { entreprise } from '@/lib/entreprise';
import './globals.css';

export async function generateMetadata(): Promise<Metadata> {
  const { nom } = await entreprise();
  return { title: { default: `Stock · ${nom}`, template: `%s · ${nom}` }, robots: { index: false, follow: false } };
}
export const viewport: Viewport = { themeColor: '#0b4d22' };

export default function Racine({ children }: { children: React.ReactNode }) {
  return <html lang="fr"><body>{children}</body></html>;
}
