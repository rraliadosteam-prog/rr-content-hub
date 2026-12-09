# RR Content Hub

Sistema multi-cliente de RR ALIADOS para ideación, aprobación, producción y publicación de contenido orgánico y de pauta.

## Acceso y entorno

En esta rama local, el Hub usa una puerta por código de proyecto y una cookie de sesión firmada (`HUB_SECRET`). El rol y los permisos se resuelven del lado servidor; el modo ejemplo es solo para desarrollo y no demuestra acceso productivo.

- `NEXT_PUBLIC_HUB_DEMO=true` permite probar la interfaz con fixtures y datos locales; se rechaza cuando `VERCEL_ENV=production`.
- Las operaciones reales de Hub usan el servidor y Supabase; el navegador no escribe directamente en sus tablas.
- La URL y configuración del despliegue no se deducen del estado de esta rama. No uses la demo local como prueba del entorno desplegado.
- Detalle de seguridad y límites: [`docs/SECURITY.md`](docs/SECURITY.md) y [`docs/AUDIT_MODE.md`](docs/AUDIT_MODE.md).

### Rutas principales en la rama local

| Ruta | Qué muestra |
|---|---|
| `/` · `/login` · `/select-project` | Portada, puerta por código del Hub y selector de proyecto |
| `/<proyecto>` | Resumen del proyecto y cola de trabajo |
| `/<proyecto>/ideas` · `/<proyecto>/ideas/<id>` | Banco de piezas y ficha completa |
| `/<proyecto>/material` | Material de Drive o de ejemplo; al elegir un video, lo descarga para pasarlo en memoria al editor integrado |
| `/<proyecto>/editar/foto` | Editor de foto integrado; procesa localmente en el navegador |
| `/<proyecto>/editar/video` | Editor de video integrado; exporta WebM y MP4 (H.264) en el navegador |
| `/<proyecto>/flow-ia` | Un botón para abrir Flow fuera del Hub; no es uno de los editores integrados |
| `/<proyecto>/aprobaciones · produccion · publicaciones · metricas` | Colas por fase |
| `/audit` · `/audit/admin` | Auditoría; algunas acciones dependen de configuración o credenciales |

El estado de estas rutas en modo ejemplo no demuestra que Drive, Google, el bucket o Supabase
estén conectados en producción. La corrección de alcance de los editores está en
[`docs/NOTA_spec_v2_editores.md`](docs/NOTA_spec_v2_editores.md).

Rol nocturno / detalle de flujo: [`docs/FLOW_REDESIGN.md`](docs/FLOW_REDESIGN.md).

## Stack

- Next.js 16 (App Router) + React + TypeScript
- Supabase (Postgres + Auth + Storage)
- Vercel

Las tablas viven en el namespace `rr_hub_*` dentro de un proyecto Supabase compartido con otras herramientas de RR, por lo que nunca se tocan las tablas legacy del CRM.

## Desarrollo

```bash
npm install
cp .env.example .env.local
npm run dev
```

Para datos reales hay que configurar Supabase y las variables de `.env.example`.

### Google Flow (ruta externa)

`/<proyecto>/flow-ia` conserva un único botón para abrir Flow fuera del Hub; no incrusta Flow ni usa una API. La persona elige su cuenta y devuelve manualmente el archivo desde Material. Flow no es el editor de foto ni el de video: esos dos módulos viven dentro del Hub en `/<proyecto>/editar/foto` y `/<proyecto>/editar/video`.

**Cuentas:** cada persona entra con SU correo personal. El hub no preselecciona ninguna cuenta: el enlace no lleva `Email`, ni `hd`, ni `login_hint`, y no existe una cuenta de empresa compartida. La variable `NEXT_PUBLIC_FLOW_DEFAULT_ACCOUNT` se quitó por eso.

### Material: Drive, edición y entrega

El módulo **Material** (`/<proyecto>/material`) es el recorrido completo:

1. **Carpeta de Drive** mediante Google Picker (`drive.file`) cuando están configuradas las credenciales; sin ellas, Material identifica explícitamente el modo ejemplo. Nunca se borran archivos ni se cambian permisos.
2. **Edición integrada**: `EDITAR` abre el editor de foto del Hub; el editor de video vive en `/<proyecto>/editar/video`. Ambos procesan el archivo en el navegador. La exportación de video ofrece WebM y MP4 (H.264); el audio AAC depende de lo que soporte el navegador.
3. **Quitar fondo** usa una heurística local y se rotula «Quitar fondo (básico)»; no afirma usar IA.
4. **Entrega y registro**: en modo productivo dependen de Drive, el bucket privado y la auditoría configurada. El modo ejemplo no valida subidas, enlaces firmados, permisos ni persistencia remota; la interfaz debe indicar cuándo una acción es de ejemplo.
5. **Límite de video**: el bucket actual admite imágenes, no video. La exportación local funciona, pero subir/entregar el video requeriría una decisión y cambio de almacenamiento; no se presupone ni se crea una migración.

Variables de entorno

Todas públicas salvo la última. Van en `.env.example` y, para que el equipo las vea, también en el entorno de Vercel (Preview y Production). **Sin valores reales y sin secretos**: no hay llaves privadas, ni contraseñas, ni tokens en el repositorio.

| Variable | Quién la llena | Si está vacía |
|---|---|---|
| `NEXT_PUBLIC_FLOW_DRIVE_FOLDER_URL` | Dirección. Enlace `https` de la carpeta en `drive.google.com`. | El bloque «Devolver al hub» dice: «Pendiente: Dirección configura la carpeta de Drive». |
| `NEXT_PUBLIC_GOOGLE_API_KEY` | Dirección. Llave pública de la API de Google (Picker y Drive). **Pendiente de configurar.** | Material funciona con material de ejemplo y lo dice en pantalla. |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Dirección. Identificador del cliente OAuth (aplicación web). **Pendiente de configurar.** | Igual que arriba. |
| `HUB_ENTREGA_URL_MINUTOS` | Dirección. Minutos de vida del enlace firmado. **Pendiente de configurar.** (60 por defecto) | Los enlaces firmados duran 60 minutos. |

El acceso a Drive es con la cuenta personal de cada persona: no se comparten contraseñas y los créditos de Flow son los de su plan.

## Base de datos

Migraciones canónicas e idempotentes, en orden:

1. `supabase/migrations/20260910_content_hub_isolated.sql` — esquema base, RLS y bucket.
2. `supabase/migrations/20260911_global_audit.sql` — interruptor global de auditoría y políticas de lectura anónima.

## Despliegue

Las credenciales nunca se guardan en el repositorio; viven en Vercel Environment Variables.

```bash
npx vercel build --prod && npx vercel deploy --prebuilt --prod
```

## Documentación

- [`docs/AUDIT_MODE.md`](docs/AUDIT_MODE.md) — modo público, interruptores y seguridad.
- [`docs/FLOW_REDESIGN.md`](docs/FLOW_REDESIGN.md) — flujo de 13 estados en 5 fases y reglas por rol.
- [`docs/AUDIT_2026-09-10.md`](docs/AUDIT_2026-09-10.md) — auditoría técnica end-to-end.
- [`DESIGN.md`](DESIGN.md) · [`PRODUCT.md`](PRODUCT.md) — diseño y producto.
