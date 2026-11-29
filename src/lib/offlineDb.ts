import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  UserProfile,
  SmartNote,
  Flashcard,
  MindMap,
  StudyTask,
  QuizResult,
  FocusSession,
  ActivityLogEntry,
  LibraryResource,
  CommunityPost,
  AdminConfig,
} from '../types/study';

interface StudyHubOfflineSchema extends DBSchema {
  profile: { key: string; value: UserProfile };
  notes: { key: string; value: SmartNote };
  flashcards: { key: string; value: Flashcard };
  mindmaps: { key: string; value: MindMap };
  planner: { key: string; value: StudyTask };
  quizzes: { key: string; value: QuizResult };
  sessions: { key: string; value: FocusSession };
  activityLogs: { key: string; value: ActivityLogEntry };
  downloads: { key: string; value: LibraryResource };
  community: { key: string; value: CommunityPost };
  adminConfig: { key: string; value: AdminConfig };
}

const DB_NAME = 'study-hub-offline-v1';
const DB_VERSION = 2;

let dbPromise: Promise<IDBPDatabase<StudyHubOfflineSchema>> | null = null;

function getOfflineDb() {
  if (!dbPromise) {
    dbPromise = openDB<StudyHubOfflineSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const stores: Array<keyof StudyHubOfflineSchema> = [
          'profile',
          'notes',
          'flashcards',
          'mindmaps',
          'planner',
          'quizzes',
          'sessions',
          'activityLogs',
          'downloads',
          'community',
          'adminConfig',
        ];
        for (const name of stores) {
          if (!db.objectStoreNames.contains(name as never)) {
            db.createObjectStore(name as never);
          }
        }
      },
    });
  }
  return dbPromise;
}

export async function idbGetAll<K extends keyof StudyHubOfflineSchema>(
  store: K
): Promise<StudyHubOfflineSchema[K]['value'][]> {
  try {
    const db = await getOfflineDb();
    return await db.getAll(store as never);
  } catch {
    return [];
  }
}

export async function idbGet<K extends keyof StudyHubOfflineSchema>(
  store: K,
  key: string
): Promise<StudyHubOfflineSchema[K]['value'] | undefined> {
  try {
    const db = await getOfflineDb();
    return await db.get(store as never, key as never);
  } catch {
    return undefined;
  }
}

export async function idbPut<K extends keyof StudyHubOfflineSchema>(
  store: K,
  key: string,
  value: StudyHubOfflineSchema[K]['value']
): Promise<void> {
  try {
    const db = await getOfflineDb();
    await db.put(store as never, value as never, key as never);
  } catch {
    // Graceful degradation if IndexedDB is blocked in private iframe
  }
}

export async function idbDelete<K extends keyof StudyHubOfflineSchema>(
  store: K,
  key: string
): Promise<void> {
  try {
    const db = await getOfflineDb();
    await db.delete(store as never, key as never);
  } catch {
    // Ignore
  }
}

export async function idbClearAll(): Promise<void> {
  try {
    const db = await getOfflineDb();
    const stores = Array.from(db.objectStoreNames);
    for (const s of stores) {
      await db.clear(s as never);
    }
  } catch {
    // Ignore
  }
}
