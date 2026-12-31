import type { NextRequest } from 'next/server';
import { z } from 'zod';
import { Prisma } from '@/prisma/client/client';
import { peut, type Droit, type Personne } from '@/reglages/droits';
import { ErreurMetier, interdit, introuvable } from './erreurs';
import { personneConnectee } from './session';

z.config(z.locales.fr());

type Options<S extends z.ZodType> = {
  /** L'autorisation nécessaire. Sans elle, il suffit d'être connecté. */
  droit?: Droit | 'admin';
  /** Le contrôle des données envoyées */
  corps?: S;
};
type Contexte<S extends z.ZodType> = { personne: Personne; id: string; corps: z.output<S>; requete: NextRequest };

/** Fabrique une adresse de l'API : connexion, autorisation, contrôle des données et messages d'erreur */
export function route<S extends z.ZodType = z.ZodUndefined>(options: Options<S>, action: (c: Contexte<S>) => Promise<unknown>) {
  return async (requete: NextRequest, { params }: { params: Promise<Record<string, string> | undefined> }) => {
    try {
      const personne = await personneConnectee();
      if (!personne) throw new ErreurMetier('Connectez-vous pour continuer.', 401);
      if (options.droit && !peut(personne, options.droit)) throw interdit();

      let corps = undefined as z.output<S>;
      if (options.corps) {
        // Exiger du JSON empêche un autre site d'envoyer un formulaire à votre place.
        if (!requete.headers.get('content-type')?.startsWith('application/json')) throw new ErreurMetier('Format non accepté.', 415);
        corps = options.corps.parse(await requete.json().catch(() => { throw new ErreurMetier('Données illisibles.'); }));
      }
      const resultat = await action({ personne, id: (await params)?.id ?? '', corps, requete });
      return resultat instanceof Response ? resultat : Response.json(resultat ?? { ok: true });
    } catch (e) {
      return reponseErreur(e);
    }
  };
}

function reponseErreur(e: unknown) {
  const repondre = (erreur: string, status: number) => Response.json({ erreur }, { status });
  if (e instanceof ErreurMetier) return repondre(e.message, e.statut);
  if (e instanceof z.ZodError) return repondre(e.issues[0]?.message ?? 'Données incorrectes.', 400);
  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    if (e.code === 'P2002') return repondre('Ce nom ou cette référence existe déjà.', 409);
    if (e.code === 'P2003') return repondre("Un élément choisi n'existe plus.", 400);
    if (e.code === 'P2025') return repondre('Élément introuvable.', 404);
  }
  console.error(e);
  return repondre("Une erreur est survenue. Rien n'a été enregistré.", 500);
}

/** Lit un numéro dans une adresse */
export function numero(texte: string) {
  const n = Number(texte);
  if (!Number.isInteger(n) || n < 1 || n > 2_147_483_647) throw introuvable('Élément');
  return n;
}
