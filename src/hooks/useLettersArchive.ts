import { useCallback, useEffect, useState } from 'react';
import { fetchLetters, SantaApiError } from '../services/santaApi';
import type { Letter, RequestStatus } from '../types/letter';

interface UseLettersArchiveResult {
  letters: Letter[];
  status: RequestStatus;
  errorMessage: string | null;
  refreshLetters: () => Promise<void>;
  prependLetter: (letter: Letter) => void;
}

export function useLettersArchive(): UseLettersArchiveResult {
  const [letters, setLetters] = useState<Letter[]>([]);
  const [status, setStatus] = useState<RequestStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadLetters = useCallback(async (signal?: AbortSignal) => {
    setStatus('loading');
    setErrorMessage(null);

    try {
      const items = await fetchLetters(signal);
      setLetters(items);
      setStatus('success');
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      const message =
        err instanceof SantaApiError
          ? err.message
          : 'No pudimos cargar el historial de cartas en este momento.';
      setErrorMessage(message);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadLetters(controller.signal);
    return () => {
      controller.abort();
    };
  }, [loadLetters]);

  const refreshLetters = useCallback(async () => {
    await loadLetters();
  }, [loadLetters]);

  const prependLetter = useCallback((letter: Letter) => {
    setLetters((prev) => {
      if (prev.some((item) => item.id === letter.id)) {
        return prev;
      }
      return [letter, ...prev];
    });
    setStatus('success');
  }, []);

  return {
    letters,
    status,
    errorMessage,
    refreshLetters,
    prependLetter,
  };
}
