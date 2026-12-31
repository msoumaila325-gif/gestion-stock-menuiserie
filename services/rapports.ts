import { base } from '@/lib/base';
import { aujourdhui } from '@/lib/format';
import { TYPES_MOUVEMENT } from '@/reglages/application';
import type { Prisma } from '@/prisma/client/client';
import type { TypeMouvement } from '@/prisma/client/enums';

export async function chiffresDuJour() {
  const jour = aujourdhui();
  const [articles, alertes, demandes, enCours, enRetard] = await Promise.all([
    base.article.count({ where: { archive: false } }),
    base.article.count({ where: { archive: false, stock: { lte: base.article.fields.seuil } } }),
    base.demande.count({ where: { etat: { in: ['EN_ATTENTE', 'PARTIELLE'] } } }),
    base.commande.count({ where: { avancement: 'EN_COURS' } }),
    base.commande.count({ where: { avancement: { in: ['A_FAIRE', 'EN_COURS'] }, datePrevue: { lt: jour } } })
  ]);
  return { articles, alertes, demandes, enCours, enRetard };
}

export type FiltreMouvements = { du?: string; au?: string; type?: string; articleId?: string; personne?: string; commandeId?: string };

const vraieDate = (d?: string) => (d && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) ? new Date(d) : undefined);
const entier = (t?: string) => (t && /^\d{1,9}$/.test(t) ? Number(t) : undefined);

/** « personne » trouve ce qu'elle a enregistré et, pour un menuisier, le matériel qu'il a reçu */
export function filtreMouvements(f: FiltreMouvements): Prisma.MouvementWhereInput {
  const au = vraieDate(f.au);
  if (au) au.setUTCDate(au.getUTCDate() + 1);
  return {
    creeLe: { gte: vraieDate(f.du), lt: au },
    type: f.type && Object.hasOwn(TYPES_MOUVEMENT, f.type) ? f.type as TypeMouvement : undefined,
    articleId: entier(f.articleId),
    demande: entier(f.commandeId) ? { commandeId: entier(f.commandeId) } : undefined,
    OR: f.personne ? [{ auteurId: f.personne }, { demande: { menuisierId: f.personne } }] : undefined
  };
}

export const detailsMouvement = {
  article: { select: { id: true, nom: true, reference: true, unite: true } },
  auteur: { select: { nom: true } },
  demande: { select: { id: true, menuisier: { select: { nom: true } }, commande: { select: { meuble: true, client: true } } } }
} satisfies Prisma.MouvementInclude;

export function listerMouvements(f: FiltreMouvements, prendre: number, passer = 0) {
  return base.mouvement.findMany({ where: filtreMouvements(f), include: detailsMouvement, orderBy: { id: 'desc' }, take: prendre, skip: passer });
}

/** Le travail de chaque menuisier, compté par avancement */
export async function suiviPersonnel() {
  const [menuisiers, comptes] = await Promise.all([
    base.utilisateur.findMany({ where: { role: 'MENUISIER' }, select: { id: true, nom: true, telephone: true, actif: true }, orderBy: [{ actif: 'desc' }, { nom: 'asc' }] }),
    base.commande.groupBy({ by: ['menuisierId', 'avancement'], _count: true, where: { menuisierId: { not: null } } })
  ]);
  return menuisiers.map((m) => {
    const n = (...a: string[]) => comptes.filter((c) => c.menuisierId === m.id && a.includes(c.avancement)).reduce((s, c) => s + c._count, 0);
    return { ...m, aFaire: n('A_FAIRE'), enCours: n('EN_COURS'), termines: n('TERMINE', 'LIVRE') };
  });
}

/** Le total du matériel gardé par un menuisier, article par article */
export async function materielRecu(menuisierId: string) {
  const lignes = await base.ligneDemande.findMany({
    where: { remis: { gt: 0 }, demande: { menuisierId } }, include: { article: { select: { id: true, nom: true, unite: true } } }
  });
  const total = new Map<number, { id: number; nom: string; unite: string; remis: number; rendu: number }>();
  for (const l of lignes) {
    const t = total.get(l.articleId) ?? { ...l.article, remis: 0, rendu: 0 };
    t.remis += l.remis.toNumber(); t.rendu += l.rendu.toNumber();
    total.set(l.articleId, t);
  }
  return [...total.values()].sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
}
