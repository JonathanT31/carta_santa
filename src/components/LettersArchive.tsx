import { useState } from 'react';
import type { Letter, RequestStatus } from '../types/letter';
import { formatPostalDate } from '../utils/dateFormat';
import {
  AlertIcon,
  ChevronDownIcon,
  EditNoteIcon,
  MailboxIcon,
  RefreshIcon,
} from './Icons';

interface LettersArchiveProps {
  letters: Letter[];
  status: RequestStatus;
  errorMessage: string | null;
  onRefresh: () => Promise<void>;
  onWriteFirstLetter: () => void;
}

export function LettersArchive({
  letters,
  status,
  errorMessage,
  onRefresh,
  onWriteFirstLetter,
}: LettersArchiveProps) {
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-lg text-on-surface">
            Cartas recientes
          </h2>
          <p className="font-body text-body-md text-on-surface-muted mt-gutter-xs">
            Archivo en la nube de cartas enviadas al Polo Norte y las respuestas selladas de Santa.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            void onRefresh();
          }}
          disabled={status === 'loading'}
          className="inline-flex items-center justify-center gap-gutter-xs min-h-[40px] px-gutter-md py-gutter-sm rounded-full border border-outline bg-surface-container hover:bg-surface-container-high disabled:opacity-60 text-on-surface-muted hover:text-on-surface font-label text-label-sm transition-colors duration-state-change self-start"
        >
          <RefreshIcon
            className={`w-4 h-4 ${status === 'loading' ? 'animate-spin' : ''}`}
          />
          <span>Actualizar historial</span>
        </button>
      </div>

      {/* Loading Skeleton (reserves height to avoid CLS) */}
      {status === 'loading' && letters.length === 0 && (
        <div
          aria-label="Cargando historial de cartas"
          className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg"
        >
          {[0, 1].map((skeletonIndex) => (
            <div
              key={skeletonIndex}
              className="bg-surface-container border border-outline rounded-lg p-gutter-lg min-h-[210px] flex flex-col justify-between gap-gutter-md animate-pulse"
            >
              <div className="flex justify-between gap-gutter-sm">
                <div className="space-y-2 w-2/3">
                  <div className="h-6 bg-surface-container-high rounded w-1/2" />
                  <div className="h-4 bg-surface-container-high rounded w-2/3" />
                </div>
                <div className="h-6 w-24 bg-surface-container-high rounded-full" />
              </div>
              <div className="space-y-2">
                <div className="h-4 bg-surface-container-high rounded w-full" />
                <div className="h-4 bg-surface-container-high rounded w-5/6" />
              </div>
              <div className="h-5 bg-surface-container-high rounded w-40 self-end" />
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {status === 'error' && errorMessage && (
        <div
          role="alert"
          className="bg-surface-container border border-error rounded-lg p-gutter-xl flex flex-col items-center text-center gap-gutter-md max-w-lg mx-auto my-gutter-md"
        >
          <AlertIcon className="w-8 h-8 text-accent-soft" />
          <h3 className="font-headline text-headline-md text-on-surface">
            No pudimos abrir el archivo postal
          </h3>
          <p className="font-body text-body-md text-on-surface-muted text-pretty">
            {errorMessage}
          </p>
          <button
            type="button"
            onClick={() => {
              void onRefresh();
            }}
            className="inline-flex items-center gap-gutter-xs bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm rounded-full border border-accent font-label text-label-lg transition-colors duration-state-change"
          >
            <RefreshIcon className="w-4 h-4" />
            <span>Reintentar</span>
          </button>
        </div>
      )}

      {/* Empty State */}
      {status === 'success' && letters.length === 0 && (
        <div className="bg-surface-container border border-outline rounded-lg p-gutter-xl sm:p-section flex flex-col items-center text-center gap-gutter-md max-w-lg mx-auto my-gutter-md">
          <div className="w-16 h-16 rounded-full bg-surface-container-high border border-accent flex items-center justify-center">
            <MailboxIcon className="w-8 h-8 text-accent-soft" />
          </div>
          <h3 className="font-headline text-headline-md text-on-surface">
            Aún no hay cartas guardadas
          </h3>
          <p className="font-body text-body-md text-on-surface-muted text-pretty">
            Cuando envíes tu primera carta al Polo Norte, quedará guardada aquí
            junto con la respuesta sellada de Santa.
          </p>
          <button
            type="button"
            onClick={onWriteFirstLetter}
            className="inline-flex items-center gap-gutter-sm min-h-[44px] bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm rounded-full border border-accent font-label text-label-lg transition-colors duration-state-change"
          >
            <EditNoteIcon className="w-4 h-4" />
            <span>Escribir mi primera carta</span>
          </button>
        </div>
      )}

      {/* Letters Grid */}
      {letters.length > 0 && (
        <ul
          role="list"
          className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch list-none p-0 m-0"
        >
          {letters.map((letter) => {
            const isExpanded = expandedIds.has(letter.id);
            const replyBoxId = `archive-reply-${letter.id}`;
            const formattedDate = formatPostalDate(letter.createdAt);

            return (
              <li key={letter.id} className="flex">
                <article className="w-full bg-surface-container text-on-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md">
                  <header className="flex items-start justify-between gap-gutter-sm">
                    <div className="min-w-0">
                      <h3 className="font-headline text-headline-md text-on-surface break-words">
                        {letter.name}
                      </h3>
                      <p className="font-mono text-mono-sm text-accent-soft mt-gutter-xs tabular-nums">
                        {formattedDate}
                        {letter.locationOrAge ? ` · ${letter.locationOrAge}` : ''}
                      </p>
                    </div>
                  </header>

                  <div className="flex flex-col gap-gutter-sm flex-1">
                    <p className="font-body text-body-md text-on-surface-muted text-pretty whitespace-pre-line">
                      {letter.message}
                    </p>

                    {isExpanded && (
                      <div
                        id={replyBoxId}
                        className="animate-surface-enter mt-gutter-xs p-gutter-md rounded-md bg-parchment text-on-parchment border border-outline-parchment"
                      >
                        <p className="font-label text-label-sm text-primary mb-gutter-xs">
                          Respuesta de Santa:
                        </p>
                        <p className="font-body text-body-md text-on-parchment text-pretty whitespace-pre-line leading-relaxed">
                          {letter.reply}
                        </p>
                      </div>
                    )}
                  </div>

                  <footer className="pt-gutter-sm border-t border-outline flex items-center justify-end">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      aria-controls={replyBoxId}
                      onClick={() => toggleExpanded(letter.id)}
                      className="inline-flex items-center gap-gutter-xs min-h-[40px] px-gutter-sm text-accent-soft hover:text-on-surface font-label text-label-lg transition-colors duration-state-change rounded-md"
                    >
                      <span>
                        {isExpanded
                          ? 'Ocultar respuesta'
                          : 'Ver respuesta de Santa'}
                        <span className="visually-hidden">
                          {' '}
                          para {letter.name}
                        </span>
                      </span>
                      <ChevronDownIcon
                        className={`w-4 h-4 transition-transform duration-state-change ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </footer>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
