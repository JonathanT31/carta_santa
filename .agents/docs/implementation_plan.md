# Plan de Implementación — Vertex AI, Personalidad Fija de Santa y Despliegue en GCP

## Goal Description

Actualizar **El Buzón de Santa** para:
1. **Consumir Gemini mediante Vertex AI** (usando el mismo SDK `@google/genai` con `vertexai: true`) autenticado vía IAM / Application Default Credentials del proyecto GCP `gdp-event-pl3imm`, aprovechando el cupón de Google Cloud y eliminando la necesidad de una `GEMINI_API_KEY` personal.
2. **Eliminar el selector de tono en la UI y API**, dejando una **única personalidad fija y coherente de Santa** definida exclusivamente por el `SYSTEM_PROMPT`.
3. **Provisionar la infraestructura en GCP y desplegar a producción**: habilitar Vertex AI API, crear la base de datos **Cloud Firestore** en modo Native, desplegar el servicio público en **Google Cloud Run** y subir el código limpio al repositorio público de GitHub (`JonathanT31/carta_santa`).

```mermaid
flowchart LR
  User["Navegador (Móvil / Escritorio)"] -->|"HTTPS"| CR["Cloud Run: el-buzon-de-santa\n(Express + Vite dist/)"]
  CR -->|"IAM / ADC (@google/genai)"| VAI["Vertex AI\ngemini-2.5-flash (us-central1)"]
  CR -->|"IAM / ADC (@google-cloud/firestore)"| FS["Cloud Firestore\nColección: letters (us-central1)"]
```

---

## User Review Required

> [!IMPORTANT]
> **Elige la personalidad fija de Santa (sin selector para el usuario):**
> Indica cuál de estas opciones quieres fijar de forma permanente en el `SYSTEM_PROMPT`:
>
> - **Opción A (Recomendada) — Clásico, cálido y entrañable:** El Santa tradicional junto a la chimenea; evocador de nieve, galletas, cascabeles y valores familiares. Cercano, tierno y mágico tanto para niños como para adultos.
> - **Opción B — Alegre y divertido (con anécdotas del taller):** Chispeante, juguetón y con humor blanco; incluye breves anécdotas simpáticas de Rodolfo, los renos o los elfos del taller.
> - **Opción C — Sabio, sereno y poético:** Reflexivo y reconfortante; responde con calma y deja una pequeña enseñanza luminosa sobre la bondad, la gratitud y el sentido de la Navidad.
> - **Opción D — Híbrido "Encanto del Polo Norte" (cálido + toque simpático):** Base clásica y entrañable con un guiño ligero y divertido de los elfos o los renos en cada carta.

> [!NOTE]
> **Confirmaciones de despliegue:**
> - **Región unificada:** `us-central1` para **Cloud Run**, **Cloud Firestore** y **Vertex AI** (menor latencia y plena disponibilidad de `gemini-2.5-flash`).
> - **Proyecto GCP:** `gdp-event-pl3imm` (ya verificado activo; `firestore.googleapis.com`, `run.googleapis.com`, `cloudbuild.googleapis.com` y `artifactregistry.googleapis.com` ya están habilitadas; falta habilitar `aiplatform.googleapis.com`).
> - **GitHub:** Incluiremos el commit y `git push` a `origin/main` (`https://github.com/JonathanT31/carta_santa`) con la URL pública final documentada en `README.md`.

---

## Open Questions

1. **¿Qué personalidad fija de Santa prefieres?** (Opción A, B, C, D o alguna combinación personalizada).
2. **¿Confirmas subir el código a GitHub (`origin/main`)** además de crear Firestore y desplegar en Cloud Run?

---

## Proposed Changes

### 1. Backend — Migración a Vertex AI y Personalidad Fija

#### [MODIFY] `server/services/gemini.ts`
- Reemplazar `SANTA_SYSTEM_PROMPT` por la versión enfocada únicamente en la **personalidad fija elegida por el usuario** (sin bloque condicional de tonos).
- Cambiar la inicialización de `@google/genai` de API key a **Vertex AI**:

```ts
function getVertexClient(): GoogleGenAI {
  const project = process.env.GCP_PROJECT_ID?.trim() || 'gdp-event-pl3imm';
  const location = process.env.GCP_LOCATION?.trim() || 'us-central1';

  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      vertexai: true,
      project,
      location,
    });
  }
  return cachedClient;
}
```

- Mantener `GEMINI_MODEL` configurable por variable de entorno (por defecto `gemini-2.5-flash`).
- Eliminar el parámetro `tone` del `userPrompt`.

#### [MODIFY] `server/types.ts`
- Eliminar `SantaTone` y `ALLOWED_TONES`.
- Simplificar `CreateLetterInput` (`name`, `locationOrAge?`, `message`) y `LetterRecord` (`id`, `name`, `locationOrAge?`, `message`, `reply`, `createdAt`).

#### [MODIFY] `server/routes/letters.ts`
- Eliminar la lectura y validación del campo `tone` en `validateCreateLetterBody`.
- Actualizar mensajes de error de Gemini para reflejar Vertex AI / permisos IAM en lugar de `GEMINI_API_KEY` (sin exponer detalles internos ni stack traces al cliente).

#### [MODIFY] `server/services/firestore.ts`
- Guardar documentos en la colección `letters` con el esquema limpio: `name`, `locationOrAge` (opcional), `message`, `reply`, `createdAt`.
- Mantener compatibilidad al leer documentos existentes (ignorando campos extra si los hubiera) y conservar `STORAGE_MODE=local` para pruebas locales.

