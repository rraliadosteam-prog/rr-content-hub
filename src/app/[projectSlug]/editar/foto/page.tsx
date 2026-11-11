import { notFound, redirect } from 'next/navigation';
import { getProject } from '@/lib/data';

export const dynamic = 'force-dynamic';

/**
 * Keep the project-aware Hub URL as the public entry point, then hand the
 * browser to the complete RR Imagen application. Its packaged Rust/WASM UI is
 * served unchanged so Content Hub uses the same interface shown in Craft.
 */
export default async function EditarFotoPage({ params }: { params: Promise<{ projectSlug: string }> }) {
  const { projectSlug } = await params;
  const { project } = await getProject(projectSlug);
  if (!project) notFound();

  redirect('/editors/rr-imagen/index.html');
}
