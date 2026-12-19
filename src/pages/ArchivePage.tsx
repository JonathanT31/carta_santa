import { EditNoteIcon, RefreshIcon } from '../components/Icons';
import { LettersArchive } from '../components/LettersArchive';
import type { Letter, RequestStatus } from '../types/letter';

interface ArchivePageProps {
  letters: Letter[];
  status: RequestStatus;
  errorMessage: string | null;
  onRefresh: () => Promise<void>;
  onWriteNewLetter: () => void;
}

export function ArchivePage({
  letters,
  status,
  errorMessage,
  onRefresh,
  onWriteNewLetter,
}: ArchivePageProps) {
  return (
    <div className="flex flex-col gap-gutter-lg sm:gap-gutter-xl">
      {/* Dedicated Hero for /historial */}
      <section className="flex flex-col md:flex-row md:items-end md:justify-between gap-gutter-md pt-gutter-xs">
        <div className="max-w-2xl">
          <p className="font-mono text-mono-sm text-accent-soft tracking-wider uppercase mb-gutter-xs">
            ARCHIVO EN LA NUBE · DE LA MÁS RECIENTE A LA MÁS ANTIGUA
          </p>
          <h1
            id="page-heading"
            tabIndex={-1}
            className="font-headline text-display-lg-mobile sm:text-display-lg text-on-surface text-balance focus:outline-none"
          >
            Archivo Postal del Polo Norte
          </h1>
          <p className="font-body text-body-md sm:text-body-lg text-on-surface-muted mt-gutter-xs sm:mt-gutter-sm text-pretty">
            Explora las cartas enviadas al taller y abre cada pergamino para
            leer la respuesta sellada de Santa.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => {
              void onRefresh();
            }}
            disabled={status === 'loading'}
            className="inline-flex items-center justify-center gap-gutter-xs min-h-[44px] px-gutter-md py-gutter-sm rounded-full border border-outline bg-surface-container/90 backdrop-blur-sm hover:bg-surface-container-high disabled:opacity-60 text-on-surface-muted hover:text-on-surface font-label text-label-sm transition-colors duration-state-change"
          >
            <RefreshIcon
              className={`w-4 h-4 ${status === 'loading' ? 'animate-spin' : ''}`}
            />
            <span>Actualizar</span>
          </button>

          <button
            type="button"
            onClick={onWriteNewLetter}
            className="inline-flex items-center justify-center gap-gutter-xs min-h-[44px] px-gutter-md py-gutter-sm rounded-full bg-primary hover:bg-primary-hover text-on-primary border border-accent shadow-sm font-label text-label-sm transition-colors duration-state-change"
          >
            <EditNoteIcon className="w-4 h-4" />
            <span>Escribir carta</span>
          </button>
        </div>
      </section>

      <section aria-label="Cartas guardadas">
        <LettersArchive
          letters={letters}
          status={status}
          errorMessage={errorMessage}
          onRefresh={onRefresh}
          onWriteFirstLetter={onWriteNewLetter}
        />
      </section>
    </div>
  );
}
