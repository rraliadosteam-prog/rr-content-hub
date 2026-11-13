'use client';

import { useState } from 'react';

export default function ProvisionarPerfilesPesquera() {
  const [estado, setEstado] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [mensaje, setMensaje] = useState('');

  async function provisionar() {
    if (estado === 'loading') return;
    setEstado('loading');
    setMensaje('');
    const respuesta = await fetch('/api/audit/admin/provision-pesquera-profiles', { method: 'POST' });
    const cuerpo = await respuesta.json().catch(() => ({})) as {
      error?: string;
      profiles?: Array<{ fullName?: string; account?: string }>;
    };
    if (!respuesta.ok) {
      setEstado('error');
      setMensaje(cuerpo.error ?? 'No se pudieron crear los perfiles.');
      return;
    }
    setEstado('done');
    const perfiles = (cuerpo.profiles ?? []).map((perfil) => `${perfil.fullName ?? 'Perfil'} (${perfil.account === 'created' ? 'nuevo' : 'ya existente'})`);
    setMensaje(perfiles.join(' · ') || 'Perfiles provisionados.');
  }

  return (
    <section className="mt-10 border border-blanco-20 bg-blanco-05 p-5 sm:p-7">
      <p className="mono-label text-blanco-50">[PESQUERA ORO DEL MAR · 2 PERFILES CLIENTE]</p>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-blanco-70">
        Crea o recupera los perfiles <strong className="text-blanco">Cliente Oro del Mar 1</strong> y <strong className="text-blanco">Cliente Oro del Mar 2</strong>, con acceso total al proyecto: crear, editar, aprobar y publicar. La operación es idempotente y no recibe correos ni permisos desde el navegador.
      </p>
      <button
        type="button"
        onClick={provisionar}
        disabled={estado === 'loading' || estado === 'done'}
        className="mt-5 min-h-12 w-full border border-fucsia bg-fucsia px-5 py-3 font-mono text-xs font-bold text-blanco transition-colors hover:bg-fucsia/80 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {estado === 'loading' ? 'CREANDO PERFILES…' : estado === 'done' ? 'PERFILES LISTOS' : 'CREAR PERFILES ORO DEL MAR'}
      </button>
      {mensaje && (
        <p role={estado === 'error' ? 'alert' : 'status'} className={`mt-4 border-l-4 px-4 py-3 text-sm leading-6 ${estado === 'error' ? 'border-mostaza bg-mostaza-05 text-mostaza' : 'border-orquidea bg-blanco-05 text-blanco-80'}`}>
          {mensaje}
        </p>
      )}
      <p className="mt-5 font-mono text-[10px] leading-5 text-blanco-50">
        Los perfiles aparecen en el selector de entrada y en “Del cliente” para votar. Sus identificadores técnicos no son buzones ni contraseñas.
      </p>
    </section>
  );
}
