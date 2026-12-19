export const MAX_MESSAGE_LENGTH = 500;
export const MAX_NAME_LENGTH = 80;
export const MAX_ORIGIN_LENGTH = 80;

export interface Letter {
  id: string;
  name: string;
  locationOrAge?: string;
  message: string;
  reply: string;
  createdAt: string;
}

export interface CreateLetterPayload {
  name: string;
  locationOrAge?: string;
  message: string;
}

export type RequestStatus = 'idle' | 'loading' | 'success' | 'error';

export type ActiveView = 'compose' | 'history';

export interface ApiSuccessResponse<T> {
  ok: true;
  data: T;
}

export interface ApiErrorResponse {
  ok: false;
  error: string;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;
