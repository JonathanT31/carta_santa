import { Firestore, Timestamp } from '@google-cloud/firestore';
import { randomUUID } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { CreateLetterInput, LetterRecord } from '../types.js';

const COLLECTION_NAME = 'letters';
const DEFAULT_LOCAL_FILE = '.local-letters.json';

interface FirestoreLetterDocument {
  name: string;
  locationOrAge?: string;
  message: string;
  reply: string;
  createdAt: Timestamp;
}

let firestoreInstance: Firestore | null = null;

function isLocalStorageMode(): boolean {
  return process.env.STORAGE_MODE?.trim().toLowerCase() === 'local';
}

function getLocalFilePath(): string {
  const configured = process.env.LOCAL_STORAGE_PATH?.trim();
  return path.resolve(process.cwd(), configured || DEFAULT_LOCAL_FILE);
}

function getFirestore(): Firestore {
  if (!firestoreInstance) {
    const projectId = process.env.GCP_PROJECT_ID?.trim();
    firestoreInstance = new Firestore(
      projectId ? { projectId } : undefined,
    );
  }
  return firestoreInstance;
}

function toLetterRecord(
  id: string,
  doc: FirestoreLetterDocument,
): LetterRecord {
  const createdAtDate =
    doc.createdAt instanceof Timestamp
      ? doc.createdAt.toDate()
      : new Date();

  const record: LetterRecord = {
    id,
    name: doc.name,
    message: doc.message,
    reply: doc.reply,
    createdAt: createdAtDate.toISOString(),
  };

  if (doc.locationOrAge) {
    record.locationOrAge = doc.locationOrAge;
  }

  return record;
}

async function readLocalLetters(): Promise<LetterRecord[]> {
  const filePath = getLocalFilePath();
  try {
    const raw = await readFile(filePath, 'utf8');
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as LetterRecord[];
  } catch (err: unknown) {
    if (
      err instanceof Error &&
      'code' in err &&
      (err as { code?: string }).code === 'ENOENT'
    ) {
      return [];
    }
    throw err;
  }
}

async function writeLocalLetters(letters: LetterRecord[]): Promise<void> {
  const filePath = getLocalFilePath();
  await writeFile(filePath, JSON.stringify(letters, null, 2), 'utf8');
}

export async function saveLetter(
  input: CreateLetterInput,
  reply: string,
): Promise<LetterRecord> {
  if (isLocalStorageMode()) {
    const existing = await readLocalLetters();
    const record: LetterRecord = {
      id: randomUUID(),
      name: input.name,
      message: input.message,
      reply,
      createdAt: new Date().toISOString(),
    };
    if (input.locationOrAge) {
      record.locationOrAge = input.locationOrAge;
    }
    await writeLocalLetters([record, ...existing]);
    return record;
  }

  const db = getFirestore();
  const createdAt = Timestamp.now();

  const payload: FirestoreLetterDocument = {
    name: input.name,
    message: input.message,
    reply,
    createdAt,
  };

  if (input.locationOrAge) {
    payload.locationOrAge = input.locationOrAge;
  }

  const docRef = await db.collection(COLLECTION_NAME).add(payload);

  return toLetterRecord(docRef.id, payload);
}

export async function listLetters(limit = 50): Promise<LetterRecord[]> {
  if (isLocalStorageMode()) {
    const existing = await readLocalLetters();
    return [...existing]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, limit);
  }

  const db = getFirestore();
  const snapshot = await db
    .collection(COLLECTION_NAME)
    .orderBy('createdAt', 'desc')
    .limit(limit)
    .get();

  return snapshot.docs.map((doc) =>
    toLetterRecord(doc.id, doc.data() as FirestoreLetterDocument),
  );
}
