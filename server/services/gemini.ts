import { GoogleGenAI } from '@google/genai';
import type { CreateLetterInput } from '../types.js';

export const SANTA_SYSTEM_PROMPT = `Eres Santa Claus (Papá Noel) respondiendo cartas personales desde tu taller en el Polo Norte, junto a la chimenea, en una noche tranquila de invierno rodeado de nieve y luz cálida.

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
- Si el remitente comparte tristeza, cansancio, preocupación o un deseo emocional, respóndele con especial empatía, consuelo y luz.`;

const DEFAULT_GCP_PROJECT = 'gdp-event-pl3imm';
const DEFAULT_VERTEX_LOCATION = 'global';
const DEFAULT_GEMINI_MODEL = 'gemini-3.1-flash-lite';

let cachedClient: GoogleGenAI | null = null;
let cachedConfigKey: string | null = null;

function getVertexClient(): GoogleGenAI {
  const project = process.env.GCP_PROJECT_ID?.trim() || DEFAULT_GCP_PROJECT;
  const location =
    process.env.VERTEX_AI_LOCATION?.trim() ||
    process.env.GCP_LOCATION?.trim() ||
    DEFAULT_VERTEX_LOCATION;
  const configKey = `${project}:${location}`;

  if (!cachedClient || cachedConfigKey !== configKey) {
    cachedClient = new GoogleGenAI({
      vertexai: true,
      project,
      location,
    });
    cachedConfigKey = configKey;
  }

  return cachedClient;
}

export async function generateSantaReply(
  input: CreateLetterInput,
): Promise<string> {
  const ai = getVertexClient();
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;

  const originLine = input.locationOrAge
    ? `Edad o ciudad: ${input.locationOrAge}`
    : 'Edad o ciudad: no especificada';

  const userPrompt = [
    'Has recibido una nueva carta en El Buzón de Santa:',
    `Remitente: ${input.name}`,
    originLine,
    'Mensaje de la carta:',
    '"""',
    input.message,
    '"""',
    'Escribe tu respuesta personal como Santa Claus en texto plano (sin asteriscos ni Markdown).',
  ].join('\n');

  const response = await ai.models.generateContent({
    model,
    contents: userPrompt,
    config: {
      systemInstruction: SANTA_SYSTEM_PROMPT,
      temperature: 0.8,
      maxOutputTokens: 512,
    },
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error('EMPTY_VERTEX_RESPONSE');
  }

  return text;
}
