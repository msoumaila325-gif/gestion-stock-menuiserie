'use client';
import { useEnvoi } from './envoi';

/** Réduit la photo dans le navigateur avant de l'envoyer : une photo de téléphone passe même avec peu de réseau */
async function reduire(fichier: File, cote: number, type: 'image/jpeg' | 'image/png') {
  const image = await createImageBitmap(fichier);
  const r = Math.min(1, cote / Math.max(image.width, image.height));
  const toile = document.createElement('canvas');
  toile.width = Math.max(1, Math.round(image.width * r)); toile.height = Math.max(1, Math.round(image.height * r));
  const dessin = toile.getContext('2d')!;
  if (type === 'image/jpeg') { dessin.fillStyle = '#fff'; dessin.fillRect(0, 0, toile.width, toile.height); }
  dessin.drawImage(image, 0, 0, toile.width, toile.height);
  return new Promise<Blob>((ok, echec) => toile.toBlob((b) => (b ? ok(b) : echec()), type, 0.85));
}

export function ChoixPhoto({ adresse, existe, nom, transparent, children }: { adresse: string; existe: boolean; nom: string; transparent?: boolean; children: React.ReactNode }) {
  const { envoyer, erreur, setErreur, enCours } = useEnvoi();
  async function choisir(e: React.ChangeEvent<HTMLInputElement>) {
    const champ = e.currentTarget, fichier = champ.files?.[0];
    if (!fichier) return;
    let photo: Blob | null = null;
    try { photo = await reduire(fichier, transparent ? 500 : 900, transparent ? 'image/png' : 'image/jpeg'); } catch { setErreur("Cette image ne s'ouvre pas. Essayez une photo JPG ou PNG."); }
    if (photo) await envoyer(adresse, 'PUT', photo);
    champ.value = '';
  }
  return (
    <div className="flex flex-wrap items-center gap-4">
      {children}
      <div className="flex flex-wrap gap-2">
        <label className="bouton-2 cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-marque">
          {enCours ? 'Envoi…' : `${existe ? 'Changer' : 'Ajouter'} ${nom}`}
          <input type="file" accept="image/*" className="sr-only" disabled={enCours} onChange={choisir} />
        </label>
        {existe && <button type="button" className="bouton-danger" disabled={enCours} onClick={() => envoyer(adresse, 'DELETE')}>Enlever</button>}
      </div>
      {erreur && <p role="alert" className="w-full rounded-md bg-danger-clair px-3 py-2 font-medium text-danger">{erreur}</p>}
    </div>
  );
}
