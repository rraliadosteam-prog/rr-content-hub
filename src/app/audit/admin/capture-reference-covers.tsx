'use client';

import { useState } from 'react';

type Item = {
  ideaId: string;
  code: string | null;
  title: string;
  references: number;
  persisted: number;
  pendingAuthorized: number;
  unsupported: number;
  errors: string[];
};

type Batch = {
  nextOffset: number | null;
  hasMore: boolean;
  items: Item[];
};

export default function CapturarReferenciasExactas() {
  const [offset, setOffset] = useState(0);
  const [estado, setEstado] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [mensaje, setMensaje] = useState('');
  const [items, setItems] = useState<Item[]>([]);
  const [hasMore, setHasMore] = useState(true);

  async function capturar() {
    if (estado === 'loading' || !hasMore) return;
    setEstado('loading');
    setMensaje('');
    try {
      const respuesta = await fetch('/api/audit/admin/capture-reference-covers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ offset }),
      });
      const cuerpo = await respuesta.json().catch(() => ({})) as Batch & { error?: string };
      if (!respuesta.ok) {
        setEstado('error');
        setMensaje(cuerpo.error ?? 'No se pudo continuar la captura.');
        return;
      }
      setItems((prev) => [...prev, ...(cuerpo.items ?? [])]);
      setHasMore(Boolean(cuerpo.hasMore));
      setOffset(cuerpo.nextOffset ?? offset);
      setEstado('done');
      setMensaje(cuerpo.hasMore ? 'Lote guardado. Podés continuar sin repetir los assets ya persistidos.' : 'Lote final procesado.');
    } catch {
      setEstado('error');
      setMensaje('No se pudo conectar con la operación de capturas.');
    }
  }

  const pendientes = items.reduce((total, item) => total + item.pendingAuthorized, 0);
  const persistidas = items.reduce((total, item) => total + item.persisted, 0);

  return (
    <section className="mt-10 border border-blanco-20 bg-blanco-05 p-5 sm:p-7">
      <p className="mono-label text-blanco-50">[MINIATURAS EXACTAS · OPERACIÓN REANUDABLE]</p>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-blanco-70">
        Persiste solo la imagen exacta que el proveedor público entrega para la referencia original. Instagram, TikTok y enlaces genéricos quedan marcados como <strong className="text-blanco">CAPTURA AUTORIZADA PENDIENTE</strong>; no se inventa una portada.
      </p>
      <button
        type="button"
        onClick={capturar}
        disabled={estado === 'loading' || !hasMore}
        className="mt-5 min-h-12 w-full border border-fucsia bg-fucsia px-5 py-3 font-mono text-xs font-bold text-blanco transition-colors hover:bg-fucsia/80 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {estado === 'loading' ? 'CAPTURANDO LOTE…' : hasMore ? (offset === 0 ? 'INICIAR CAPTURAS EXACTAS' : 'CONTINUAR CAPTURAS') : 'CAPTURAS PÚBLICAS PROCESADAS'}
      </button>
      {mensaje && <p role={estado === 'error' ? 'alert' : 'status'} className={`mt-4 border-l-4 px-4 py-3 text-sm leading-6 ${estado === 'error' ? 'border-mostaza bg-mostaza-05 text-mostaza' : 'border-orquidea bg-blanco-05 text-blanco-80'}`}>{mensaje}</p>}
      {items.length > 0 && (
        <div className="mt-5 space-y-2">
          <p className="font-mono text-[10px] text-blanco-50">PERSISTIDAS: {persistidas} · CAPTURA AUTORIZADA PENDIENTE: {pendientes}</p>
          {items.map((item) => (
            <div key={item.ideaId} className="border border-blanco-10 px-3 py-2 font-mono text-[10px] text-blanco-60">
              <span className="text-blanco">{item.code ?? item.ideaId.slice(0, 8)} · {item.title}</span>
              <span className="block mt-1">{item.persisted} persistida(s) · {item.pendingAuthorized} pendiente(s) · {item.errors.length} error(es)</span>
              {item.errors.map((error) => <span key={error} className="block text-mostaza">{error}</span>)}
            </div>
          ))}
        </div>
      )}
      <p className="mt-5 font-mono text-[10px] leading-5 text-blanco-50">El lote queda guardado por idea y URL original. Si se corta, el botón continúa desde el siguiente lote; repetir una operación no duplica la captura persistida.</p>
    </section>
  );
}
