import { useState } from 'react';
import { useTilt3D } from '../hooks/useTilt3D';
import type { Letter, RequestStatus } from '../types/letter';
import { formatPostalDate } from '../utils/dateFormat';
import {
  CheckIcon,
  CopyIcon,
  EditNoteIcon,
  SparklesIcon,
  StarFilledIcon,
  VerifiedStampIcon,
} from './Icons';

interface SantaReplyCardProps {
  status: RequestStatus;
  letter: Letter | null;
  onWriteAnother: () => void;
}

export function SantaReplyCard({
  status,
  letter,
  onWriteAnother,
}: SantaReplyCardProps) {
  const [copied, setCopied] = useState(false);
  const { tiltRef, tiltHandlers } = useTilt3D<HTMLElement>({ maxTiltDeg: 3.5 });

  const isLoading = status === 'loading';
  const hasLetter = letter !== null;

  const formattedDate = hasLetter
    ? formatPostalDate(letter.createdAt)
    : formatPostalDate(new Date().toISOString());

  const replyParagraphs = hasLetter
    ? letter.reply
        .split(/\n+/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)
    : [];

  const handleCopyReply = async () => {
    if (!letter) return;
    const textToCopy = `${letter.reply}\n\nCon cariño,\nSanta Claus — Oficina Postal del Polo Norte`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(textToCopy);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      }
    } catch {
      setCopied(false);
    }
  };

  return (
    <aside aria-label="Respuesta de Santa" className="w-full perspective-stage">
      <article
        ref={tiltRef}
        {...tiltHandlers}
        className={`tilt-card-3d tilt-card-parchment bg-parchment-elevated text-on-parchment border border-accent rounded-lg parchment-shadow p-gutter-lg sm:p-gutter-xl relative min-h-[360px] flex flex-col justify-between ${
          hasLetter && !isLoading ? 'parchment-unfold-3d' : ''
        }`}
      >
        <div>
          {/* Official North Pole Stamp Header */}
          <div className="flex items-start justify-between gap-gutter-md border-b border-outline-parchment pb-gutter-md mb-gutter-md">
            <div>
              <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm border border-accent bg-parchment font-mono text-mono-sm text-on-parchment">
                <VerifiedStampIcon className="w-4 h-4 text-primary shrink-0" />
                <span>CORREO AÉREO · POLO NORTE</span>
              </span>
              <p className="font-mono text-mono-sm text-on-parchment-muted mt-gutter-sm tabular-nums">
                {formattedDate}
              </p>
            </div>

            {/* 3D Wax Seal Emblem */}
            <div
              key={hasLetter && !isLoading ? `seal-${letter.id}` : 'seal-idle'}
              className={`w-12 h-12 rounded-full bg-primary border-2 border-accent flex items-center justify-center shrink-0 shadow-md ${
                isLoading
                  ? 'wax-seal-float-3d'
                  : hasLetter
                    ? 'wax-seal-stamp'
                    : ''
              }`}
              aria-hidden="true"
            >
              <StarFilledIcon className="w-6 h-6 text-on-primary drop-shadow-sm" />
            </div>
          </div>

          {/* Loading State */}
          {isLoading ? (
            <div className="py-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-md">
              <SparklesIcon className="w-10 h-10 text-primary animate-pulse" />
              <h2 className="font-headline text-headline-md text-on-parchment">
                Santa está leyendo tu carta junto a la chimenea...
              </h2>
              <p className="font-body text-body-md text-on-parchment-muted text-pretty">
                Los elfos están preparando el pergamino y el sello dorado del Polo Norte.
              </p>
              <progress
                aria-label="Generando respuesta de Santa"
                className="santa-progress"
              />
            </div>
          ) : hasLetter ? (
            /* Santa's Real Reply Content */
            <div
              key={letter.id}
              aria-live="polite"
              className="animate-surface-enter flex flex-col gap-gutter-md"
            >
              <div>
                <h2 className="font-headline text-headline-md text-on-parchment">
                  Para {letter.name}
                </h2>
                {letter.locationOrAge && (
                  <p className="font-mono text-mono-sm text-on-parchment-muted mt-0.5">
                    {letter.locationOrAge}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-gutter-sm">
                {replyParagraphs.map((paragraph, index) => (
                  <p
                    key={`${letter.id}-p-${index}`}
                    className="font-body text-body-md text-on-parchment text-pretty leading-relaxed"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              <div className="pt-gutter-sm">
                <p className="font-headline italic text-headline-md text-primary">
                  Santa Claus
                </p>
                <p className="font-mono text-mono-sm text-on-parchment-muted mt-gutter-xs uppercase">
                  SELLO OFICIAL · TALLER DEL POLO NORTE
                </p>
              </div>
            </div>
          ) : (
            /* Initial Invitation State */
            <div className="py-gutter-md flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-on-parchment">
                Esperando tu carta en el taller
              </h2>
              <p className="font-body text-body-md text-on-parchment-muted text-pretty leading-relaxed">
                Cuando envíes tu mensaje desde el formulario, Santa lo leerá junto
                a la chimenea y te responderá aquí mismo con un mensaje único,
                sellado y guardado en el archivo postal.
              </p>
              <div className="pt-gutter-sm border-t border-outline-parchment/70">
                <p className="font-headline italic text-headline-md text-primary">
                  Santa Claus
                </p>
                <p className="font-mono text-mono-sm text-on-parchment-muted mt-gutter-xs">
                  SELLO OFICIAL · TALLER DEL POLO NORTE
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Reply Actions */}
        {hasLetter && !isLoading && (
          <footer className="mt-gutter-lg pt-gutter-md border-t border-outline-parchment flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={onWriteAnother}
              className="inline-flex items-center justify-center gap-gutter-xs min-h-[40px] bg-parchment hover:bg-outline-parchment/60 text-on-parchment px-gutter-md py-gutter-sm rounded-full border border-outline-parchment transition-colors duration-state-change"
            >
              <EditNoteIcon className="w-4 h-4 shrink-0" />
              <span className="font-label text-label-sm">Escribir otra carta</span>
            </button>

            <button
              type="button"
              onClick={() => {
                void handleCopyReply();
              }}
              className="inline-flex items-center justify-center gap-gutter-xs min-h-[40px] bg-parchment hover:bg-outline-parchment/60 text-on-parchment px-gutter-md py-gutter-sm rounded-full border border-outline-parchment transition-colors duration-state-change"
            >
              {copied ? (
                <CheckIcon className="w-4 h-4 text-primary shrink-0" />
              ) : (
                <CopyIcon className="w-4 h-4 shrink-0" />
              )}
              <span className="font-label text-label-sm" aria-live="polite">
                {copied ? '¡Respuesta copiada!' : 'Copiar respuesta'}
              </span>
            </button>
          </footer>
        )}
      </article>
    </aside>
  );
}
