export type Recherche = Promise<Record<string, string | string[] | undefined>>;

/** Les filtres écrits dans l'adresse de la page, sans les valeurs vides */
export async function lireFiltres(recherche: Recherche) {
  const f: Record<string, string | undefined> = {};
  for (const [cle, valeur] of Object.entries(await recherche)) if (typeof valeur === 'string' && valeur.trim()) f[cle] = valeur.trim().replaceAll('\0', '');
  return f;
}
export const PAR_PAGE = 50;
export const lirePage = (f: Record<string, string | undefined>) => Math.min(Math.max(1, Math.trunc(Number(f.page)) || 1), 100_000);
/** « D-0012 », « d12 » ou « 12 » donnent 12 */
export const lireNumero = (t?: string) => { const m = t?.match(/^[a-z]?-?0*(\d{1,9})$/i); return m ? Number(m[1]) : undefined; };

/** L'adresse d'une page avec ses filtres, sans les valeurs vides */
export function adresse(base: string, filtres: Record<string, string | undefined>) {
  const texte = new URLSearchParams(Object.entries(filtres).filter((x): x is [string, string] => !!x[1])).toString();
  return texte ? `${base}?${texte}` : base;
}
