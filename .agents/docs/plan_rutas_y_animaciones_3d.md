# Plan de Implementación — Rutas Independientes (`/` y `/historial`) y Animaciones 3D Ligeras

## Goal Description

Mejorar la navegación y la experiencia visual de **El Buzón de Santa** en dos frentes sin sacrificar rendimiento ni accesibilidad:

1. **Vistas y rutas reales independientes (`/` y `/historial`):**
   - Sustituir el sistema actual de pestañas que alternan paneles debajo del mismo encabezado por **dos páginas completas con rutas propias** (`/` para escribir carta y `/historial` para el archivo postal).
   - Cada vista tendrá su propio hero (`<h1>`), contexto y flujo visual independiente, con enlaces reales (`<a href="/">`, `<a href="/historial">`), historial del navegador (`Atrás`/`Adelante`), soporte de recarga directa en Cloud Run y transiciones suaves entre vistas mediante la **View Transitions API** (con fallback automático).
2. **Caída de nieve y micro-interacciones 3D ligeras, elegantes y profesionales:**
   - Implementar efectos 3D con **CSS 3D nativo (`perspective`, `rotateX/Y`, `translate3d`) y física de resorte (`linear()`)** — **0 KB** de librerías pesadas (sin Three.js ni motores JS pesados), ejecutándose en el *compositor thread* de la GPU para mantener un rendimiento excelente (LCP/INP/CLS).

```mermaid
flowchart TB
  Nav["Navbar Persistente\n(Logo · Escribir carta [/] · Historial [/historial] · Control Nieve)"]
  Nav -->|"View Transition (/) "| P1["Vista / — ComposePage\nHero propio + Formulario + Carta de Santa 3D"]
  Nav -->|"View Transition (/historial)"| P2["Vista /historial — ArchivePage\nHero propio + Grid 3D de Cartas Guardadas"]
  BG["SnowfallLayer (3 capas de profundidad GPU)"] -.-> P1
  BG -.-> P2
```

---

## User Review Required

> [!IMPORTANT]
> **Resumen de animaciones e interacciones 3D propuestas (100% ligeras en CSS GPU):**
> 1. **Nieve 3D con profundidad en 3 planos (paralaje):** ~32 copos distribuidos en 3 capas (fondo lejano suave y lento, capa media, y primer plano nítido con vaivén lateral orgánico), animados exclusivamente con `transform: translate3d(...)`. Incluye un botón discreto en la barra superior (`Pausar nieve` / `Activar nieve`) para cumplir accesibilidad WCAG 2.2.2.
> 2. **Inclinación 3D táctil con reflejo cálido de chimenea:** Al pasar el cursor en escritorio sobre la **Carta de Santa** y las **tarjetas del historial**, la tarjeta responde con una inclinación sutil en 3D (máx. `4°`) y un brillo dorado suave que sigue el puntero (desactivado automáticamente en pantallas táctiles y con `prefers-reduced-motion`).
> 3. **Despliegue 3D de pergamino + sello de lacre con física de resorte:** Al llegar la respuesta de Santa, el pergamino se despliega en 3D (`perspective` + `rotateX`) y el sello carmesí/dorado se estampa con un efecto elástico suave (`linear()` easing con fallback `cubic-bezier`). Mientras Santa lee la carta, el sello flota suavemente en 3D.
> 4. **Transición suave entre rutas (`/` ↔ `/historial`) y apertura 3D en el historial:** Cambio de página fluido con **View Transitions API** + foco accesible al `<h1>` de la nueva vista, y despliegue suave del pergamino al pulsar *"Ver respuesta de Santa"* en una carta guardada.

> [!NOTE]
> **Enrutador sin dependencias extra:** Como solo existen dos rutas (`/` y `/historial`) y Express ya incluye fallback SPA (`app.get('*', ...)` en `server/index.ts`), usaremos un hook ligero sobre `window.history` (`useRoute.ts`, ~65 líneas) en lugar de sumar el peso de `react-router-dom`. Las URLs funcionan al recargar, compartir enlace directo (`/historial`) o usar los botones Atrás/Adelante del navegador.

