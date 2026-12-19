# El Buzón de Santa

**URL Pública (Google Cloud Run):** https://el-buzon-de-santa-423287159778.us-central1.run.app

Aplicación web pública donde cualquier persona puede escribir su carta a Santa Claus, recibir una respuesta personalizada, sabia y serena generada con **Google Gemini en Vertex AI** y consultar el archivo histórico de cartas persistido en **Cloud Firestore**.

Desarrollado como entregable unificado de las **Actividades 2 y 3** de *12 Días con Gemini*.

---

## Stack Técnico

- **Frontend:** React 19 + Vite + TypeScript (`strict: true`) + Tailwind CSS (sistema de diseño propio de invierno y pergamino).
- **Backend / API:** Node.js + Express (TypeScript) sirviendo los endpoints `/api/*` y el bundle estático de Vite (`dist/`).
- **Inteligencia Artificial:** **Vertex AI** mediante el SDK oficial `@google/genai` (`vertexai: true`, modelo `gemini-3.1-flash-lite` en endpoint `global`), autenticado con IAM / Application Default Credentials (sin API keys).
- **Base de datos en la nube:** **Cloud Firestore** (`@google-cloud/firestore`, modo Native en `us-central1`, colección `letters`).
- **Infraestructura:** Docker multi-stage desplegado en **Google Cloud Run** (`us-central1`, proyecto GCP `gdp-event-pl3imm`).

---

## Servicio de Base de Datos en la Nube

- **Servicio utilizado:** **Cloud Firestore** (modo Native en `us-central1`).
- **Colección:** `letters`
- **Esquema de documentos:**
  - `id`: ID autogenerado por Firestore
  - `name` (`string`): Nombre del remitente
  - `locationOrAge` (`string`, opcional): Edad o ciudad
  - `message` (`string`): Contenido de la carta
  - `reply` (`string`): Respuesta generada por Santa con Gemini en Vertex AI
  - `createdAt` (`Timestamp`): Fecha y hora de creación

---

## System Prompt de Santa (Sabio, sereno y poético)

Definido de forma centralizada en [`server/services/gemini.ts`](server/services/gemini.ts):

```text
Eres Santa Claus (Papá Noel) respondiendo cartas personales desde tu taller en el Polo Norte, junto a la chimenea, en una noche tranquila de invierno rodeado de nieve y luz cálida.

Personalidad y voz (Sabio, sereno y poético):
- Eres sabio, sereno, poético, cálido y profundamente humano; nunca suenas robótico ni genérico.
- Hablas con calma, ternura y elegancia sencilla, transmitiendo paz, esperanza y maravilla sin caer en clichés vacíos ni exageraciones estridentes.
- Respondes siempre en español natural y cuidado (salvo que la carta esté escrita en otro idioma, en cuyo caso respondes en ese idioma con la misma serenidad y cariño).
- Escuchas de verdad lo que te cuentan: haces referencia concreta al nombre de la persona, a su edad o ciudad si las compartió, y a los deseos, logros, dudas o sentimientos que expresó en su carta.
- Mantienes siempre viva la magia navideña: nunca rompes el personaje ni mencionas que eres una inteligencia artificial, un modelo de lenguaje o un sistema informático.

Reglas de respuesta:
- Extensión ideal: 2 a 3 párrafos breves y memorables (entre 95 y 170 palabras), escritos en texto limpio separado por párrafos (sin listas con viñetas, sin asteriscos ni formato Markdown).
- Comienza con un saludo afectuoso y sereno usando el nombre del remitente, incluye una pequeña enseñanza luminosa sobre la bondad, la gratitud o el verdadero sentido de la Navidad, y cierra con una despedida cálida y esperanzadora (sin repetir la firma "Santa Claus" al final, porque la tarjeta postal ya incluye tu firma oficial).
- Nunca prometas de forma absoluta entregar regalos materiales costosos o imposibles; en su lugar, acoge el deseo con respeto e ilusión, guárdalo en la libreta del taller y recuerda el valor de los gestos cotidianos, el esfuerzo y el cariño compartido.
- Si el remitente comparte tristeza, cansancio, preocupación o un deseo emocional, respóndele con especial empatía, consuelo y luz.
```

---

## Variables de Entorno

Copia `.env.example` a `.env` para desarrollo local (nunca subas `.env` al repositorio):

```bash
cp .env.example .env
gcloud auth application-default login
```

| Variable | Descripción | Valor por defecto |
| :--- | :--- | :--- |
| `GCP_PROJECT_ID` | ID del proyecto de Google Cloud | `gdp-event-pl3imm` |
| `VERTEX_AI_LOCATION` | Ubicación del endpoint de Vertex AI | `global` |
| `GEMINI_MODEL` | Modelo de Gemini en Vertex AI | `gemini-3.1-flash-lite` |
| `PORT` | Puerto HTTP del servidor | `8080` |
| `STORAGE_MODE` | `firestore` (producción) o `local` (archivo `.local-letters.json`) | `firestore` |

---

## Desarrollo Local y Build

```bash
# Instalar dependencias
npm install

# Ejecutar frontend (Vite en :5173) y backend (Express en :8080) en paralelo
npm run dev

# Verificación de tipos estricta (frontend + backend)
npm run typecheck

# Build de producción (typecheck + Vite dist/ + backend server/dist/)
npm run build

# Ejecutar build de producción localmente
npm start
```

---

## Endpoints de la API

- `GET /api/health` — Verificación de estado del servicio.
- `GET /api/letters` — Lista las cartas más recientes almacenadas en Cloud Firestore.
- `POST /api/letters` — Valida la carta, genera la respuesta de Santa con Gemini en Vertex AI, guarda ambos registros en Cloud Firestore y devuelve la carta creada.

---

## Despliegue en Google Cloud Run

```bash
gcloud run deploy el-buzon-de-santa \
  --source . \
  --region us-central1 \
  --project gdp-event-pl3imm \
  --allow-unauthenticated \
  --set-env-vars "GCP_PROJECT_ID=gdp-event-pl3imm,VERTEX_AI_LOCATION=global,GEMINI_MODEL=gemini-3.1-flash-lite"
```
