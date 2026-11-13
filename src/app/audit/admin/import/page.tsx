import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin-guard';
import ImportarMasMarcas from './importar-mas-marcas';

export const dynamic = 'force-dynamic';

export default async function ImportMasMarcasPage() {
  const admin = await requireAdmin();
  if (!admin.allowed) notFound();

  return (
    <main className="mx-auto max-w-2xl px-5 py-10 md:px-10 md:py-16">
      <p className="eyebrow">[ADMIN · IMPORTACIÓN CONTROLADA]</p>
      <h1 className="mt-4 font-display text-4xl font-bold text-blanco">Cargar MÁS MARCAS.</h1>
      <p className="mt-5 text-sm leading-7 text-blanco-60">
        Este botón carga las 15 ideas del PDF en Pesquera Oro del Mar y las deja en revisión interna.
        Solo funciona con una sesión administrativa válida; no expone tokens ni abre un acceso nuevo.
      </p>
      <ImportarMasMarcas />
    </main>
  );
}
