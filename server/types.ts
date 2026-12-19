export interface CreateLetterInput {
  name: string;
  locationOrAge?: string;
  message: string;
}

export interface LetterRecord {
  id: string;
  name: string;
  locationOrAge?: string;
  message: string;
  reply: string;
  createdAt: string;
}
