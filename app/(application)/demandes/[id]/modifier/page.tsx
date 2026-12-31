import { redirect } from 'next/navigation';
import { Entete } from '@/composants/Elements';
import { FormulaireDemande } from '@/composants/FormulaireDemande';
import { numeroDemande } from '@/lib/format';
import { exiger } from '@/lib/session';
import { choixArticles } from '@/services/articles';
import { choixCommandes, choixMenuisiers } from '@/services/choix';
import { lireDemande } from '@/services/lecture-demande';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const d = await lireDemande((await params).id, await exiger('demandes.gerer'));
  if (d.etat !== 'EN_ATTENTE') redirect(`/demandes/${d.id}`);
  const [articles, menuisiers, commandes] = await Promise.all([choixArticles(d.id), choixMenuisiers(), choixCommandes(d.commandeId)]);
  return (
    <>
      <Entete titre={`Modifier ${numeroDemande(d.id)}`} sous="Imprimez à nouveau la fiche après un changement." retour={{ href: `/demandes/${d.id}`, nom: 'Retour à la demande' }} />
      <FormulaireDemande articles={articles} menuisiers={menuisiers} commandes={commandes}
        demande={{ id: d.id, version: d.version, menuisierId: d.menuisierId, commandeId: d.commandeId, note: d.note, lignes: d.lignes.map((l) => ({ articleId: l.articleId, quantite: String(l.quantite).replace('.', ','), prixUnitaire: '' })) }} />
    </>
  );
}
