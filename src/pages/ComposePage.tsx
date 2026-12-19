import type { RefObject } from 'react';
import { LetterComposer } from '../components/LetterComposer';
import { SantaReplyCard } from '../components/SantaReplyCard';
import type {
  CreateLetterPayload,
  Letter,
  RequestStatus,
} from '../types/letter';

interface ComposePageProps {
  composerKey: number;
  sendStatus: RequestStatus;
  sendError: string | null;
  currentLetter: Letter | null;
  nameInputRef: RefObject<HTMLInputElement | null>;
  replyContainerRef: RefObject<HTMLDivElement | null>;
  onSubmitLetter: (payload: CreateLetterPayload) => Promise<void>;
  onClearError: () => void;
  onWriteAnother: () => void;
}

export function ComposePage({
  composerKey,
  sendStatus,
  sendError,
  currentLetter,
  nameInputRef,
  replyContainerRef,
  onSubmitLetter,
  onClearError,
  onWriteAnother,
}: ComposePageProps) {
  return (
    <div className="flex flex-col gap-gutter-lg sm:gap-gutter-xl">
      {/* Dedicated Hero for / */}
      <section className="max-w-2xl pt-gutter-xs">
        <p className="font-mono text-mono-sm text-accent-soft tracking-wider uppercase mb-gutter-xs">
          CORRESPONDENCIA DE INVIERNO
        </p>
        <h1
          id="page-heading"
          tabIndex={-1}
          className="font-headline text-display-lg-mobile sm:text-display-lg text-on-surface text-balance focus:outline-none"
        >
          Escribe tu carta al Polo Norte
        </h1>
        <p className="font-body text-body-md sm:text-body-lg text-on-surface-muted mt-gutter-xs sm:mt-gutter-sm text-pretty">
          Comparte tus deseos e ilusiones de este año y recibe una respuesta
          personalizada, sellada y firmada por Santa desde su taller.
        </p>
      </section>

      {/* Composer + Santa Reply Workspace */}
      <section
        aria-label="Espacio de escritura y respuesta de Santa"
        className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg sm:gap-gutter-xl items-start"
      >
        <div className="lg:col-span-7">
          <LetterComposer
            key={composerKey}
            status={sendStatus}
            apiError={sendError}
            nameInputRef={nameInputRef}
            onSubmit={onSubmitLetter}
            onClearApiError={onClearError}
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
            onWriteAnother={onWriteAnother}
          />
        </div>
      </section>
    </div>
  );
}
