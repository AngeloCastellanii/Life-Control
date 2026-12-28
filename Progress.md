# Progress — Life Control

Registro de avance. La descripción de secciones, temas y arquitectura está en [README.md](README.md).

---

## Cumplimiento de requerimientos (R01–R10)

| ID | Requerimiento | Implementación | Estado |
|----|---------------|----------------|--------|
| R01 | Framework de componentes | Slice.js 4.5, registro en `components.js` | ✅ |
| R02 | Estado global | Contexto `lifeControl` | ✅ |
| R03 | Eventos | `slice.events` (`ui:modal:open`, `task:changed`…) | ✅ |
| R04 | Tema claro y oscuro | Light y Dark | ✅ |
| R05 | Tema propio | Pink, Purple, Wine, Slice, Obsidian y clases `.lc-*` | ✅ |
| R06 | 3 o más entidades persistidas | 9 stores de datos y `meta` | ✅ |
| R07 | Modal interactivo | `ModalShell` con formularios y paneles | ✅ |
| R08 | 3 o más vistas con router | 10 rutas | ✅ |
| R09 | API externa | Tipo de cambio con estados de carga, éxito y error | ✅ |
| R10 | Arquitectura componentizada | `sections`, `forms`, `atoms`, `shell`, `Service`, `Utils` | ✅ |

---

## Novedades desde la primera versión

- **Vistas nuevas:** Notas, Hábitos, Vision Board, Estadísticas y Modo enfoque.
- **Navegación:** barra de cuatro vistas, accesos desde el Dashboard, buscador, deslizar en móvil y barra arriba o abajo.
- **Dominios:** pasan a Perfil, con presupuesto mensual. Ya no existe `/domains`.
- **Temas:** Pink, Purple y Wine. Wine reemplaza a DarkRed.
- **Tareas:** pasos, repetición, franjas horarias y detalle.
- **Finanzas:** métodos de pago, fondo para repartir, registrar y descontar dinero, movimientos por método y detalle.
- **Compras:** precio, egreso automático y reposo.
- **Notas:** listas, fijar, archivar, agregar y recordatorio.
- **Hábitos:** racha, récord, meta semanal, saltar, pausar y calendario.
- **PWA:** funciona sin internet, avisos del teléfono y respaldo en JSON.
- **Vision Board:** cada foto se tacha por separado, tiene nombre y se reduce al subirla.
- **Deshacer al borrar**, resumen semanal y recordatorio de respaldo.
- **Framework:** Slice.js 4.5.3 y CLI 4.10.0 (antes 3.3.6 y 3.6.3).
- **Perfil:** moneda, ocultar bloques pasados y guía inicial.

---

## Incidencias resueltas

| Problema | Solución |
|----------|----------|
| Loading infinito al iniciar | `slice.loading.stop()` en `finally` |
| MultiRoute no renderizaba al entrar | `render()` explícito en `AppShell` |
| Servicios no persistían | Estructura `Service/Nombre/Nombre.js` |
| IDs duplicados al re-renderizar | Prefijos y destrucción selectiva |
| Bundles de producción rotos con Slice 3 | Corregidos en Slice 4; se quitó `strip-bundles.mjs` |
| Tareas en bloques en fechas incorrectas | Rango de fechas en `plannerDates.js` |
| Caché PWA en móvil | Botón limpiar caché en Perfil |
| Desde las 8 p. m. (UTC-4) finanzas, compras, tareas y metas contaban el día siguiente | Fecha local en todos los cálculos, con pruebas en `tests/dates.test.js` |
| Sumar un mes al 31 de enero daba 3 de marzo | `addMonths` en compras y tareas recurrentes |
| Los bloques por defecto borrados o renombrados volvían | Se siembran solo si no existe `defaultBlocksSeeded` |
| Desmarcar y marcar una tarea recurrente la duplicaba | No se crea si la siguiente ya existe |
| Vision Board vacío o "servicio no disponible" al abrir | `AppShell` espera a los servicios |
| La pantalla dependía de la red y de los avisos | La tasa y `ReminderService` cargan en segundo plano |
| `/focus` abierto directo no mostraba el panel | `AppShell` lo abre al terminar de construirlo |
| Desmarcar una compra el mismo día no hacía nada ni devolvía el dinero | Se restaura el artículo y se borra el egreso |
| Si compartir el respaldo fallaba, no se descargaba | Pasa a la descarga, salvo que se cancele |
| Textos cortados en la barra a 390 px | Letra y márgenes menores en teléfonos estrechos |
| Fotos de más de 2,5 MB rechazadas | Se reducen a 1280 px (límite de entrada: 30 MB) |
| Slice 4 reserva `update()` | Los servicios usan `edit()`, con una prueba que lo vigila |

Las fechas que se guardaron antes del arreglo no se modifican.

---

## Rediseño visual (27/12/2026)

- Capa común en `styles/lifeControl.design.css`: superficies sin brillo, títulos sin icono, Dashboard compacto, acciones discretas y botones flotantes en fila.
- Se mantiene la tipografía del sistema. Caché `life-control-v12`.
- Idiomas es/en/it (ver README). Cuentas con correo y contraseña y sincronización automática en Supabase (proyecto Life-Control). Acceso en ventana propia y presentación de inicio de 6 pantallas. Pendiente: configurar URLs de retorno y SMTP propio, probar el correo real, fotos en Storage.
- `ModalShell` no aplica la clase `app-shell--modal-open` (visto, sin corregir).

## Pendiente

### Detalles observados

- `slice doctor` avisa de limpiezas con `innerHTML`, un temporizador en el planificador y un listener global en `Sidebar`. No bloquean el build.

### Vistos en el código, sin probar

- `api/_dist/` es una compilación antigua versionada que nada usa.
- Los bloques que ya se hubieran duplicado o las tareas repetidas en un dispositivo no se borran solos.

---

## Siguiente


---

## Verificación del 27/12/2026

Probado en navegador (390 px y 1280 px) con Slice 4, en desarrollo y con el build de producción: todas las rutas, bienvenida, los 7 temas, edición de cada tipo de dato, completar tareas, pausar hábitos, tachado de fotos, enfoque, carga sin internet e importación de respaldo. `pnpm test` pasa.

En una red móvil simulada, los bundles bajan la primera carga de 13,4 s (129 peticiones) a 9,4 s (88).

También se probaron la descarga del respaldo, deshacer borrados, la compra desmarcada, los nombres y la reducción de fotos y el resumen semanal.

No probado: compartir el respaldo desde un teléfono, notificaciones del sistema, gestos táctiles, iOS y el despliegue en Vercel.
