import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { FormulaireConnexion } from '@/composants/Connexion';
import { Marque } from '@/composants/Marque';
import { entreprise } from '@/lib/entreprise';
import { personneConnectee } from '@/lib/session';

export const metadata: Metadata = { title: 'Connexion' };

export default async function Page() {
  if (await personneConnectee()) redirect('/');
  const e = await entreprise();
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-nuit p-10 lg:flex xl:p-14">
        <Marque entreprise={e} grande claire />
        <Plan />
        <p className="max-w-md text-xl font-semibold text-balance text-white">Le stock, les demandes de matériel et le travail de l&apos;atelier, au même endroit.</p>
      </div>
      <div className="grid place-items-center p-4">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden"><Marque entreprise={e} grande /></div>
          <div className="carte p-6 sm:p-7">
            <h1 className="mb-5">Connexion</h1>
            <FormulaireConnexion />
          </div>
          <p className="mt-4 text-gris">Mot de passe oublié ? Demandez à l&apos;administrateur d&apos;en mettre un nouveau.</p>
        </div>
      </div>
    </main>
  );
}

/** Le plan d'une armoire, avec ses cotes, comme sur l'établi */
function Plan() {
  return (
    <svg viewBox="0 0 520 420" aria-hidden className="mx-auto w-full max-w-lg text-[#8fa3cf]" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
      {/* corps, corniche et pieds */}
      <path d="M96 70h304v286H96zM86 56h324v14H86zM108 356v18M388 356v18" strokeWidth="2" className="text-white" />
      {/* trois portes à panneaux */}
      <path d="M197 70v220M299 70v220M96 290h304" strokeWidth="2" className="text-white" />
      <path d="M110 84h73v84h-73zM110 182h73v94h-73zM211 84h74v84h-74zM211 182h74v94h-74zM313 84h73v84h-73zM313 182h73v94h-73z" />
      {/* tiroirs et poignées */}
      <path d="M248 290v66M110 302h124v42H110zM262 302h124v42H262z" />
      <path d="M190 172v22M206 172v22M292 172v22M160 323h24M312 323h24" strokeWidth="3" className="text-attente-vif" />
      {/* cotes */}
      <path d="M96 392v14M400 392v14M96 399h304M103 395l-7 4 7 4M393 395l7 4-7 4M426 56h14M426 374h14M433 56v318M429 63l4-7 4 7M429 367l4 7 4-7" />
      <g fill="currentColor" stroke="none" fontSize="15" fontWeight="600"><rect x="222" y="388" width="52" height="22" className="fill-nuit" /><text x="248" y="404" textAnchor="middle">180</text><text x="443" y="220">210</text></g>
    </svg>
  );
}