---

### 2. Frontend — Eliminación del Selector de Tono

#### [MODIFY] `src/types/letter.ts`
- Eliminar `SantaTone` y `SANTA_TONES`.
- Eliminar `tone` de `Letter` y `CreateLetterPayload`.

#### [MODIFY] `src/components/LetterComposer.tsx`
- Eliminar el estado `tone` y el `<fieldset>` de los botones de tono.
- Enviar únicamente `{ name, locationOrAge, message }` en `onSubmit`.

#### [MODIFY] `src/components/SantaReplyCard.tsx`
- Reemplazar la línea `TONO: {letter.tone}` bajo la firma de Santa por `SELLO OFICIAL · TALLER DEL POLO NORTE`.

#### [MODIFY] `src/components/LettersArchive.tsx`
- Quitar el badge de tono en el encabezado de cada tarjeta del historial, manteniendo diseño limpio con nombre, fecha, ubicación/edad opcional, carta y desplegable de respuesta de Santa.

#### [MODIFY] `src/styles/tokens.css`
- Eliminar las reglas CSS `.tone-radio` que ya no se utilizan.

---

### 3. Documentación y Configuración de Entorno

#### [MODIFY] `.env.example`
- Sustituir `GEMINI_API_KEY` por `GCP_PROJECT_ID=gdp-event-pl3imm`, `GCP_LOCATION=us-central1` y `GEMINI_MODEL=gemini-2.5-flash`.
- Documentar `gcloud auth application-default login` para desarrollo local con Vertex AI + Firestore.

#### [MODIFY] `README.md`
- Documentar el uso de **Vertex AI** (`@google/genai` con `vertexai: true`) sin API keys.
- Actualizar el bloque de **System Prompt** con la personalidad fija elegida.
- Actualizar el esquema de **Cloud Firestore** (sin campo `tone`).
- Añadir la **URL pública de Cloud Run** una vez desplegado.

---

### 4. Infraestructura GCP, Despliegue en Cloud Run y GitHub

Se ejecutarán los siguientes pasos en el proyecto `gdp-event-pl3imm`:

1. **Habilitar Vertex AI API:**
   ```powershell
   gcloud services enable aiplatform.googleapis.com --project=gdp-event-pl3imm --quiet
   ```
2. **Crear la base de datos de Cloud Firestore (Native, `us-central1`):**
   ```powershell
   gcloud firestore databases create --database="(default)" --location=us-central1 --type=firestore-native --project=gdp-event-pl3imm --quiet
   ```
3. **Asegurar roles IAM explícitos en la cuenta de servicio de Cloud Run (`423287159778-compute@developer.gserviceaccount.com`):**
   ```powershell
   gcloud projects add-iam-policy-binding gdp-event-pl3imm --member="serviceAccount:423287159778-compute@developer.gserviceaccount.com" --role="roles/aiplatform.user" --quiet
   gcloud projects add-iam-policy-binding gdp-event-pl3imm --member="serviceAccount:423287159778-compute@developer.gserviceaccount.com" --role="roles/datastore.user" --quiet
   ```
4. **Desplegar en Cloud Run (build remoto desde `Dockerfile` con Cloud Build):**
   ```powershell
   gcloud run deploy el-buzon-de-santa `
     --source . `
     --region us-central1 `
     --project gdp-event-pl3imm `
     --allow-unauthenticated `
     --set-env-vars "GCP_PROJECT_ID=gdp-event-pl3imm,GCP_LOCATION=us-central1,GEMINI_MODEL=gemini-2.5-flash" `
     --quiet
   ```
5. **Actualizar `README.md` con la URL pública y subir cambios a GitHub (`origin/main`).**

---

## Verification Plan

### Automated Tests & Build Checks
1. **Verificación de tipos y build de producción local:**
   ```powershell
   npm run build
   ```
   Confirmar 0 errores en `tsc --noEmit`, `tsc -p tsconfig.server.json --noEmit`, `vite build` y `tsc -p tsconfig.server.json`.
2. **Verificación de ausencia de referencias a `GEMINI_API_KEY` o selector de tono en `src/`:**
   Escaneo con `Select-String` sobre `src/` y `index.html`.
3. **Prueba end-to-end contra la URL pública de Cloud Run:**
   - `GET <CLOUD_RUN_URL>/api/health` → verificar HTTP `200` y `ok: true`.
   - `POST <CLOUD_RUN_URL>/api/letters` con una carta de prueba → verificar HTTP `201`, respuesta real generada por **Vertex AI** acorde al `SYSTEM_PROMPT` fijo e `id` generado por **Cloud Firestore**.
   - `GET <CLOUD_RUN_URL>/api/letters` → verificar HTTP `200` y que la carta recién enviada persiste en **Cloud Firestore**.

### Manual Verification
1. Abrir la URL pública de Cloud Run desde escritorio y móvil.
2. Confirmar que el formulario ya **no** muestra el selector de tono.
3. Enviar una carta real, comprobar la respuesta sellada de Santa y recargar la página para verificar en **"Historial de cartas"** que persiste en Cloud Firestore.
4. Verificar que el repositorio en GitHub está limpio (sin `.env`, `node_modules`, `dist/` ni `.local-letters.json`).
