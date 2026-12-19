import { useCallback, useRef, useState } from 'react';
import { SantaApiError, sendLetter } from '../services/santaApi';
import type {
  CreateLetterPayload,
  Letter,
  RequestStatus,
} from '../types/letter';

interface UseSantaLetterResult {
  status: RequestStatus;
  currentLetter: Letter | null;
  errorMessage: string | null;
  submitLetter: (payload: CreateLetterPayload) => Promise<Letter | null>;
  clearError: () => void;
  resetReply: () => void;
}

export function useSantaLetter(): UseSantaLetterResult {
  const [status, setStatus] = useState<RequestStatus>('idle');
  const [currentLetter, setCurrentLetter] = useState<Letter | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const submitLetter = useCallback(
    async (payload: CreateLetterPayload): Promise<Letter | null> => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setStatus('loading');
      setErrorMessage(null);

      try {
        const created = await sendLetter(payload, controller.signal);
        setCurrentLetter(created);
        setStatus('success');
        return created;
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return null;
        }
        const message =
          err instanceof SantaApiError
            ? err.message
            : 'Ocurrió un inconveniente al enviar tu carta. Por favor, intenta de nuevo.';
        setErrorMessage(message);
        setStatus('error');
        return null;
      }
    },
    [],
  );

  const clearError = useCallback(() => {
    setErrorMessage(null);
    setStatus((prev) => (prev === 'error' ? 'idle' : prev));
  }, []);

  const resetReply = useCallback(() => {
    abortControllerRef.current?.abort();
    setStatus('idle');
    setErrorMessage(null);
  }, []);

  return {
    status,
    currentLetter,
    errorMessage,
    submitLetter,
    clearError,
    resetReply,
  };
}
