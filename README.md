# Life Control

Organizador personal en PWA: tareas, tiempo, dinero, compras, notas, hábitos y metas. No tiene backend de datos: todo se guarda en el dispositivo (IndexedDB). Construido con **Slice.js 4** (Web Components), Tailwind CSS v4 y pnpm.

**Demo:** *(actualizar con la URL de Vercel)*

---

## Requisitos

- **Node.js** 22.x
- **pnpm** 11 (`corepack enable` si hace falta)

Slice.js no se instala aparte: `pnpm install` descarga el framework y su CLI.

## Ejecutar

```powershell
git clone https://github.com/AngeloCastellanii/Life-Control.git
cd Life-Control
pnpm install
pnpm dev
```

La app queda en `http://localhost:3001`.

`pnpm dev` y `pnpm run build` regeneran dos archivos versionados: `src/App/styleVersion.js` y `src/Styles/tailwind.css`.

## Scripts

| Comando | Descripción |
|---------|-------------|
| `pnpm dev` | Compila CSS y levanta el servidor de desarrollo |
| `pnpm test` | Pruebas de fechas, servicios, funciones y variables de entorno |
| `pnpm run build` | Build de producción en `dist/`, minificado y con bundles |
| `pnpm start` | Servidor Express (usa `dist/` si `NODE_ENV=production`) |
| `pnpm run build:vercel` | Build más salida para Vercel |
| `pnpm run icons:generate` | Iconos PWA desde `src/images/icon.svg` |

---

## Navegación

La barra tiene cuatro vistas: **Dashboard, Planificador, Finanzas y Perfil**. Compras, Notas, Hábitos y Vision Board se abren desde las tarjetas del Dashboard.

- **Buscar:** vistas y contenido (tareas, movimientos, compras, notas, hábitos, metas y dominios).
- **Botón +:** crea el elemento de la vista actual.
- **Enfoque:** botón flotante que muestra el bloque actual con sus tareas y cuenta regresiva. En Hábitos muestra los de hoy.
- **Avisos:** botón flotante con los recordatorios entregados.
- En móvil se cambia de vista deslizando. Doble toque en el logo mueve la barra arriba o abajo.

## Secciones

| Ruta | Sección | Qué hace |
|------|---------|----------|
| `/` | Dashboard | Saludo, aviso de respaldo, resumen de la semana, capacidad del día, tipo de cambio con calculadora, tareas con filtros, pagos y compras pendientes, Vision Board y estadísticas con presupuesto por dominio |
| `/planner` | Planificador | Día, semana y mes. Bloques de tiempo, tareas sin bloque, pagos y compras del día |
| `/finances` | Finanzas | Métodos de pago, fondo total, registrar y descontar dinero, por pagar, por cobrar, hechos y movimientos por método |
| `/shopping` | Compras | Listas diaria, semanal, mensual y anual, con precio y reposo |
| `/notes` | Notas | Texto o lista, fijar, archivar, agregar al final y recordatorio |
| `/habits` | Hábitos | Frecuencia, meta semanal, racha, récord, saltar, pausar y calendario |
| `/vision` | Vision Board | Metas con hasta 4 fotos, fecha objetivo y estado de lograda. Cada foto se tacha por separado |
| `/settings` | Perfil | Nombre, tema, moneda, avisos, dominios, respaldo, limpiar caché y guía |
| `/stats` | Estadísticas | Abre el Dashboard en el bloque de estadísticas |
| `/focus` | Modo enfoque | Abre el panel de enfoque sobre el Dashboard |

## Funciones

- **Tareas:** urgencia, dominio, duración, fecha de inicio y tope, repetición diaria, semanal o mensual, franja horaria y pasos.
- **Finanzas:** al marcar un movimiento como hecho se actualiza el saldo del método. Un método puede ser el fondo para repartir.
- **Compras:** al marcar un artículo con precio se registra el egreso. Desmarcarlo el mismo día lo revierte.
- **Vision Board:** cada foto puede llevar un nombre. El botón ✓ la tacha como lograda y la tarjeta muestra cuántas llevas. La meta completa se marca aparte. Las fotos subidas se reducen a 1280 px.
- **Deshacer:** al borrar un elemento aparece «Deshacer» durante 7 segundos.
- **Resumen semanal:** tareas hechas, gastado, recibido y rachas, de lunes a hoy.
- **Notas:** pegar texto con viñetas lo convierte en lista.
- **Respaldo:** exporta e importa todos los datos en JSON. Importar reemplaza lo que haya en el dispositivo. Si pasa un mes sin exportar, el Dashboard lo recuerda.
- **Avisos:** tareas vencidas, compras, hábitos con hora y notas con recordatorio.
- **Sin internet:** la app abre desde la caché y muestra la última tasa conocida.

## Idiomas

Español, inglés e italiano. Por defecto se usa el idioma del dispositivo (inglés si no es ninguno de los tres) y se cambia en Perfil.

- `src/Components/Utils/i18n.js`: `t(texto, ...valores)`. La clave es el texto en español.
- `src/Components/Utils/i18nDictionary.js`: una línea por texto, `español|inglés|italiano`.
- Al añadir un texto nuevo, envuélvelo en `t()` (las plantillas HTML se traducen solas) y añade su línea.

Las fechas y horas usan la zona horaria del dispositivo.

---

## Cuenta y sincronización

Opcional. Se entra desde el botón «Iniciar sesión» del inicio, la presentación o Perfil, en una ventana propia. Usa el proyecto Supabase `Life-Control`: correo y contraseña (mínimo 8 caracteres), con recuperación por correo, y una copia completa por usuario (tabla `backups`, protegida con RLS).

