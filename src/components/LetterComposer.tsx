import {
  type ChangeEvent,
  type FormEvent,
  type RefObject,
  useId,
  useRef,
  useState,
} from 'react';
import {
  MAX_MESSAGE_LENGTH,
  MAX_NAME_LENGTH,
  MAX_ORIGIN_LENGTH,
  type CreateLetterPayload,
  type RequestStatus,
} from '../types/letter';
import {
  AlertIcon,
  FireplaceIcon,
  LocationPinIcon,
  PineSprigIcon,
  SendMailIcon,
} from './Icons';

interface LetterComposerProps {
  status: RequestStatus;
  apiError: string | null;
  nameInputRef: RefObject<HTMLInputElement | null>;
  onSubmit: (payload: CreateLetterPayload) => Promise<void>;
  onClearApiError: () => void;
}

interface FieldErrors {
  name?: string;
  message?: string;
}

interface TouchedFields {
  name: boolean;
  message: boolean;
}

function validateFields(name: string, message: string): FieldErrors {
  const errors: FieldErrors = {};
  const trimmedName = name.trim();
  const trimmedMessage = message.trim();

  if (!trimmedName) {
    errors.name =
      'Por favor, escribe tu nombre para que Santa sepa a quién responder.';
  } else if (trimmedName.length < 2) {
    errors.name = 'Tu nombre debe tener al menos 2 caracteres.';
  }

  if (!trimmedMessage) {
    errors.message = 'Escribe tu mensaje para Santa antes de enviar la carta.';
  } else if (trimmedMessage.length < 8) {
    errors.message = 'Cuéntale un poco más a Santa (al menos 8 caracteres).';
  }

  return errors;
}

