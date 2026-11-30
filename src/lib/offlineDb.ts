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
import type { StudyHubBackupPayload } from '../utils/lightingThemes';

export interface OfflineSyncQueueItem {
  id: string;
  entity: 'note' | 'flashcard' | 'task' | 'mindmap' | 'quiz' | 'session' | 'profile';
  operation: 'upsert' | 'delete';
  recordId: string;
  queuedAt: string;
}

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
  syncQueue: { key: string; value: OfflineSyncQueueItem };
}

const DB_NAME = 'study-hub-offline-v1';
const DB_VERSION = 3;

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
          'syncQueue',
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

export async function enqueueOfflineSync(
  item: Omit<OfflineSyncQueueItem, 'id' | 'queuedAt'>
): Promise<void> {
  const key = `${item.entity}:${item.recordId}`;
  await idbPut('syncQueue', key, {
    ...item,
    id: key,
    queuedAt: new Date().toISOString(),
  });
}

export async function getOfflineSyncQueue(): Promise<OfflineSyncQueueItem[]> {
  return idbGetAll('syncQueue');
}

export async function clearOfflineSyncQueue(): Promise<void> {
  try {
    const db = await getOfflineDb();
    await db.clear('syncQueue');
  } catch {
    // Ignore
  }
}

export async function exportOfflineBackup(uid: string): Promise<StudyHubBackupPayload> {
  const [profile, notes, flashcards, mindmaps, planner, quizzes, sessions, activityLogs] =
    await Promise.all([
      idbGet('profile', uid),
      idbGetAll('notes'),
      idbGetAll('flashcards'),
      idbGetAll('mindmaps'),
      idbGetAll('planner'),
      idbGetAll('quizzes'),
      idbGetAll('sessions'),
      idbGetAll('activityLogs'),
    ]);

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    app: 'STUDY HUB',
    data: {
      profile: (profile ?? null) as unknown as Record<string, unknown> | null,
      notes: notes.filter((n) => n.ownerId === uid) as unknown as Array<Record<string, unknown>>,
      flashcards: flashcards.filter((f) => f.ownerId === uid) as unknown as Array<Record<string, unknown>>,
      mindmaps: mindmaps.filter((m) => m.ownerId === uid) as unknown as Array<Record<string, unknown>>,
      planner: planner.filter((t) => t.ownerId === uid) as unknown as Array<Record<string, unknown>>,
      quizzes: quizzes.filter((q) => q.ownerId === uid) as unknown as Array<Record<string, unknown>>,
      sessions: sessions.filter((s) => s.ownerId === uid) as unknown as Array<Record<string, unknown>>,
      activityLogs: activityLogs.filter((l) => l.ownerId === uid) as unknown as Array<Record<string, unknown>>,
    },
  };
}

export async function importOfflineBackup(
  uid: string,
  payload: StudyHubBackupPayload
): Promise<{ importedCount: number }> {
  let count = 0;

  for (const item of payload.data.notes) {
    const id = typeof item.id === 'string' && item.id ? item.id : `note_imp_${Date.now()}_${count}`;
    await idbPut('notes', id, { ...(item as unknown as SmartNote), id, ownerId: uid });
    count += 1;
  }

  for (const item of payload.data.flashcards) {
    const id = typeof item.id === 'string' && item.id ? item.id : `fc_imp_${Date.now()}_${count}`;
    await idbPut('flashcards', id, { ...(item as unknown as Flashcard), id, ownerId: uid });
    count += 1;
  }

  for (const item of payload.data.mindmaps) {
    const id = typeof item.id === 'string' && item.id ? item.id : `mm_imp_${Date.now()}_${count}`;
    await idbPut('mindmaps', id, { ...(item as unknown as MindMap), id, ownerId: uid });
    count += 1;
  }

  for (const item of payload.data.planner) {
    const id = typeof item.id === 'string' && item.id ? item.id : `task_imp_${Date.now()}_${count}`;
    await idbPut('planner', id, { ...(item as unknown as StudyTask), id, ownerId: uid });
    count += 1;
  }

  for (const item of payload.data.quizzes) {
    const id = typeof item.id === 'string' && item.id ? item.id : `quiz_imp_${Date.now()}_${count}`;
    await idbPut('quizzes', id, { ...(item as unknown as QuizResult), id, ownerId: uid });
    count += 1;
  }

  for (const item of payload.data.sessions) {
    const id = typeof item.id === 'string' && item.id ? item.id : `sess_imp_${Date.now()}_${count}`;
    await idbPut('sessions', id, { ...(item as unknown as FocusSession), id, ownerId: uid });
    count += 1;
  }

  for (const item of payload.data.activityLogs) {
    const dateKey = typeof item.dateKey === 'string' && item.dateKey ? item.dateKey : '';
    if (dateKey) {
      await idbPut('activityLogs', `${uid}::${dateKey}`, {
        ...(item as unknown as ActivityLogEntry),
        id: dateKey,
        ownerId: uid,
      });
      count += 1;
    }
  }

  return { importedCount: count };
}
