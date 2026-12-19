# AGENTS.md — El Buzón de Santa

Guía de arquitectura y flujo de desarrollo paso a paso para que agentes de IA y desarrolladores construyan, integren y desplieguen la aplicación web **"El Buzón de Santa"** en Google Cloud Platform (GCP), cumpliendo con los requisitos de las Actividades 2 y 3 en un único proyecto evolutivo.

---

## Contexto y Stack Técnico

* **Objetivo:** Aplicación web pública donde los usuarios escriben una carta a Santa, reciben una respuesta generada por **Gemini** con una personalidad definida por un *System Prompt*, y las cartas se persisten en una base de datos en la nube.
* **Stack Base:**
  * **Frontend:** React + **Vite** + **TypeScript** (strict mode) + Tailwind CSS (mapeado desde el diseño de Google Stitch).
  * **Backend / API:** Node.js / Express o Fastify (TypeScript) sirviendo los endpoints `/api/*` y el build estático de Vite (`dist/`) para desplegar en un solo servicio en **Cloud Run**.
  * **IA:** SDK oficial de Google Gemini (`@google/genai`).
  * **Base de datos:** **Cloud Firestore** (recomendado en GCP) o Cloud SQL.
* **Entregables finales obligatorios:**
  1. URL pública de la aplicación desplegada en GCP (`gdp-event-pl3imm`).
  2. *System Prompt* documentado que define la personalidad de Santa.
  3. Repositorio público en GitHub con el código fuente.
  4. Nombre del servicio de base de datos en la nube utilizado (ej. Cloud Firestore).

---

## Estándares Obligatorios (React + Modern Web Guidance)

### 1. Buenas Prácticas de React + TypeScript

* **Tipado estricto:** `strict: true` en `tsconfig.json`. Prohibido el uso de `any` implícito; tipar props, estado, payloads de API, respuestas de Gemini y documentos de la base de datos.
* **Separación de responsabilidades:**
  * `src/components/`: Componentes de UI pequeños, reutilizables y puros.
  * `src/hooks/`: Lógica de estado y flujos asíncronos (ej. `useSantaLetter.ts`, `useLettersArchive.ts`).
  * `src/services/`: Clientes de red hacia `/api/*` (ej. `santaApi.ts`).
  * `src/types/`: Interfaces compartidas (`Letter`, `SantaTone`, `ApiResponse`).
* **Gestión de estado limpia:**
  * Manejar estados explícitos de UI: `idle | loading | success | error`.
  * No usar `useEffect` para derivar estado; reservarlo únicamente para sincronización con sistemas externos.
  * Incluir un `ErrorBoundary` en el árbol principal para evitar pantallas en blanco ante fallos inesperados.
  * Usar `key` estables en listas (IDs de Firestore/BD, nunca índices de array si la lista cambia).

### 2. Modern Web Guidance (enfoque Google / web.dev)

* **Semántica y Accesibilidad (a11y):**
  * Landmarks HTML correctos (`<header>`, `<main>`, `<nav>`, `<section>`, `<footer>`).
  * Cada input y textarea debe tener su `<label>` asociado explícitamente (`htmlFor` / `id`).
  * Navegación completa por teclado, estados de `:focus-visible` claros, contraste suficiente y atributos `aria-live="polite"` para anunciar la respuesta de Santa o errores.
* **Core Web Vitals (Rendimiento):**
  * **CLS (Layout Shift):** Reservar espacio/aspect-ratio en tarjetas, sellos, iconos y skeleton loaders para evitar saltos visuales.
  * **LCP & Fuentes:** Usar `font-display: swap` al cargar fuentes personalizadas y minimizar CSS/JS bloqueante.
  * **INP (Interacción):** Evitar bloqueos en el hilo principal y usar feedback inmediato al enviar el formulario.
* **Seguridad:**
  * **Cero secretos en el frontend:** Nunca incluir `GEMINI_API_KEY` ni credenciales de GCP en el bundle de Vite (`VITE_*`). Toda llamada a Gemini y escritura sensible a la BD debe ocurrir en el backend.
  * Validar y sanitizar entradas en el servidor y evitar `dangerouslySetInnerHTML`.
  * Mostrar mensajes de error amigables al usuario sin filtrar stack traces ni datos internos.

---

## Estructura de Carpetas Recomendada

```text
el-buzon-de-santa/
├── AGENTS.md
├── .env.example
├── .gitignore
├── Dockerfile
├── package.json
├── tsconfig.json
├── vite.config.ts
├── design/                        # Referencia exportada de Google Stitch
│   ├── el_buz_n_de_santa_design_system.md
│   ├── desktop/code.html
│   └── mobile/code.html
├── server/                        # Backend TypeScript (Express/Fastify)
│   ├── index.ts
│   ├── routes/
│   │   └── letters.ts
│   └── services/
│       ├── gemini.ts
│       └── firestore.ts
└── src/                           # Frontend React + Vite + TS
    ├── components/
    │   ├── ErrorBoundary.tsx
    │   ├── Header.tsx
    │   ├── LetterComposer.tsx
    │   ├── SantaReplyCard.tsx
    │   └── LettersArchive.tsx
    ├── hooks/
    │   └── useSantaLetter.ts
    ├── services/
    │   └── santaApi.ts
    ├── styles/
    │   └── tokens.css
    ├── types/
    │   └── letter.ts
    ├── App.tsx
    └── main.tsx
```

