import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getIdeas, getProject } from '@/lib/data';
import { IdeasBoard } from '@/components/ideas-board';

type Props = { params: Promise<{ projectSlug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { projectSlug } = await params;
  const { project } = await getProject(projectSlug);
  if (!project) return { title: 'Proyecto no encontrado | RR Content Hub' };
  return {
    title: `Banco de ideas · ${project.name} | RR Content Hub`,
    description: `Consulta las piezas de ${project.name} por nombre, código o estado.`,
  };
}

export default async function IdeasList({ params }: Props) {
  const { projectSlug } = await params;
  const { project } = await getProject(projectSlug);
  if (!project) notFound();
  const ideas = await getIdeas(project.id);
  const enVotacion = ideas.filter((idea) => idea.status === 'voting').length;

  return (
    <main className="min-w-0 bg-negro">
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-7 sm:px-6 lg:px-10">
        <header className="mb-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b border-blanco-20 pb-4">
          <div className="min-w-0">
            <p className="eyebrow">{project.name} · {ideas.length} {ideas.length === 1 ? 'pieza' : 'piezas'}</p>
            <h1 className="mt-2 font-display text-3xl font-bold text-blanco sm:text-4xl">Banco de ideas</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-blanco-70">Busca, filtra o abre una pieza para consultar su ficha.</p>
          </div>
          {enVotacion > 0 && (
            <Link
              href={`/${projectSlug}/ideas/en-votacion`}
              className="inline-flex min-h-[44px] max-w-full items-center gap-2 border border-mostaza px-3 py-2 text-sm text-mostaza hover:bg-blanco-05 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mostaza"
            >
              Decisiones del equipo <span className="font-mono">· {enVotacion}</span>
            </Link>
          )}
        </header>
        <IdeasBoard ideas={ideas} projectSlug={projectSlug} />
      </div>
    </main>
  );
}
