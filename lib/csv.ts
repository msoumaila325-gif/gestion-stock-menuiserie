type Case = string | number | null | undefined;

/** Un fichier qu'Excel en français ouvre directement : points-virgules et virgules décimales */
export function fichierExcel(nom: string, lignes: Case[][]) {
  const ecrire = (c: Case) => {
    if (typeof c === 'number') return String(c).replace('.', ',');
    // Un texte qui commence par = + - @ serait pris pour une formule.
    const texte = (c ?? '').replace(/^[=+\-@\t\r]/, "'$&");
    return /[;"\n\r]/.test(texte) ? `"${texte.replaceAll('"', '""')}"` : texte;
  };
  return new Response('\uFEFF' + lignes.map((l) => l.map(ecrire).join(';')).join('\r\n'), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${nom}.csv"`, 'Cache-Control': 'no-store' }
  });
}
