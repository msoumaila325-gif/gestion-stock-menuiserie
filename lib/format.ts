import { FUSEAU, LANGUE, MONNAIE } from '@/reglages/application';

type Nombre = number | string | { toString(): string };

const nombres = new Intl.NumberFormat(LANGUE, { maximumFractionDigits: 2 });
export const nombre = (n: Nombre) => nombres.format(Number(n));
export const signe = (n: Nombre) => (Number(n) > 0 ? '+' : '') + nombre(n);
/** « 3 pièces », « 1 pièce », « 2,5 m² » */
export function quantite(n: Nombre, unite: string) {
  const pluriel = Math.abs(Number(n)) >= 2 && !['m²', 'kg'].includes(unite);
  return `${nombre(n)} ${unite}${pluriel ? 's' : ''}`;
}
export const prix = (n: number | null | undefined) => (n == null ? '' : `${nombre(n)} ${MONNAIE}`);

const dates = new Intl.DateTimeFormat(LANGUE, { timeZone: FUSEAU, day: '2-digit', month: '2-digit', year: 'numeric' });
const heures = new Intl.DateTimeFormat(LANGUE, { timeZone: FUSEAU, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const jours = new Intl.DateTimeFormat(LANGUE, { timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric' });
export const date = (d: Date) => dates.format(d);
export const dateHeure = (d: Date) => heures.format(d);
/** Pour les dates sans heure, comme la date prévue d'une commande */
export const jour = (d: Date | null) => (d ? jours.format(d) : '');
export const champDate = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : '');
/** La date d'aujourd'hui à l'atelier, à minuit */
export const aujourdhui = () => new Date(new Intl.DateTimeFormat('en-CA', { timeZone: FUSEAU }).format(new Date()));

const code = (lettre: string) => (id: number) => `${lettre}-${String(id).padStart(4, '0')}`;
/** Les numéros écrits sur les fiches : D-0012, C-0003… */
export const numeroDemande = code('D'), numeroCommande = code('C'), numeroEntree = code('E'), numeroInventaire = code('I');
/** « 1 200,5 » écrit par une personne donne 1200.5 */
export const lireQuantite = (t: string) => Number(t.replace(/\s/g, '').replace(',', '.')) || 0;
