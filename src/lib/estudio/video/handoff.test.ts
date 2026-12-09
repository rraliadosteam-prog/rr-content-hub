import { beforeEach, describe, expect, it } from 'vitest';
import { consumirVideoPendiente, prepararVideoPendiente } from './handoff';

beforeEach(() => {
  consumirVideoPendiente();
});

describe('traspaso temporal de Material al editor de video', () => {
  it('entrega el archivo una sola vez durante la navegación interna', () => {
    const archivo = new File(['video de prueba'], 'pieza.mp4', { type: 'video/mp4' });

    prepararVideoPendiente(archivo);

    expect(consumirVideoPendiente()).toBe(archivo);
    expect(consumirVideoPendiente()).toBeNull();
  });

  it('conserva solo el último archivo preparado y no lo persiste en el navegador', () => {
    const primero = new File(['primero'], 'primero.mp4', { type: 'video/mp4' });
    const segundo = new File(['segundo'], 'segundo.mp4', { type: 'video/mp4' });

    prepararVideoPendiente(primero);
    prepararVideoPendiente(segundo);

    expect(consumirVideoPendiente()).toBe(segundo);
  });
});