---

## Open Questions

1. **¿Te parece bien el nivel de animaciones 3D propuesto** (nieve 3 capas + inclinación 3D sutil con brillo dorado + despliegue de pergamino y sello de lacre con resorte + transiciones entre `/` y `/historial`), o quieres añadir/quitar algún efecto?
2. **Al terminar y verificar el build**, ¿quieres que vuelva a **desplegar en Cloud Run** y hacer **push a GitHub**? (Y de paso, ¿borramos la carta de prueba `"Elena"` de Firestore o la dejamos?)

---

## Proposed Changes

### 1. Enrutamiento Real y Transiciones de Vista

#### [NEW] `src/hooks/useRoute.ts`
- Define `AppRoute = '/' | '/historial'`.
- Normaliza `window.location.pathname` (cualquier ruta desconocida redirige limpiamente a `/`).
- Escucha `popstate` para botones Atrás/Adelante del navegador.
- Expone `navigate(to: AppRoute)`:
  - Actualiza `window.history.pushState` y `document.title` dinámicamente según la vista.
  - Envuelve la actualización de estado en `document.startViewTransition(...)` cuando el navegador lo soporta y no hay `prefers-reduced-motion: reduce` (fallback inmediato en navegadores antiguos).
  - Tras la transición (`transition.finished`), desplaza el scroll al inicio y mueve el foco programático al `<h1>` (`tabIndex={-1}`) de la nueva página para accesibilidad.

---

### 2. Interacciones 3D y Nieve en 3 Capas

#### [NEW] `src/hooks/useTilt3D.ts`
- Hook reutilizable y ligero para inclinación 3D por puntero en tarjetas:
  - Solo se activa si `@media (hover: hover) and (pointer: fine)` y `@media (prefers-reduced-motion: no-preference)`.
  - Usa `requestAnimationFrame` para actualizar variables CSS (`--tilt-rx`, `--tilt-ry`, `--glare-x`, `--glare-y`) sin causar re-renderizados de React en cada movimiento del mouse.
  - Al salir el puntero (`onPointerLeave`), retorna suavemente a `0deg`.

#### [NEW] `src/components/SnowfallLayer.tsx`
- Renderiza ~32 copos deterministas (sin `Math.random()` en render) repartidos en 3 planos de profundidad:
  - **Capa lejana:** copos pequeños (`2px–3px`), baja opacidad (`0.25–0.35`), caída lenta (`22s–30s`).
  - **Capa media:** copos medianos (`3px–5px`), opacidad media (`0.45–0.6`), suave balanceo lateral (`15s–21s`).
  - **Capa cercana:** pocos copos más grandes (`5px–7px`) con suave resplandor invernal (`blur(0.6px)`), caída ligeramente más viva (`11s–15s`).
- Recibe `paused: boolean` (controlado desde el botón de la barra de navegación) y aplica `animation-play-state: paused` o ocultamiento limpio sin desmontar el DOM.
- Mantiene `view-transition-name: none` y `pointer-events: none` para no interferir con clics ni con View Transitions.

---

### 3. Separación en Páginas Independientes y Navegación

#### [MODIFY] `src/components/Header.tsx`
- Se transforma en una **barra de navegación limpia** (sin el hero fijo debajo):
  - Marca clickeable (`<a href="/">`) con emblema del sello postal (sutil rotación 3D al pasar el cursor).
  - Enlaces reales `<a href="/">Escribir carta</a>` y `<a href="/historial">Historial de cartas</a>` con `aria-current="page"` en la ruta activa (en lugar de `role="tab"`).
  - Botón compacto y discreto con icono de copo de nieve para **pausar/activar la nieve** (etiqueta dinámica `"Pausar nieve"` / `"Activar nieve"`).

#### [NEW] `src/pages/ComposePage.tsx`
- Vista completa de la ruta `/`:
  - Hero propio (`<h1 tabIndex={-1}>Escribe tu carta al Polo Norte</h1>` + subtítulo).
  - Grid responsive con `LetterComposer` y `SantaReplyCard`.