- Al crear la cuenta, lo que ya había en el dispositivo se sube a ella.
- Al iniciar sesión se muestran los datos de la cuenta; si el dispositivo tenía otros, pide confirmación antes de reemplazarlos.
- Los cambios se guardan solos a los pocos segundos. Al abrir o volver a la app se trae lo más nuevo.
- Si el dispositivo y la cuenta cambiaron a la vez, la app pregunta cuál conservar.
- Cerrar sesión deja los datos en el dispositivo.

Recuperar la contraseña: la ventana de acceso acepta el código numérico del correo; si el correo trae un enlace, se toca una sola vez y se crea la contraseña en la página que se abre. Para que el correo traiga el código hace falta un SMTP propio en Supabase y añadir `{{ .Token }}` a la plantilla «Reset password».

- `src/Components/Utils/cloud.js`: llamadas a Supabase con `fetch` (URL y clave publicable).
- `supabase/migrations/`: esquema.

En el panel de Supabase, **Authentication → URL Configuration**: pon la URL de producción como *Site URL* y añade en *Redirect URLs* `http://localhost:3001/**` y `https://<tu-dominio>/**`.

El correo incluido en Supabase solo envía a miembros de la organización. Para otros usuarios hace falta configurar un SMTP propio.

---

## Temas

Se eligen en Perfil o en la guía inicial. La preferencia se guarda en `localStorage` (`sliceTheme`).

| Tema | Nombre en la guía | Fondo | Acento |
|------|-------------------|-------|--------|
| `Light` (por defecto) | Claro | `#eef6ff` | `#2563eb` |
| `Dark` | Oscuro | `#09090b` | `#3b82f6` |
| `Pink` | Rosa | `#fff1f5` | `#db2777` |
| `Purple` | Morado | `#f5f3ff` | `#7c3aed` |
| `Wine` | Wine | `#ffffff` | `#6e1224` |
| `Slice` | Verde | verde menta | `#3f7359` |
| `Obsidian` | Obsidiana | `#121416` | `#536878` |

El antiguo tema `DarkRed` pasa solo a `Wine`.

`styles/lifeControl.design.css` es la capa visual común a todos los temas: superficies, Dashboard y botones flotantes. Toma los colores de cada tema.

---

## Datos

Base IndexedDB `life-control` (versión 6).

| Store | Contenido |
|-------|-----------|
| `domains` | Etiquetas con color y presupuesto mensual |
| `tasks` | Tareas, con `domainId` y `blockId` |
| `timeBlocks` | Bloques con horario y regla (flexible o fijo) |
| `finances` | Pagos y cobros, con `accountId` y `domainId` |
| `paymentMethods` | Métodos de pago y saldo |
| `shopping` | Artículos con frecuencia y próxima fecha |
| `notes` | Notas y listas |
| `habits` | Hábitos y días hechos o saltados |
| `vision` | Metas e imágenes, con su nombre (`captions`) y si están logradas (`imagesDone`) |
| `meta` | Perfil y saldo total |

Las preferencias de interfaz van en `localStorage` con prefijo `lc_`.

Las fechas de calendario son texto `AAAA-MM-DD` en hora local. Usa `todayISO`, `toISO`, `addDays` y `addMonths` de `plannerDates.js`. No uses `toISOString()` para una fecha de calendario: devuelve UTC.

## Tipo de cambio

`ExchangeRateService` consulta `https://open.er-api.com/v6/latest/USD`. La moneda (VES, EUR o USD) se elige en Perfil. Documentación: https://www.exchangerate-api.com/docs/free

## Arquitectura

```
src/
├── App/            # index.html y arranque
├── Components/
│   ├── AppComponents/
│   │   ├── sections/   # vistas y utilidades de dominio
│   │   ├── forms/      # formularios y paneles del modal
│   │   ├── atoms/      # TaskCard, TimeBlock, FocusOverlay…
│   │   └── shell/      # AppShell, Sidebar, ModalShell
│   ├── Service/        # datos, recordatorios y tipo de cambio
│   ├── Utils/          # duraciones y franjas horarias
│   └── Visual/         # componentes base de Slice
├── Themes/
├── Styles/         # CSS publicado (tailwind.css es generado)
├── routes.js
└── service-worker.js
api/                # funciones de Vercel y middleware local
server/             # Express: desarrollo y producción local
styles/             # fuentes de Tailwind (no se publican)
scripts/            # build, Vercel e iconos
tests/
```

- **Estado:** contexto `lifeControl`.
- **Flujo:** la vista llama a un servicio, el servicio guarda en IndexedDB, actualiza el contexto y emite un evento.
- **Modales:** eventos `ui:modal:open` y `ui:modal:close`.
- **Arranque:** `AppShell` espera `window.lifeControlReady` (servicios de datos listos). La tasa de cambio y los avisos cargan después, para no retrasar la pantalla.

### Reglas de Slice 4

- No declares `update()` en un servicio: es un método del ciclo de vida y solo recibe un argumento. Para modificar datos usa `edit(id, cambios)`.
- No declares `sliceId` en `static props`: se pasa directamente a `slice.build`.
- Cada carpeta dentro de una categoría de `sliceConfig.json` debe ser un componente.

## Despliegue (Vercel)

`vercel.json` define `pnpm run build:vercel` con salida en `dist`. El build genera bundles de Slice por vista, así la primera carga pide menos archivos.

Si tras un despliegue no ves cambios: **Perfil** → **Limpiar caché y recargar**.

---

## Autor

Angelo Castellani — Proyecto 1, programación basada en componentes (Slice.js). El avance y los fallos pendientes están en [Progress.md](Progress.md).
