# Progress — Life Control

Registro de avance. La descripción de secciones, temas y arquitectura está en [README.md](README.md).

---

## Cumplimiento de requerimientos (R01–R10)

| ID | Requerimiento | Implementación | Estado |
|----|---------------|----------------|--------|
| R01 | Framework de componentes | Slice.js 3.3.x, registro en `components.js` | ✅ |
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
- **Perfil:** moneda, ocultar bloques pasados y guía inicial.

---

## Incidencias resueltas

| Problema | Solución |
|----------|----------|
| Loading infinito al iniciar | `slice.loading.stop()` en `finally` |
| MultiRoute no renderizaba al entrar | `render()` explícito en `AppShell` |
| Servicios no persistían | Estructura `Service/Nombre/Nombre.js` |
| IDs duplicados al re-renderizar | Prefijos y destrucción selectiva |
| Bundles de producción rotos | `scripts/strip-bundles.mjs` los elimina |
| Tareas en bloques en fechas incorrectas | Rango de fechas en `plannerDates.js` |
| Caché PWA en móvil | Botón limpiar caché en Perfil |
| Desde las 8 p. m. (UTC-4) finanzas, compras, tareas y metas contaban el día siguiente | Fecha local en todos los cálculos, con pruebas en `tests/dates.test.js` |
| Sumar un mes al 31 de enero daba 3 de marzo | `addMonths` en compras y tareas recurrentes |

Las fechas que se guardaron antes del arreglo no se modifican.

---

## Pendiente

### Fallos reproducidos

1. **Los bloques Mañana, Tarde y Noche reaparecen** al recargar si se borran o renombran. `TimeBlockService.seedDefaultBlocks` guarda la marca `defaultBlocksSeeded` pero no la consulta.
2. **Las tareas recurrentes se duplican** al desmarcar y volver a marcar. `TaskService.toggleComplete` crea la siguiente cada vez.
3. **El Vision Board del Dashboard puede salir vacío** al abrir la app (`VisionService no disponible` en consola). El router de Slice arranca solo a los 50 ms, antes de que terminen los servicios.

### Detalles observados

- A 390 px la barra corta los textos ("Dashb…", "Planifi…").
- Cada modal llena la consola de avisos `Unknown props`: `ModalShell` pasa todas las propiedades a todos los formularios.
- Si compartir el respaldo falla, no se intenta la descarga (`dataBackup.js`).

### Vistos en el código, sin probar

- Desmarcar una compra no revierte el egreso.
- El planificador dice "Crea un dominio en Dominios primero", y ahora es en Perfil.
- Sin uso: `StatsSection`, `WalletForm` y `Navbar`.
- `api/_dist/` es una compilación antigua versionada que nada usa.
- Hay versiones nuevas de `slicejs-cli` (4.x) y del framework (4.x). Actualizar requiere probar todo de nuevo.

---

## Verificación del 27/12/2026

Probado en navegador (390 px y 1280 px), en desarrollo y con el build de producción: onboarding, dominios, tareas, pasos, bloques, métodos de pago, movimientos, compras, notas, hábitos, metas, filtros del Dashboard, calculadora, buscador, enfoque, los 7 temas, carga sin internet e importación de respaldo.

No probado: exportar el respaldo (el navegador de pruebas deniega compartir), notificaciones del sistema, gestos táctiles, iOS y el despliegue en Vercel.
