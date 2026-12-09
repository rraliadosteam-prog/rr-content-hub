/**
 * Traspaso de un video entre las secciones del Hub durante navegación SPA.
 *
 * El archivo vive solo en memoria hasta que el editor lo consume; no se escribe
 * en localStorage, sessionStorage, IndexedDB ni en el servidor.
 */
let videoPendiente: File | null = null;

export function prepararVideoPendiente(archivo: File): void {
  videoPendiente = archivo;
}

export function consumirVideoPendiente(): File | null {
  const archivo = videoPendiente;
  videoPendiente = null;
  return archivo;
}
