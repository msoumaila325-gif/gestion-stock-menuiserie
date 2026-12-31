import { champDate } from '@/lib/format';
import type { Commande } from '@/prisma/client/client';
import { Champ } from './Elements';

export const ChampsCommande = ({ commande: c, menuisiers }: { commande?: Commande; menuisiers: { id: string; nom: string }[] }) => (
  <div className="grid gap-4 sm:grid-cols-2">
    <Champ nom="Meuble à fabriquer" large><input name="meuble" className="champ" required maxLength={120} placeholder="Exemple : armoire 3 portes" defaultValue={c?.meuble} /></Champ>
    <Champ nom="Client"><input name="client" className="champ" required maxLength={120} defaultValue={c?.client} /></Champ>
    <Champ nom="Téléphone du client"><input name="telephone" type="tel" className="champ" maxLength={40} defaultValue={c?.telephone ?? ''} /></Champ>
    <Champ nom="Menuisier chargé du travail"><select name="menuisierId" className="champ" defaultValue={c?.menuisierId ?? ''}><option value="">À choisir plus tard</option>{menuisiers.map((m) => <option key={m.id} value={m.id}>{m.nom}</option>)}</select></Champ>
    <Champ nom="Date prévue"><input name="datePrevue" type="date" className="champ" defaultValue={champDate(c?.datePrevue ?? null)} /></Champ>
    <Champ nom="Description" aide="Dimensions, bois, couleur…" large><textarea name="description" className="champ" rows={3} maxLength={1000} defaultValue={c?.description ?? ''} /></Champ>
  </div>
);
