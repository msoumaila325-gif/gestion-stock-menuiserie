'use client';
import { useRef } from 'react';
import { useEnvoi } from './envoi';

type Props = {
  adresse: string; methode: string; corps?: unknown; apres?: string; className?: string; children: React.ReactNode;
  /** Question posée avant d'agir */
  question?: string; oui?: string;
};

/** Un bouton qui agit directement, avec une question avant si nécessaire */
export function BoutonAction({ adresse, methode, corps, apres, className = 'bouton-2', question, oui = 'Oui, continuer', children }: Props) {
  const { envoyer, erreur, enCours } = useEnvoi();
  const boite = useRef<HTMLDialogElement>(null);
  const agir = async () => { if (await envoyer(adresse, methode, corps, apres)) boite.current?.close(); };
  const message = erreur && <p role="alert" className="mt-2 rounded-md bg-danger-clair px-3 py-2 font-medium text-danger">{erreur}</p>;
  return (
    <>
      <button type="button" className={className} disabled={enCours} onClick={() => (question ? boite.current?.showModal() : agir())}>{children}</button>
      {!question && message}
      {question && (
        <dialog ref={boite} aria-label={question} className="m-auto w-[min(440px,calc(100vw-32px))] rounded-lg p-6 backdrop:bg-encre/50">
          <p className="text-lg font-semibold text-balance">{question}</p>
          {message}
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" className="bouton" disabled={enCours} onClick={agir}>{enCours ? 'Un instant…' : oui}</button>
            <button type="button" className="bouton-2" onClick={() => boite.current?.close()}>Retour</button>
          </div>
        </dialog>
      )}
    </>
  );
}
