import Link from 'next/link';
import { quienEs } from '@/lib/quien-es';
import { getIdeas, getClientesDeLaPersona } from '@/lib/data';
import { statusMeta, type WorkflowStatus } from '@/lib/flow';

const cantidad = (n: number, una: string, varias: string) => `${n} ${n === 1 ? una : varias}`;
const iniciales = (nombre: string) => {
  const palabras = nombre.trim().split(/\s+/);
  return (palabras.length > 1 ? palabras.slice(0, 2).map((parte) => parte[0]).join('') : palabras[0]?.slice(0, 2) || 'RR').toUpperCase();
};

export default async function Home() {
  const [sesion, { abiertos, cerrados }] = await Promise.all([quienEs(), getClientesDeLaPersona()]);
  const conConteo = await Promise.all(abiertos.map(async (cliente) => {
    const ideas = await getIdeas(cliente.id);
    return {
      cliente,
      piezas: ideas.length,
      decisiones: ideas.filter((idea) => idea.status === 'voting').length,
      clientePendiente: ideas.filter((idea) => statusMeta(idea.status as WorkflowStatus).who.toUpperCase().includes('CLIENTE')).length,
    };
  }));
  conConteo.sort((a, b) => Number(b.cliente.slug === sesion?.proyecto) - Number(a.cliente.slug === sesion?.proyecto));
  const piezas = conConteo.reduce((total, item) => total + item.piezas, 0);
  const pendientes = conConteo.reduce((total, item) => total + item.clientePendiente, 0);

  return (
    <main className="rr-studio">
      <div className="rr-frame">
        <header className="rr-top">
          <span className="rr-lockup">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/rr-symbol-fucsia-on-negro.png" width="43" height="37" alt="" />
            <span><strong>Content Hub</strong><small>RR Aliados · Estudio</small></span>
          </span>
          <span className="rr-status">{sesion ? 'Espacio de trabajo' : 'Solo lectura'}</span>
        </header>
        <nav className="rr-tabs" aria-label="Accesos al Content Hub">
          <Link className="rr-tablike" href="/" aria-current="page">Inicio</Link>
          <a className="rr-tablike" href="#proyectos">Proyectos</a>
        </nav>
        <section className="rr-hero" aria-labelledby="inicio-title">
          <div className="rr-hero-copy rr-fade">
            <p className="rr-eyebrow">Dirección de contenido · 01</p>
            <h1 id="inicio-title">De idea <em>a publicación.</em></h1>
            <p>El espacio de RR para ordenar las piezas, decidir qué sigue y llevar el trabajo hasta la entrega.</p>
            <a className="rr-hero-cta" href="#proyectos">Abrir proyectos <span aria-hidden="true">↘</span></a>
          </div>
          <figure className="rr-hero-image" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/rr-editorial-board.svg" alt="" width="780" height="590" fetchPriority="high" />
          </figure>
        </section>

        <section className="rr-metrics" aria-label="Resumen de actividad">
          <div className="rr-metric"><strong>{conConteo.length}</strong><span>Proyectos abiertos</span></div>
          <div className="rr-metric"><strong>{piezas}</strong><span>Piezas en total</span></div>
          <div className="rr-metric"><strong>{pendientes}</strong><span>Esperando al cliente</span></div>
        </section>

        <section className="rr-section" id="proyectos" aria-labelledby="proyectos-title">
          <div className="rr-section-head">
            <div><p className="rr-eyebrow">01 / Espacios de trabajo</p><h2 id="proyectos-title">Elige un proyecto</h2></div>
            <p className="rr-muted">{cantidad(conConteo.length, 'proyecto abierto', 'proyectos abiertos')}</p>
          </div>
          {conConteo.length ? (
            <div className="rr-grid">
              {conConteo.map(({ cliente, piezas, decisiones }, i) => (
                <article className="rr-project" key={cliente.slug}>
                  <Link href={`/${cliente.slug}`}>
                    <div className="rr-art" data-tone={i % 3} aria-hidden="true"><span>{iniciales(cliente.name)}</span></div>
                    <div className="rr-card-copy">
                      <h3>{cliente.name}</h3>
                      <p>{cantidad(piezas, 'pieza', 'piezas')}{decisiones > 0 ? ` · ${cantidad(decisiones, 'por decidir', 'por decidir')}` : ''}</p>
                      <div className="rr-card-cta">
                        <span>{cliente.slug === sesion?.proyecto ? 'Volver al tablero' : 'Abrir tablero'}</span>
                        <span aria-hidden="true">↗</span>
                      </div>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="rr-empty">
              <p>{cerrados.length ? 'No tienes un proyecto abierto.' : 'Todavía no hay proyectos en el Hub.'}</p>
              <p>{cerrados.length ? 'Solicita acceso a quien administra el Hub.' : 'Cuando se cree el primero, aparecerá aquí.'}</p>
            </div>
          )}
          {cerrados.length > 0 && (
            <details className="rr-empty"><summary>Proyectos no disponibles · {cerrados.length}</summary>
              <ul>{cerrados.map((cliente) => <li key={cliente.slug}>{cliente.name}</li>)}</ul>
            </details>
          )}
        </section>
        <footer className="rr-footer">RR Aliados · Content Hub</footer>
      </div>
    </main>
  );
}
