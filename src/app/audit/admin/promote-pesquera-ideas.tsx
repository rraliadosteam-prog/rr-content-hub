'use client';

import { useState } from 'react';

type State = 'idle' | 'loading' | 'done' | 'error';

export default function PromoverIdeasPesquera() {
  const [state, setState] = useState<State>('idle');
  const [message, setMessage] = useState('');

  async function promote() {
    if (state === 'loading') return;
    setState('loading');
    setMessage('');
    const response = await fetch('/api/audit/admin/promote-pesquera-ideas', { method: 'POST' });
    const body = await response.json().catch(() => ({})) as {
      error?: string;
      count?: number;
      promoted?: Array<{ code?: string | null }>;
    };
    if (!response.ok) {
      setState('error');
      setMessage(body.error ?? 'No se pudieron enviar las ideas al cliente.');
      return;
    }
    setState('done');
    const codes = (body.promoted ?? []).map((idea) => idea.code).filter(Boolean);
    setMessage(body.count
      ? `${body.count} ideas enviadas al cliente${codes.length ? `: ${codes.join(', ')}` : '.'}`
      : 'No había ideas en revisión interna pendientes de enviar.');
  }

  return (
    <section className="mt-6 border border-mostaza/60 bg-mostaza-05 p-5 sm:p-7">
      <p className="mono-label text-mostaza">[PESQUERA ORO DEL MAR · ENVIAR A CONFIRMACIÓN]</p>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-blanco-70">
        Envía las ideas que siguen en revisión interna a la cola del cliente. Es una operación fija para Pesquería, queda registrada en el historial de cada idea y se puede repetir sin duplicar movimientos.
      </p>
      <button
        type="button"
        onClick={promote}
        disabled={state === 'loading'}
        className="mt-5 min-h-12 w-full border border-mostaza bg-mostaza px-5 py-3 font-mono text-xs font-bold text-negro transition-colors hover:bg-mostaza/80 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {state === 'loading' ? 'ENVIANDO IDEAS…' : 'ENVIAR IDEAS A CONFIRMACIÓN'}
      </button>
      {message && (
        <p role={state === 'error' ? 'alert' : 'status'} className={`mt-4 border-l-4 px-4 py-3 text-sm leading-6 ${state === 'error' ? 'border-mostaza bg-mostaza-05 text-mostaza' : 'border-orquidea bg-blanco-05 text-blanco-80'}`}>
          {message}
        </p>
      )}
      <p className="mt-5 font-mono text-[10px] leading-5 text-blanco-50">
        No cambia otras marcas ni acepta estados enviados desde el navegador. La cliente podrá confirmar o pedir ajustes desde Aprobaciones.
      </p>
    </section>
  );
}
