'use client';
import { useState } from 'react';
import type { Role } from '@/prisma/client/enums';
import { ROLES } from '@/reglages/application';
import { DROITS, DROITS_PAR_ROLE, LISTE_DROITS, type Droit } from '@/reglages/droits';
import { Champ } from './Elements';

/** Choisir un rôle coche les autorisations habituelles ; on peut ensuite les changer une par une */
export function Droits({ role: r = 'MENUISIER', droits: d = [] }: { role?: Role; droits?: string[] }) {
  const [role, setRole] = useState<Role>(r);
  const [droits, setDroits] = useState<string[]>(d);
  const admin = role === 'ADMINISTRATEUR';
  const basculer = (x: Droit) => setDroits(droits.includes(x) ? droits.filter((y) => y !== x) : [...droits, x]);
  return (
    <>
      <Champ nom="Rôle">
        <select name="role" className="champ" value={role} onChange={(e) => { const n = e.target.value as Role; setRole(n); setDroits(DROITS_PAR_ROLE[n]); }}>
          {Object.entries(ROLES).map(([cle, nom]) => <option key={cle} value={cle}>{nom}</option>)}
        </select>
      </Champ>
      <fieldset className="sm:col-span-full">
        <legend className="mb-2 font-semibold">Autorisations</legend>
        {admin ? <p className="text-gris">L&apos;administrateur peut tout faire, y compris gérer les comptes et les réglages.</p> : (
          <>
            {role === 'MENUISIER' && <p className="mb-2 text-gris">Le menuisier voit toujours ses propres travaux et demandes, et met à jour leur avancement.</p>}
            <div className="grid gap-x-6 sm:grid-cols-2">
              {LISTE_DROITS.map((x) => (
                <label key={x} className="flex min-h-10 items-center gap-3">
                  <input type="checkbox" name="droits" value={x} checked={droits.includes(x)} onChange={() => basculer(x)} className="size-5 shrink-0 accent-marque" />{DROITS[x]}
                </label>
              ))}
            </div>
          </>
        )}
      </fieldset>
    </>
  );
}
