import type { NextRequest } from 'next/server';
import { ErreurMetier } from './erreurs';

const LIMITE = 1_500_000;

/** Reçoit une photo déjà réduite par le navigateur, et vérifie que c'en est vraiment une */
export async function lireImage(requete: NextRequest) {
  if (Number(requete.headers.get('content-length') ?? 0) > LIMITE) throw new ErreurMetier('Photo trop lourde.', 413);
  const type = requete.headers.get('content-type') ?? '';
  const octets = new Uint8Array(await requete.arrayBuffer());
  if (octets.length > LIMITE) throw new ErreurMetier('Photo trop lourde.', 413);
  const debut = Buffer.from(octets.subarray(0, 12)).toString('latin1');
  const vrai = debut.startsWith('\xff\xd8\xff') ? 'image/jpeg' : debut.startsWith('\x89PNG') ? 'image/png' : debut.startsWith('RIFF') && debut.endsWith('WEBP') ? 'image/webp' : null;
  if (!vrai || vrai !== type) throw new ErreurMetier('Choisissez une photo JPG, PNG ou WebP.', 415);
  return { octets, type: vrai };
}

export const envoyerImage = (octets: Uint8Array<ArrayBuffer>, type: string) =>
  new Response(octets, { headers: { 'Content-Type': type, 'Cache-Control': 'private, max-age=31536000, immutable' } });