---

## Reglas para el Agente

1. **Avance incremental:** Completa y verifica cada paso antes de pasar al siguiente.
2. **Respeto al diseño:** Basar colores, tipografías, sombras y layout en `el_buz_n_de_santa_design_system.md` y los `code.html` de Google Stitch.
3. **Calidad antes de cerrar:** Ejecutar verificación de tipos (`tsc --noEmit`), build de producción (`npm run build`) y revisar consola sin errores ni warnings.

---

## Plan de Ejecución por Pasos

### Paso 1: Inicialización (Vite + React + TS) y Estructura de la Página — *Enfoque Actual*

* Inicializar el proyecto con Vite (`react-ts`), configurar `strict: true` en TypeScript y Tailwind CSS.
* Migrar los tokens visuales desde `el_buz_n_de_santa_design_system.md` a `src/styles/tokens.css` y la configuración de Tailwind.
* Construir los componentes base respetando el diseño de Stitch (desktop y móvil):
  * `Header.tsx`: Marca ("El Buzón de Santa") y navegación entre "Escribir Carta" e "Historial de Cartas".
  * `LetterComposer.tsx`: Formulario con nombre, edad/ciudad (opcional), selector de tono de Santa y textarea con contador de caracteres.
  * `SantaReplyCard.tsx`: Vista estilo carta oficial del Polo Norte con firma de Santa y acciones ("Escribir otra carta", "Copiar respuesta").
  * `LettersArchive.tsx`: Grid responsive de cartas enviadas con estado vacío amigable.
  * `ErrorBoundary.tsx`: Contenedor de resiliencia de UI.
* **Criterio de aceptación:** La app compila con `npm run build` sin errores de TS, es responsive en móvil/escritorio, cumple a11y básico y simula el flujo de envío.

### Paso 2: Backend e Integración con Gemini

* Crear el servidor en `server/` (TypeScript) con `POST /api/letters`.
* Integrar `@google/genai` leyendo `GEMINI_API_KEY` desde variables de entorno.
* Definir y centralizar el **`SYSTEM_PROMPT`** que le da una personalidad única y coherente a Santa (permitiendo modular el tono si el usuario elige una opción en la UI).
* Conectar `src/services/santaApi.ts` con el endpoint real usando estados explícitos y manejo de errores.
* **Criterio de aceptación:** Al enviar una carta desde la UI, se recibe y renderiza la respuesta real de Gemini sin exponer ninguna API key en el cliente.

### Paso 3: Persistencia de Datos en la Nube (Cloud Firestore)

* Habilitar Firestore en el proyecto GCP `gdp-event-pl3imm`.
* Configurar `server/services/firestore.ts` con la colección `letters`:
  * `id` (autogenerado)
  * `name` (string)
  * `locationOrAge` (string, opcional)
  * `tone` (string)
  * `message` (string)
  * `reply` (string)
  * `createdAt` (timestamp)
* Guardar cada carta y respuesta en `POST /api/letters` y exponer `GET /api/letters` para alimentar `LettersArchive.tsx`.
* **Criterio de aceptación:** Las cartas enviadas persisten en Firestore y aparecen en la vista "Historial de Cartas" tras recargar la página.

### Paso 4: Repositorio en GitHub y Documentación

* Verificar `.gitignore` (excluir `.env`, `node_modules`, `dist/`, credenciales locales).
* Crear `.env.example` documentando las variables necesarias (`GEMINI_API_KEY`, `PORT`, `GCP_PROJECT_ID`).
* Actualizar `README.md` con:
  * Descripción del proyecto y stack (React + Vite + TS).
  * **System Prompt** utilizado.
  * Servicio de base de datos elegido (**Cloud Firestore**).
  * Comandos para desarrollo local y build.
* Subir el proyecto a un **repositorio público en GitHub**.
* **Criterio de aceptación:** Repositorio público limpio, sin secretos expuestos y con toda la documentación requerida.

### Paso 5: Despliegue en Google Cloud Run

* Crear un `Dockerfile` multi-stage:
  1. Compilar frontend (Vite -> `dist/`) y backend (TS -> `server/dist/`).
  2. Ejecutar servidor de producción sirviendo estáticos y rutas `/api/*`.
* Configurar variables de entorno y permisos de IAM en GCP (`gdp-event-pl3imm`).
* Desplegar en **Cloud Run** (`gcloud run deploy`) y validar el flujo completo desde la **URL pública**.
* **Criterio de aceptación:** La app pública funciona en móvil y escritorio, responde con Gemini y guarda/lee cartas desde Firestore.

---

## Checklist Final de Entrega

* \[ \] **URL pública** de la app en Cloud Run funcionando.
* \[ \] **System Prompt** listo para copiar en ambos formularios.
* \[ \] **URL del repositorio público** de GitHub.
* \[ \] **Nombre del servicio de datos:** Cloud Firestore (o el seleccionado).