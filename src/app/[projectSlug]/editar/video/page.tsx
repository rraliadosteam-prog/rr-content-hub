import { notFound, redirect } from 'next/navigation';
import { getProject } from '@/lib/data';

export const dynamic = 'force-dynamic';

/**
 * Keep the project-aware Hub URL as the public entry point, then hand the
 * browser to the complete RR Motion application. The editor is shipped as an
 * intact static subapplication because its Rust/WASM UI is the product; a
 * second Next.js implementation would be a different editor.
 */
export default async function EditarVideoPage({ params }: { params: Promise<{ projectSlug: string }> }) {
  const { projectSlug } = await params;
  const { project } = await getProject(projectSlug);
  if (!project) notFound();

  redirect('/editors/rr-motion/index.html');
}
