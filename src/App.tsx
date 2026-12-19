import { useRef, useState } from 'react';
import { Header } from './components/Header';
import { SnowfallLayer } from './components/SnowfallLayer';
import { useLettersArchive } from './hooks/useLettersArchive';
import { type AppRoute, useRoute } from './hooks/useRoute';
import { useSantaLetter } from './hooks/useSantaLetter';
import { ArchivePage } from './pages/ArchivePage';
import { ComposePage } from './pages/ComposePage';
import type { CreateLetterPayload } from './types/letter';

export function App() {
  const { route, navigate } = useRoute();
  const [composerKey, setComposerKey] = useState(0);
  const [snowPaused, setSnowPaused] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const replyContainerRef = useRef<HTMLDivElement>(null);

  const {
    status: sendStatus,
    currentLetter,
    errorMessage: sendError,
    submitLetter,
    clearError,
    resetReply,
  } = useSantaLetter();

  const {
    letters,
    status: archiveStatus,
    errorMessage: archiveError,
    refreshLetters,
    prependLetter,
  } = useLettersArchive();

  const handleSubmitLetter = async (payload: CreateLetterPayload) => {
    const created = await submitLetter(payload);
    if (created) {
      prependLetter(created);
      if (window.innerWidth < 1024) {
        replyContainerRef.current?.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'auto'
            : 'smooth',
          block: 'start',
        });
      }
    }
  };

  const handleWriteAnother = () => {
    resetReply();
    setComposerKey((prev) => prev + 1);
    window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 0);
  };

  const handleNavigate = (target: AppRoute) => {
    navigate(target);
    if (target === '/historial') {
      void refreshLetters();
    }
  };

  return (
    <div className="min-h-screen winter-backdrop relative overflow-x-hidden flex flex-col">
      <SnowfallLayer paused={snowPaused} />

      <Header
        currentRoute={route}
        onNavigate={handleNavigate}
        lettersCount={letters.length}
        snowPaused={snowPaused}
        onToggleSnow={() => setSnowPaused((prev) => !prev)}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="page-view-shell relative z-10 max-w-5xl w-full mx-auto px-gutter-md sm:px-page-margin pt-gutter-sm pb-section flex-1 focus:outline-none"
      >
        {route === '/' ? (
          <ComposePage
            composerKey={composerKey}
            sendStatus={sendStatus}
            sendError={sendError}
            currentLetter={currentLetter}
            nameInputRef={nameInputRef}
            replyContainerRef={replyContainerRef}
            onSubmitLetter={handleSubmitLetter}
            onClearError={clearError}
            onWriteAnother={handleWriteAnother}
          />
        ) : (
          <ArchivePage
            letters={letters}
            status={archiveStatus}
            errorMessage={archiveError}
            onRefresh={refreshLetters}
            onWriteNewLetter={() => handleNavigate('/')}
          />
        )}
      </main>

      <footer className="relative z-10 max-w-5xl w-full mx-auto px-gutter-md sm:px-page-margin py-gutter-lg border-t border-outline/60 text-center sm:text-left flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-sm">
        <p className="font-mono text-mono-sm text-on-surface-muted">
          EL BUZÓN DE SANTA · TALLER DEL POLO NORTE
        </p>
        <p className="font-body text-body-md text-on-surface-muted">
          Impulsado con Gemini en Vertex AI y Cloud Firestore en Google Cloud.
        </p>
      </footer>
    </div>
  );
}

export default App;
