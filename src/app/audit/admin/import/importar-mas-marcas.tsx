'use client';

import { useState } from 'react';

export default function ImportarMasMarcas() {
  const [estado, setEstado] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [mensaje, setMensaje] = useState('');

  async function importar() {
    if (estado === 'loading') return;
    setEstado('loading');
    setMensaje('');
    const respuesta = await fetch('/api/audit/admin/import-mas-marcas', { method: 'POST' });
    const cuerpo = await respuesta.json().catch(() => ({})) as {
      error?: string;
      count?: { requested?: number; created?: number; skipped?: number };
    };
    if (!respuesta.ok) {
      setEstado('error');
      setMensaje(cuerpo.error ?? 'No se pudo ejecutar la importación.');
      return;
    }
    setEstado('done');
    setMensaje(`Solicitadas: ${cuerpo.count?.requested ?? 0}. Creadas: ${cuerpo.count?.created ?? 0}. Omitidas: ${cuerpo.count?.skipped ?? 0}.`);
  }

  return (
    <section className="mt-10 border border-blanco-20 bg-blanco-05 p-5 sm:p-7">
      <p className="mono-label text-blanco-50">[15 IDEAS · REVISIÓN INTERNA]</p>
      <button
        type="button"
        onClick={importar}
        disabled={estado === 'loading' || estado === 'done'}
        className="mt-5 min-h-12 w-full border border-fucsia bg-fucsia px-5 py-3 font-mono text-xs font-bold text-blanco transition-colors hover:bg-fucsia/80 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {estado === 'loading' ? 'CARGANDO…' : estado === 'done' ? 'IMPORTACIÓN EJECUTADA' : 'CARGAR LAS 15 IDEAS'}
      </button>
      {mensaje && (
        <p role={estado === 'error' ? 'alert' : 'status'} className={`mt-4 border-l-4 px-4 py-3 text-sm leading-6 ${estado === 'error' ? 'border-mostaza bg-mostaza-05 text-mostaza' : 'border-orquidea bg-blanco-05 text-blanco-80'}`}>
          {mensaje}
        </p>
      )}
      <p className="mt-5 font-mono text-[10px] leading-5 text-blanco-50">
        La operación es idempotente: si una URL ya existe, se omite y no se duplica.
      </p>
    </section>
  );
}
