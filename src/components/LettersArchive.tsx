import { useState } from 'react';
import { useTilt3D } from '../hooks/useTilt3D';
import type { Letter, RequestStatus } from '../types/letter';
import { formatPostalDate } from '../utils/dateFormat';
import {
  AlertIcon,
  EditNoteIcon,
  MailboxIcon,
  RefreshIcon,
  SendMailIcon,
} from './Icons';
import { LetterReplyModal } from './LetterReplyModal';

interface LettersArchiveProps {
  letters: Letter[];
  status: RequestStatus;
  errorMessage: string | null;
  onRefresh: () => Promise<void>;
  onWriteFirstLetter: () => void;
}

interface ArchiveLetterCardProps {
  letter: Letter;
  onOpenReply: (letter: Letter) => void;
}

function ArchiveLetterCard({ letter, onOpenReply }: ArchiveLetterCardProps) {
  const { tiltRef, tiltHandlers } = useTilt3D<HTMLElement>({ maxTiltDeg: 3.5 });
  const formattedDate = formatPostalDate(letter.createdAt);

  return (
    <li className="flex perspective-stage">
      <article
        ref={tiltRef}
        {...tiltHandlers}
        className="tilt-card-3d tilt-card-pine w-full bg-surface-container/95 backdrop-blur-sm text-on-surface-container border border-outline hover:border-accent/70 rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md transition-colors duration-state-change"
      >
        <header className="flex items-start justify-between gap-gutter-sm">
          <div className="min-w-0">
            <h2 className="font-headline text-headline-md text-on-surface break-words">
              {letter.name}
            </h2>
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
        </div>

        <footer className="pt-gutter-sm border-t border-outline flex items-center justify-end">
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => onOpenReply(letter)}
            className="inline-flex items-center gap-gutter-xs min-h-[40px] px-gutter-sm text-accent-soft hover:text-on-surface font-label text-label-lg transition-colors duration-state-change rounded-md"
          >
            <SendMailIcon className="w-4 h-4 shrink-0" />
            <span>
              Ver respuesta de Santa
              <span className="visually-hidden"> para {letter.name}</span>
            </span>
          </button>
        </footer>
      </article>
    </li>
  );
}

export function LettersArchive({
  letters,
  status,
  errorMessage,
  onRefresh,
  onWriteFirstLetter,
}: LettersArchiveProps) {
  const [selectedLetter, setSelectedLetter] = useState<Letter | null>(null);

  return (
    <div className="flex flex-col gap-gutter-lg">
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
              <div className="space-y-2 w-2/3">
                <div className="h-6 bg-surface-container-high rounded w-1/2" />
                <div className="h-4 bg-surface-container-high rounded w-2/3" />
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
          <h2 className="font-headline text-headline-md text-on-surface">
            No pudimos abrir el archivo postal
          </h2>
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
          <h2 className="font-headline text-headline-md text-on-surface">
            Aún no hay cartas guardadas
          </h2>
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
          {letters.map((letter) => (
            <ArchiveLetterCard
              key={letter.id}
              letter={letter}
              onOpenReply={setSelectedLetter}
            />
          ))}
        </ul>
      )}

      {/* Native Accessible Modal Dialog for Santa's Reply */}
      <LetterReplyModal
        letter={selectedLetter}
        onClose={() => setSelectedLetter(null)}
      />
    </div>
  );
}
