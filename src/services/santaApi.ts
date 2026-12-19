import type {
  ApiResponse,
  CreateLetterPayload,
  Letter,
} from '../types/letter';

export class SantaApiError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 500) {
    super(message);
    this.name = 'SantaApiError';
    this.statusCode = statusCode;
  }
}

const DEFAULT_ERROR_MESSAGE =
  'No pudimos comunicarnos con el taller del Polo Norte. Intenta de nuevo en unos segundos.';

async function parseJsonResponse<T>(response: Response): Promise<T> {
  let body: ApiResponse<T> | null = null;
  try {
    body = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new SantaApiError(DEFAULT_ERROR_MESSAGE, response.status);
  }

  if (!response.ok || !body || !body.ok) {
    const message =
      body && !body.ok && body.error ? body.error : DEFAULT_ERROR_MESSAGE;
    throw new SantaApiError(message, response.status);
  }

  return body.data;
}

export async function sendLetter(
  payload: CreateLetterPayload,
  signal?: AbortSignal,
): Promise<Letter> {
  const response = await fetch('/api/letters', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
    signal,
  });

  return parseJsonResponse<Letter>(response);
}

export async function fetchLetters(signal?: AbortSignal): Promise<Letter[]> {
  const response = await fetch('/api/letters', {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    signal,
  });

  return parseJsonResponse<Letter[]>(response);
}
