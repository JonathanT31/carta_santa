import { type KeyboardEvent, useRef } from 'react';
import type { ActiveView } from '../types/letter';
import { EditNoteIcon, EnvelopeSealLogo, HistoryIcon } from './Icons';

interface HeaderProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  lettersCount: number;
}

export function Header({
  activeView,
  onSelectView,
  lettersCount,
}: HeaderProps) {
  const composeTabRef = useRef<HTMLButtonElement>(null);
  const historyTabRef = useRef<HTMLButtonElement>(null);

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (
      event.key === 'ArrowRight' ||
      event.key === 'ArrowLeft' ||
      event.key === 'Home' ||
      event.key === 'End'
    ) {
      event.preventDefault();
      let nextView: ActiveView;
      if (event.key === 'Home') {
        nextView = 'compose';
      } else if (event.key === 'End') {
        nextView = 'history';
      } else {
        nextView = activeView === 'compose' ? 'history' : 'compose';
      }
      onSelectView(nextView);
      const nextRef =
        nextView === 'compose' ? composeTabRef.current : historyTabRef.current;
      nextRef?.focus();
    }
  };

  const tabBaseClasses =
    'inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full font-label text-label-sm sm:text-label-lg transition-colors duration-state-change ease-state-change min-h-[44px]';

  return (
    <header className="relative z-10 max-w-5xl w-full mx-auto px-gutter-md sm:px-page-margin pt-gutter-lg sm:pt-gutter-xl pb-gutter-md sm:pb-gutter-lg">
      <a
        href="#main-content"
        className="visually-hidden inline-flex items-center rounded-full bg-primary text-on-primary px-gutter-md py-gutter-sm font-label text-label-sm border border-accent mb-gutter-sm"
      >
        Saltar al contenido principal
      </a>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md pb-gutter-md sm:pb-gutter-lg border-b border-outline">
        {/* Brand Emblem */}
        <div className="flex items-center gap-gutter-sm sm:gap-gutter-md">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-primary border border-accent flex items-center justify-center shadow-md shrink-0">
            <EnvelopeSealLogo className="w-5 h-5 sm:w-[22px] sm:h-[22px]" />
          </div>
          <div>
            <span className="font-headline text-headline-md text-on-surface block">
              El Buzón de Santa
            </span>
            <span className="font-mono text-mono-sm text-accent-soft block tracking-wide">
              OFICINA POSTAL DEL POLO NORTE
            </span>
          </div>
        </div>

        {/* Primary View Navigation */}
        <nav aria-label="Principal" className="w-full md:w-auto">
          <div
            role="tablist"
            aria-label="Vistas de El Buzón de Santa"
            className="grid grid-cols-2 md:inline-flex items-center gap-gutter-xs bg-surface-container border border-outline p-gutter-xs rounded-full w-full md:w-auto"
          >
            <button
              ref={composeTabRef}
              role="tab"
              id="tab-compose"
              type="button"
              aria-selected={activeView === 'compose'}
              aria-controls="panel-compose"
              tabIndex={activeView === 'compose' ? 0 : -1}
              onClick={() => onSelectView('compose')}
              onKeyDown={handleTabKeyDown}
              className={`${tabBaseClasses} ${
                activeView === 'compose'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-muted hover:text-on-surface'
              }`}
            >
              <EditNoteIcon className="w-4 h-4 shrink-0" />
              <span>Escribir carta</span>
            </button>

            <button
              ref={historyTabRef}
              role="tab"
              id="tab-history"
              type="button"
              aria-selected={activeView === 'history'}
              aria-controls="panel-history"
              tabIndex={activeView === 'history' ? 0 : -1}
              onClick={() => onSelectView('history')}
              onKeyDown={handleTabKeyDown}
              className={`${tabBaseClasses} ${
                activeView === 'history'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-muted hover:text-on-surface'
              }`}
            >
              <HistoryIcon className="w-4 h-4 shrink-0" />
              <span className="sm:hidden">Historial</span>
              <span className="hidden sm:inline">Historial de cartas</span>
              <span
                aria-label={`${lettersCount} cartas guardadas`}
                className="ml-gutter-xs px-gutter-sm py-0.5 rounded-full bg-surface-container-high text-accent-soft font-mono text-mono-sm tabular-nums"
              >
                {lettersCount}
              </span>
            </button>
          </div>
        </nav>
      </div>

      {/* Compact Hero */}
      <div className="pt-gutter-md sm:pt-gutter-lg max-w-2xl">
        <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-on-surface text-balance">
          Escribe tu carta al Polo Norte
        </h1>
        <p className="font-body text-body-md sm:text-body-lg text-on-surface-muted mt-gutter-xs sm:mt-gutter-sm text-pretty">
          Comparte tus deseos e ilusiones de este año y recibe una respuesta
          personalizada, sellada y firmada por Santa desde su taller.
        </p>
      </div>
    </header>
  );
}
