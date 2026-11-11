# Nota de corrección de la spec v2 — editores exactos dentro de Content Hub

**Fecha:** 11 de noviembre de 2026
**Rama:** `feat/exact-craft-editors`
**Decisión:** Content Hub usa las mismas aplicaciones completas que se ven en Craft.

## Respuesta corta

`Editar foto` y `Editar video` ya no mantienen una segunda interfaz simplificada en Next.js. Las rutas del proyecto abren los builds completos Rust/WASM de RR Imagen y RR Motion, servidos bajo el mismo dominio de Content Hub.

## Recorrido

1. La persona entra por `/{cliente}/editar/foto` o `/{cliente}/editar/video`.
2. Content Hub valida que el cliente exista.
3. La ruta abre la subaplicación exacta:
   - `/editors/rr-imagen/index.html`
   - `/editors/rr-motion/index.html`
4. El navegador conserva la página anterior en el historial; **Atrás** vuelve al proyecto del Hub.

## Decisiones técnicas

| Tema | Decisión |
|---|---|
| Interfaz | Se conserva intacta la aplicación entregada en Craft. |
| Integración | Subaplicaciones estáticas del mismo dominio, no una reimplementación React. |
| Assets | Cada árbol conserva su HTML, JavaScript, WASM, snippets y audio worklet con rutas relativas. |
| Licencias | Cada subaplicación publica sus licencias, atribuciones y términos de marca junto al build. |
| Iframe | No se usa: el Hub aplica `X-Frame-Options: DENY` y `frame-ancestors 'none'`. |
| Material → editor | Abre el editor correcto. El archivo se importa con los controles del editor. |
| Traspaso automático | Fuera de este cambio: los builds no exponen un protocolo verificado para recibir bytes desde Material. |
| Procesamiento | Sigue ocurriendo en el navegador; no se añade un servicio externo de edición. |
| Despliegue | Los editores suman 82.641.139 bytes (78,81 MiB); el checkout desplegable ronda 86 MB y debe medirse antes de usar el límite de 100 MB de Vercel Hobby por CLI. |

## Qué no se afirma

- Que el modo demo pruebe Drive, Supabase, almacenamiento o permisos productivos.
- Que RR Motion o RR Imagen tengan paridad literal con CapCut Pro o Photoshop.
- Que Material transfiera automáticamente un archivo abierto al editor: eso requiere un contrato explícito y pruebas propias.

## Verificación esperada

- Los HTML, JavaScript, WASM, snippets y audio worklet responden `200` desde `/editors/*`.
- El WASM se sirve con `Content-Type: application/wasm`.
- Las rutas `/{cliente}/editar/*` terminan en la subaplicación correcta.
- Importación local, edición, exportación, recarga y botón **Atrás** funcionan sin errores de consola.

Esta nota manda sobre la versión anterior de este documento en todo lo que la contradiga.
