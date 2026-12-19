import { Router, type Request, type Response } from 'express';
import { listLetters, saveLetter } from '../services/firestore.js';
import { generateSantaReply } from '../services/gemini.js';
import type { CreateLetterInput } from '../types.js';

const MAX_NAME_LENGTH = 80;
const MAX_ORIGIN_LENGTH = 80;
const MAX_MESSAGE_LENGTH = 500;
const MIN_NAME_LENGTH = 2;
const MIN_MESSAGE_LENGTH = 8;

const CONTROL_CHARS_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

function sanitizeSingleLine(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(CONTROL_CHARS_REGEX, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function sanitizeMultiline(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(CONTROL_CHARS_REGEX, '')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, maxLength);
}

function validateCreateLetterBody(
  body: unknown,
): { ok: true; data: CreateLetterInput } | { ok: false; error: string } {
  if (!body || typeof body !== 'object') {
    return {
      ok: false,
      error: 'El formato de la carta no es válido.',
    };
  }

  const record = body as Record<string, unknown>;
  const name = sanitizeSingleLine(record.name, MAX_NAME_LENGTH);
  const locationOrAge = sanitizeSingleLine(
    record.locationOrAge,
    MAX_ORIGIN_LENGTH,
  );
  const message = sanitizeMultiline(record.message, MAX_MESSAGE_LENGTH);

  if (name.length < MIN_NAME_LENGTH) {
    return {
      ok: false,
      error: 'Por favor, escribe tu nombre (al menos 2 caracteres).',
    };
  }

  if (message.length < MIN_MESSAGE_LENGTH) {
    return {
      ok: false,
      error: 'Escribe un mensaje de al menos 8 caracteres para Santa.',
    };
  }

  const data: CreateLetterInput = {
    name,
    message,
  };

  if (locationOrAge) {
    data.locationOrAge = locationOrAge;
  }

  return { ok: true, data };
}

export const lettersRouter = Router();

lettersRouter.get('/', async (_req: Request, res: Response) => {
  try {
    const letters = await listLetters(50);
    res.status(200).json({ ok: true, data: letters });
  } catch (error: unknown) {
    console.error('[GET /api/letters] Error al leer Firestore:', error);
    res.status(503).json({
      ok: false,
      error:
        'No pudimos consultar el archivo postal en este momento. Intenta de nuevo en unos segundos.',
    });
  }
});

lettersRouter.post('/', async (req: Request, res: Response) => {
  const validation = validateCreateLetterBody(req.body);
  if (!validation.ok) {
    res.status(400).json({ ok: false, error: validation.error });
    return;
  }

  let reply: string;
  try {
    reply = await generateSantaReply(validation.data);
  } catch (error: unknown) {
    console.error('[POST /api/letters] Error al llamar a Vertex AI:', error);
    res.status(502).json({
      ok: false,
      error:
        'Santa está muy ocupado con los renos en este instante. Intenta enviar tu carta nuevamente en unos segundos.',
    });
    return;
  }

  try {
    const saved = await saveLetter(validation.data, reply);
    res.status(201).json({ ok: true, data: saved });
  } catch (error: unknown) {
    console.error('[POST /api/letters] Error al guardar en Firestore:', error);
    res.status(503).json({
      ok: false,
      error:
        'Santa leyó tu carta, pero no pudimos archivarla en la nube. Por favor, intenta de nuevo.',
    });
  }
});
