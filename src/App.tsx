import { useRef, useState } from 'react';
import { Header } from './components/Header';
import { LetterComposer } from './components/LetterComposer';
import { LettersArchive } from './components/LettersArchive';
import { SantaReplyCard } from './components/SantaReplyCard';
import { useLettersArchive } from './hooks/useLettersArchive';
import { useSantaLetter } from './hooks/useSantaLetter';
import type { ActiveView, CreateLetterPayload } from './types/letter';

const SNOWFLAKES = [
  { left: '8%', size: 'w-1 h-1', duration: '16s', delay: '0s' },
  { left: '22%', size: 'w-1.5 h-1.5', duration: '21s', delay: '-5s' },
  { left: '38%', size: 'w-1 h-1', duration: '18s', delay: '-9s' },
  { left: '54%', size: 'w-1.5 h-1.5', duration: '24s', delay: '-3s' },
  { left: '71%', size: 'w-1 h-1', duration: '19s', delay: '-12s' },
  { left: '88%', size: 'w-1.5 h-1.5', duration: '22s', delay: '-7s' },
] as const;

export function App() {
  const [activeView, setActiveView] = useState<ActiveView>('compose');
  const [composerKey, setComposerKey] = useState(0);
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

  const handleSelectView = (view: ActiveView) => {
    setActiveView(view);
    if (view === 'history' && archiveStatus === 'error') {
      void refreshLetters();
    }
  };

  return (
    <div className="min-h-screen winter-backdrop relative overflow-x-hidden flex flex-col">
      {/* Subtle decorative snowfall */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        {SNOWFLAKES.map((flake) => (
          <span
            key={flake.left}
            className={`snowflake ${flake.size}`}
            style={{
              left: flake.left,
              animationDuration: flake.duration,
              animationDelay: flake.delay,
            }}
          />
        ))}
      </div>

      <Header
        activeView={activeView}
        onSelectView={handleSelectView}
        lettersCount={letters.length}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-10 max-w-5xl w-full mx-auto px-gutter-md sm:px-page-margin pb-section flex-1 focus:outline-none"
      >
        {/* PANEL 1: LETTER COMPOSER + SANTA RESPONSE */}
        <section
          id="panel-compose"
          role="tabpanel"
          aria-labelledby="tab-compose"
          hidden={activeView !== 'compose'}
          className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg sm:gap-gutter-xl items-start"
        >
          <div className="lg:col-span-7">
            <LetterComposer
              key={composerKey}
              status={sendStatus}
              apiError={sendError}
              nameInputRef={nameInputRef}
              onSubmit={handleSubmitLetter}
              onClearApiError={clearError}
            />
          </div>

          <div
            ref={replyContainerRef}
            className={`lg:col-span-5 ${
              sendStatus === 'loading' || currentLetter !== null
                ? 'block'
                : 'hidden lg:block'
            }`}
          >
            <SantaReplyCard
              status={sendStatus}
              letter={currentLetter}
              onWriteAnother={handleWriteAnother}
            />
          </div>
        </section>

        {/* PANEL 2: LETTERS ARCHIVE */}
        <section
          id="panel-history"
          role="tabpanel"
          aria-labelledby="tab-history"
          hidden={activeView !== 'history'}
        >
          <LettersArchive
            letters={letters}
            status={archiveStatus}
            errorMessage={archiveError}
            onRefresh={refreshLetters}
            onWriteFirstLetter={() => setActiveView('compose')}
          />
        </section>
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
