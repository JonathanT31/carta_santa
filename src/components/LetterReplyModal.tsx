import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { Letter } from '../types/letter';
import { formatPostalDate } from '../utils/dateFormat';
import {
  CheckIcon,
  CloseIcon,
  CopyIcon,
  StarFilledIcon,
  VerifiedStampIcon,
} from './Icons';

interface LetterReplyModalProps {
  letter: Letter | null;
  onClose: () => void;
}

let cachedDisplayTransitionSupport: boolean | undefined;

function canTransitionDisplay(): boolean {
  if (cachedDisplayTransitionSupport !== undefined) {
    return cachedDisplayTransitionSupport;
  }
  if (
    typeof window === 'undefined' ||
    !window.CSS?.supports?.('transition-behavior', 'allow-discrete') ||
    !document.body
  ) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText =
    'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  window.getComputedStyle(probe).display;
  probe.style.display = 'none';
  cachedDisplayTransitionSupport =
    window.getComputedStyle(probe).display === 'block';
  probe.remove();
  return cachedDisplayTransitionSupport;
}

function supportsTopLayerExit(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.CSS?.supports?.('overlay', 'auto')) &&
    canTransitionDisplay()
  );
}

export function LetterReplyModal({ letter, onClose }: LetterReplyModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [copied, setCopied] = useState(false);

  const requestAnimatedClose = useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) return;

    if (!supportsTopLayerExit()) {
      dialog.setAttribute('data-closing', '');
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((anim) => anim.finished)),
          new Promise<void>((resolve) => {
            window.setTimeout(resolve, 400);
          }),
        ]);
      }
      if (!dialog.hasAttribute('data-closing')) return;
      dialog.removeAttribute('data-closing');
    }

    dialog.close();
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (letter) {
      setCopied(false);
      dialog.removeAttribute('data-closing');
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [letter]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.removeAttribute('data-closing');
      onClose();
    };

    const handleCancel = (event: Event) => {
      if (!supportsTopLayerExit()) {
        event.preventDefault();
        void requestAnimatedClose();
      }
    };

    // Fallback light-dismiss for browsers without native closedby="any" (e.g. Safari)
    const needsLightDismissFallback = !(
      'closedBy' in HTMLDialogElement.prototype
    );

    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const clickedInside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;

      if (!clickedInside) {
        void requestAnimatedClose();
      }
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('cancel', handleCancel);
    if (needsLightDismissFallback) {
      dialog.addEventListener('click', handleBackdropClick);
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('cancel', handleCancel);
      if (needsLightDismissFallback) {
        dialog.removeEventListener('click', handleBackdropClick);
      }
    };
  }, [onClose, requestAnimatedClose]);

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

  const replyParagraphs = letter
    ? letter.reply
        .split(/\n+/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)
    : [];

  const formattedDate = letter ? formatPostalDate(letter.createdAt) : '';

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as Record<string, string>)}
      className="santa-reply-dialog w-[calc(100%-2rem)] max-w-2xl p-0 bg-parchment-elevated text-on-parchment border border-accent rounded-lg parchment-shadow overflow-hidden"
    >
      {letter && (
        <div className="flex flex-col max-h-[88vh]">
          <div
            className="h-1.5 w-full airmail-stripe opacity-85 shrink-0"
            aria-hidden="true"
          />

          {/* Modal Header */}
          <header className="px-gutter-lg sm:px-gutter-xl pt-gutter-lg pb-gutter-md border-b border-outline-parchment flex items-start justify-between gap-gutter-md shrink-0">
            <div>
              <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm border border-accent bg-parchment font-mono text-mono-sm text-on-parchment">
                <VerifiedStampIcon className="w-4 h-4 text-primary shrink-0" />
                <span>CORREO AÉREO · POLO NORTE</span>
              </span>
              <h2
                id={titleId}
                className="font-headline text-headline-md sm:text-headline-lg text-on-parchment mt-gutter-sm"
              >
                Respuesta para {letter.name}
              </h2>
              <p className="font-mono text-mono-sm text-on-parchment-muted mt-0.5 tabular-nums">
                {formattedDate}
                {letter.locationOrAge ? ` · ${letter.locationOrAge}` : ''}
              </p>
            </div>

            <div className="flex items-center gap-gutter-sm shrink-0">
              <div
                key={`modal-seal-${letter.id}`}
                className="wax-seal-stamp w-11 h-11 rounded-full bg-primary border-2 border-accent hidden sm:flex items-center justify-center shadow-md"
                aria-hidden="true"
              >
                <StarFilledIcon className="w-5 h-5 text-on-primary" />
              </div>

              <button
                type="button"
                onClick={() => {
                  void requestAnimatedClose();
                }}
                aria-label="Cerrar respuesta de Santa"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-outline-parchment bg-parchment hover:bg-outline-parchment/70 text-on-parchment transition-colors duration-state-change"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Scrollable Letter & Santa Reply Body */}
          <div className="px-gutter-lg sm:px-gutter-xl py-gutter-lg overflow-y-auto flex flex-col gap-gutter-lg">
            {/* Original Sender Letter Summary */}
            <section
              aria-label="Carta original enviada"
              className="rounded-md bg-parchment border border-outline-parchment p-gutter-md"
            >
              <p className="font-mono text-mono-sm text-on-parchment-muted uppercase mb-gutter-xs">
                Carta enviada por {letter.name}
              </p>
              <p className="font-body text-body-md text-on-parchment/90 text-pretty whitespace-pre-line">
                {letter.message}
              </p>
            </section>

            {/* Santa's Sealed Reply */}
            <section
              aria-label="Respuesta de Santa Claus"
              className="flex flex-col gap-gutter-sm"
            >
              {replyParagraphs.map((paragraph, index) => (
                <p
                  key={`${letter.id}-modal-p-${index}`}
                  className="font-body text-body-lg text-on-parchment text-pretty leading-relaxed"
                >
                  {paragraph}
                </p>
              ))}

              <div className="pt-gutter-md">
                <p className="font-headline italic text-headline-md text-primary">
                  Santa Claus
                </p>
                <p className="font-mono text-mono-sm text-on-parchment-muted mt-gutter-xs uppercase">
                  SELLO OFICIAL · TALLER DEL POLO NORTE
                </p>
              </div>
            </section>
          </div>

          {/* Modal Footer Actions */}
          <footer className="px-gutter-lg sm:px-gutter-xl py-gutter-md border-t border-outline-parchment bg-parchment/60 flex flex-wrap items-center justify-between gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => {
                void handleCopyReply();
              }}
              className="inline-flex items-center justify-center gap-gutter-xs min-h-[42px] bg-parchment-elevated hover:bg-outline-parchment/60 text-on-parchment px-gutter-md py-gutter-sm rounded-full border border-outline-parchment transition-colors duration-state-change"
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

            <button
              type="button"
              onClick={() => {
                void requestAnimatedClose();
              }}
              className="inline-flex items-center justify-center gap-gutter-xs min-h-[42px] bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm rounded-full border border-accent font-label text-label-sm shadow-sm transition-colors duration-state-change"
            >
              <span>Cerrar carta</span>
            </button>
          </footer>
        </div>
      )}
    </dialog>
  );
}