#### [NEW] `src/pages/ArchivePage.tsx`
- Vista completa de la ruta `/historial`:
  - Hero propio (`<h1 tabIndex={-1}>Archivo Postal del Polo Norte</h1>`, subtítulo, contador de cartas guardadas en la nube y botones *"Actualizar historial"* + *"Escribir nueva carta"*).
  - Renderiza `LettersArchive` con la cuadrícula de cartas.

#### [MODIFY] `src/App.tsx`
- Conecta `useRoute()`, `SnowfallLayer` (con estado `snowPaused`), `Header`, y renderiza condicionalmente `<ComposePage />` en `/` o `<ArchivePage />` en `/historial` dentro de `<main className="page-view">`.
- Conserva en estado compartido el archivo de cartas y la carta actual para que navegar entre `/` y `/historial` sea instantáneo sin perder contexto.

---

### 4. Animaciones 3D en Tarjetas y Estilos GPU

#### [MODIFY] `src/components/SantaReplyCard.tsx`
- Integra `useTilt3D` (inclinación 3D sutil máx. `3.5°` + brillo dorado de vela en pergamino).
- Cuando `status === 'loading'`, anima el sello de lacre con flotación/giro 3D suave mientras Santa lee la carta.
- Al llegar una respuesta (`hasLetter`), aplica animación **3D de despliegue de pergamino** (`parchment-unfold-3d`) y **estampado físico del sello de lacre** (`wax-seal-stamp` con `linear()` spring easing).

#### [MODIFY] `src/components/LettersArchive.tsx`
- Cada tarjeta del archivo usa `tilt-card-3d` (elevación e inclinación 3D sutil + borde dorado suave al hover).
- Al abrir *"Ver respuesta de Santa"*, el pergamino interior aparece con un despliegue 3D suave (`reply-unfold-3d`).

#### [MODIFY] `src/styles/tokens.css`
- Añade los keyframes GPU-composited (`snowFallLayer`, `parchmentUnfold3d`, `waxSealStamp`, `waxSealFloat3d`, `replyUnfold3d`) usando `@media (prefers-reduced-motion: no-preference)` (patrón opt-in recomendado por Modern Web Guidance).
- Define las clases `.tilt-card-3d` con `transform: perspective(1000px) rotateX(var(--tilt-rx, 0deg)) rotateY(var(--tilt-ry, 0deg))` y capa `::after` de brillo cálido (`radial-gradient` en `--glare-x`/`--glare-y`).
- Define las transiciones suaves de `::view-transition-old(page-view)` y `::view-transition-new(page-view)` con desactivación limpia en `prefers-reduced-motion: reduce`.

---

## Verification Plan

### Automated Checks
1. **Compilación y verificación de tipos estricta:**
   ```powershell
   npm run build
   ```
   Confirmar 0 errores de TypeScript en cliente y servidor, y verificar que el tamaño del bundle JS se mantiene ligero (~260 KB / ~79 KB gzip, sin dependencias externas de 3D).
2. **Prueba de rutas en servidor de producción (`node server/dist/index.js`):**
   - `GET /` → HTTP `200` (HTML SPA).
   - `GET /historial` → HTTP `200` (HTML SPA — verifica que recargar `/historial` directamente funciona sin 404).
   - `GET /api/health` y `GET /api/letters` → HTTP `200`.

### Manual Verification
1. Navegar entre `/` y `/historial` desde la barra superior y usando los botones **Atrás / Adelante** del navegador; verificar que la URL cambia y que cada vista muestra su propio encabezado sin paneles debajo del hero de escritura.
2. Recargar directamente en `/historial` y comprobar que carga el archivo de cartas correctamente.
3. Probar la inclinación 3D y el brillo cálido sobre la Carta de Santa y las tarjetas del historial en escritorio, verificar el estampado 3D del sello al enviar una carta, y probar el botón **Pausar nieve / Activar nieve**.
4. Probar en viewport móvil (390px) que todo sigue fluido, sin desbordamientos horizontales ni interferencias táctiles.
