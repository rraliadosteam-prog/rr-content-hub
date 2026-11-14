import { getIdeas, getProject } from '@/lib/data';
import { notFound } from 'next/navigation';
import { QueueSection } from '@/components/queue-section';
import { QUEUES, inQueue } from '@/lib/queues';

export default async function Approvals({ params }: { params: Promise<{ projectSlug: string }> }) {
  const { projectSlug } = await params;
  const { project } = await getProject(projectSlug); if (!project) notFound();
  const ideas = (await getIdeas(project.id)).filter((idea) => inQueue(idea.status, 'aprobaciones'));
  return <QueueSection
    title={QUEUES.aprobaciones.title}
    eyebrow={`${project.name} · CLIENT_REVIEW`}
    description="Revisa cada idea antes de desbloquear producción o publicación. Vas a encontrar una tarjeta por idea: abrila, mirá la referencia y confirmá o pedí cambios."
    owner="OWNER DEL PROYECTO · CLIENTE"
    guide={ideas.length
      ? `${ideas.length} ${ideas.length === 1 ? 'idea espera' : 'ideas esperan'} tu decisión. Abrí una tarjeta, revisá la referencia exacta y elegí aprobar o solicitar ajustes; el Hub guarda cada decisión.`
      : 'Cuando una idea llegue a confirmación aparecerá aquí con su referencia y las acciones para aprobarla o pedir ajustes.'}
    ideas={ideas}
    projectSlug={projectSlug}
    empty={QUEUES.aprobaciones.empty}
    actionLabel="ABRIR Y CONFIRMAR"
  />;
}
