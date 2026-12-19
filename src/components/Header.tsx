import type { MouseEvent } from 'react';
import type { AppRoute } from '../hooks/useRoute';
import {
  EditNoteIcon,
  EnvelopeSealLogo,
  HistoryIcon,
  SnowflakeIcon,
} from './Icons';

interface HeaderProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  lettersCount: number;
  snowPaused: boolean;
  onToggleSnow: () => void;
}

export function Header({
  currentRoute,
  onNavigate,
  lettersCount,
  snowPaused,
  onToggleSnow,
}: HeaderProps) {
  const handleLinkClick = (
    event: MouseEvent<HTMLAnchorElement>,
    target: AppRoute,
  ) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    onNavigate(target);
  };

  const navLinkBase =
    'inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full font-label text-label-sm sm:text-label-lg transition-colors duration-state-change ease-state-change min-h-[44px]';

  return (
    <header className="relative z-20 max-w-5xl w-full mx-auto px-gutter-md sm:px-page-margin pt-gutter-lg sm:pt-gutter-xl pb-gutter-md">
      <a
        href="#main-content"
        className="visually-hidden inline-flex items-center rounded-full bg-primary text-on-primary px-gutter-md py-gutter-sm font-label text-label-sm border border-accent mb-gutter-sm"
      >
        Saltar al contenido principal
      </a>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md pb-gutter-md sm:pb-gutter-lg border-b border-outline/80">
        {/* Brand Emblem Link + Mobile Snow Control */}
        <div className="flex items-center justify-between gap-gutter-sm">
          <a
            href="/"
            onClick={(event) => handleLinkClick(event, '/')}
            className="group inline-flex items-center gap-gutter-sm sm:gap-gutter-md rounded-lg focus-visible:outline-2"
          >
            <span className="brand-seal-3d w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-primary border border-accent flex items-center justify-center shadow-md shrink-0">
              <EnvelopeSealLogo className="w-5 h-5 sm:w-[22px] sm:h-[22px]" />
            </span>
            <span>
              <span className="font-headline text-headline-md text-on-surface group-hover:text-accent-soft transition-colors duration-state-change block">
                El Buzón de Santa
              </span>
              <span className="font-mono text-mono-sm text-accent-soft block tracking-wide">
                OFICINA POSTAL DEL POLO NORTE
              </span>
            </span>
          </a>

          <button
            type="button"
            onClick={onToggleSnow}
            className="md:hidden inline-flex items-center justify-center gap-gutter-xs min-h-[40px] px-gutter-sm rounded-full border border-outline bg-surface-container/90 hover:bg-surface-container-high text-on-surface-muted hover:text-accent-soft font-label text-label-sm transition-colors duration-state-change shrink-0"
            aria-label={snowPaused ? 'Activar nieve' : 'Pausar nieve'}
          >
            <SnowflakeIcon
              className={`w-4 h-4 ${snowPaused ? 'opacity-50' : 'text-accent-soft'}`}
            />
            <span>{snowPaused ? 'Activar nieve' : 'Pausar nieve'}</span>
          </button>
        </div>

        {/* Route Navigation + Desktop Snow Control */}
        <div className="flex items-center gap-gutter-sm w-full md:w-auto">
          <nav aria-label="Principal" className="w-full md:w-auto">
            <ul
              role="list"
              className="grid grid-cols-2 md:inline-flex items-center gap-gutter-xs bg-surface-container/90 backdrop-blur-sm border border-outline p-gutter-xs rounded-full w-full md:w-auto list-none m-0"
            >
              <li>
                <a
                  href="/"
                  aria-current={currentRoute === '/' ? 'page' : undefined}
                  onClick={(event) => handleLinkClick(event, '/')}
                  className={`${navLinkBase} w-full ${
                    currentRoute === '/'
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-on-surface-muted hover:text-on-surface'
                  }`}
                >
                  <EditNoteIcon className="w-4 h-4 shrink-0" />
                  <span>Escribir carta</span>
                </a>
              </li>

              <li>
                <a
                  href="/historial"
                  aria-current={
                    currentRoute === '/historial' ? 'page' : undefined
                  }
                  onClick={(event) => handleLinkClick(event, '/historial')}
                  className={`${navLinkBase} w-full ${
                    currentRoute === '/historial'
                      ? 'bg-primary text-on-primary shadow-sm'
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
                </a>
              </li>
            </ul>
          </nav>

          <button
            type="button"
            onClick={onToggleSnow}
            className="hidden md:inline-flex items-center justify-center gap-gutter-xs min-h-[44px] px-gutter-md rounded-full border border-outline bg-surface-container/90 backdrop-blur-sm hover:bg-surface-container-high text-on-surface-muted hover:text-accent-soft font-label text-label-sm transition-colors duration-state-change shrink-0"
          >
            <SnowflakeIcon
              className={`w-4 h-4 ${snowPaused ? 'opacity-50' : 'text-accent-soft'}`}
            />
            <span>{snowPaused ? 'Activar nieve' : 'Pausar nieve'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