export function LetterComposer({
  status,
  apiError,
  nameInputRef,
  onSubmit,
  onClearApiError,
}: LetterComposerProps) {
  const formId = useId();
  const messageInputRef = useRef<HTMLTextAreaElement>(null);

  const [name, setName] = useState('');
  const [locationOrAge, setLocationOrAge] = useState('');
  const [message, setMessage] = useState('');
  const [touched, setTouched] = useState<TouchedFields>({
    name: false,
    message: false,
  });
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const isLoading = status === 'loading';
  const errors = validateFields(name, message);

  const showNameError = Boolean((touched.name || hasSubmitted) && errors.name);
  const showMessageError = Boolean(
    (touched.message || hasSubmitted) && errors.message,
  );

  const nameId = `${formId}-name`;
  const nameErrorId = `${formId}-name-error`;
  const originId = `${formId}-origin`;
  const messageId = `${formId}-message`;
  const messageHintId = `${formId}-message-hint`;
  const messageErrorId = `${formId}-message-error`;

  const handleNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value);
    if (apiError) onClearApiError();
  };

  const handleOriginChange = (event: ChangeEvent<HTMLInputElement>) => {
    setLocationOrAge(event.target.value);
    if (apiError) onClearApiError();
  };

  const handleMessageChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(event.target.value);
    if (apiError) onClearApiError();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading) return;

    setHasSubmitted(true);
    const currentErrors = validateFields(name, message);

    if (currentErrors.name) {
      nameInputRef.current?.focus();
      return;
    }

    if (currentErrors.message) {
      messageInputRef.current?.focus();
      return;
    }

    const trimmedOrigin = locationOrAge.trim();
    await onSubmit({
      name: name.trim(),
      locationOrAge: trimmedOrigin ? trimmedOrigin : undefined,
      message: message.trim(),
    });
  };

  const statusNote =
    status === 'loading'
      ? 'Santa está leyendo tu carta junto a la chimenea...'
      : status === 'success'
        ? '¡Carta recibida y sellada en el Polo Norte!'
        : 'Respuesta directa desde el taller';

  return (
    <article className="bg-parchment text-on-parchment border border-outline-parchment rounded-lg parchment-shadow overflow-hidden">
      <div className="h-1.5 w-full airmail-stripe opacity-80" aria-hidden="true" />

      <form
        method="POST"
        action="/api/letters"
        noValidate
        aria-labelledby={`${formId}-heading`}
        onSubmit={(event) => {
          void handleSubmit(event);
        }}
        className="p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md sm:gap-gutter-lg"
      >
        <header className="flex items-start justify-between gap-gutter-md border-b border-outline-parchment pb-gutter-md">
          <div>
            <h2
              id={`${formId}-heading`}
              className="font-headline text-headline-md text-on-parchment"
            >
              Tu carta navideña
            </h2>
            <p className="font-body text-body-md text-on-parchment-muted mt-gutter-xs">
              Completa tu mensaje con calma; los elfos lo entregarán hoy mismo.
            </p>
          </div>
          <PineSprigIcon className="w-7 h-7 text-primary shrink-0 mt-0.5" />
        </header>

        {/* Name & Origin Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor={nameId}
              className="font-label text-label-lg text-on-parchment"
            >
              Nombre <span className="text-primary" aria-hidden="true">*</span>
            </label>
            <input
              ref={nameInputRef}
              id={nameId}
              name="name"
              type="text"
              required
              autoComplete="name"
              enterKeyHint="next"
              maxLength={MAX_NAME_LENGTH}
              value={name}
              onChange={handleNameChange}
              onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
              aria-invalid={showNameError ? 'true' : 'false'}
              aria-describedby={showNameError ? nameErrorId : undefined}
              placeholder="¿Cómo te llamas?"
              className="letter-field w-full min-h-[44px] rounded-md border border-outline-parchment bg-parchment-elevated px-gutter-md py-gutter-sm font-body text-body-md text-on-parchment placeholder:text-on-parchment-muted focus:border-accent focus:ring-1 focus:ring-accent"
            />
            {showNameError && (
              <p
                id={nameErrorId}
                className="flex items-start gap-gutter-xs font-body text-label-sm text-error mt-0.5"
              >
                <AlertIcon className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errors.name}</span>
              </p>
            )}
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor={originId}
              className="font-label text-label-lg text-on-parchment"
            >
              Edad o ciudad (opcional)
            </label>
            <div className="relative flex items-center">
              <LocationPinIcon className="w-4 h-4 absolute left-3 text-on-parchment-muted pointer-events-none" />
              <input
                id={originId}
                name="locationOrAge"
                type="text"
                enterKeyHint="next"
                maxLength={MAX_ORIGIN_LENGTH}
                value={locationOrAge}
                onChange={handleOriginChange}
                placeholder="Ej. 8 años, Madrid"
                className="w-full min-h-[44px] rounded-md border border-outline-parchment bg-parchment-elevated pl-10 pr-gutter-md py-gutter-sm font-body text-body-md text-on-parchment placeholder:text-on-parchment-muted focus:border-accent focus:ring-1 focus:ring-accent"
              />
            </div>
          </div>
        </div>

        {/* Letter Message Textarea */}
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between gap-gutter-sm">
            <label
              htmlFor={messageId}
              className="font-label text-label-lg text-on-parchment"
            >
              Tu mensaje <span className="text-primary" aria-hidden="true">*</span>
            </label>
            <span
              id={messageHintId}
              aria-live="off"
              className={`font-mono text-mono-sm tabular-nums ${
                message.length >= MAX_MESSAGE_LENGTH
                  ? 'text-primary font-semibold'
                  : 'text-on-parchment-muted'
              }`}
            >
              {message.length} / {MAX_MESSAGE_LENGTH}
            </span>
          </div>
          <textarea
            ref={messageInputRef}
            id={messageId}
            name="message"
            rows={7}
            required
            maxLength={MAX_MESSAGE_LENGTH}
            value={message}
            onChange={handleMessageChange}
            onBlur={() => setTouched((prev) => ({ ...prev, message: true }))}
            aria-invalid={showMessageError ? 'true' : 'false'}
            aria-describedby={
              showMessageError
                ? `${messageHintId} ${messageErrorId}`
                : messageHintId
            }
            placeholder="Querido Santa..."
            className="letter-field w-full rounded-md border border-outline-parchment bg-parchment-elevated p-gutter-md font-body text-body-lg text-on-parchment placeholder:text-on-parchment-muted focus:border-accent focus:ring-1 focus:ring-accent resize-y"
          />
          {showMessageError && (
            <p
              id={messageErrorId}
              className="flex items-start gap-gutter-xs font-body text-label-sm text-error mt-0.5"
            >
              <AlertIcon className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errors.message}</span>
            </p>
          )}
        </div>

        {/* API Error Alert */}
        {apiError && (
          <div
            role="alert"
            className="rounded-md border border-error bg-[#fdf2f2] px-gutter-md py-gutter-sm text-error font-body text-body-md flex items-start gap-gutter-sm"
          >
            <AlertIcon className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{apiError}</span>
          </div>
        )}

        {/* Submit CTA + Workshop Status */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md pt-gutter-sm">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-gutter-sm min-h-[48px] bg-primary hover:bg-primary-hover disabled:opacity-70 disabled:cursor-wait text-on-primary px-gutter-lg py-gutter-sm rounded-full border border-accent shadow-md transition-colors duration-state-change ease-state-change"
          >
            <SendMailIcon className="w-5 h-5 shrink-0" />
            <span className="font-label text-label-lg">
              {isLoading ? 'Enviando al Polo Norte...' : 'Enviar carta al Polo Norte'}
            </span>
          </button>

          <p
            aria-live="polite"
            className="font-body text-body-md text-on-parchment-muted flex items-center gap-gutter-xs"
          >
            <FireplaceIcon className="w-4 h-4 text-primary shrink-0" />
            <span>{statusNote}</span>
          </p>
        </div>
      </form>
    </article>
  );
}
