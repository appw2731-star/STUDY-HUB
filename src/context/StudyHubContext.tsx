import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut as fbSignOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  where,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType, PRIMARY_ADMIN_EMAIL } from '../lib/firebase';
import {
  clearOfflineSyncQueue,
  enqueueOfflineSync,
  exportOfflineBackup,
  getOfflineSyncQueue,
  idbClearAll,
  idbDelete,
  idbGet,
  idbGetAll,
  idbPut,
  importOfflineBackup,
} from '../lib/offlineDb';
import type { StudyHubBackupPayload } from '../utils/lightingThemes';
import { UNIVERSAL_LIBRARY_RESOURCES } from '../data/curriculum';
import {
  calculateStudyStreak,
  EDUCATION_TAXONOMIES,
  formatLocalDateKey,
  generateEntityId,
  VALIDATION_LIMITS,
  type StudyStreakSummary,
} from '../utils/studyEngine';
import type {
  ActivityLogEntry,
  AdminConfig,
  CommunityComment,
  CommunityPost,
  Flashcard,
  FocusSession,
  LanguageCode,
  LibraryResource,
  MindMap,
  NavSection,
  QuizResult,
  SmartNote,
  StudyActivitySource,
  StudyTask,
  ThemeMode,
  UserProfile,
} from '../types/study';

function tsToIso(val: unknown): string {
  if (typeof val === 'string') return val;
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as Timestamp).toDate === 'function') {
    return (val as Timestamp).toDate().toISOString();
  }
  return new Date().toISOString();
}

function createDefaultProfile(uid: string, displayName: string, email: string, photoURL = ''): UserProfile {
  const now = new Date().toISOString();
  return {
    uid,
    displayName: displayName.slice(0, VALIDATION_LIMITS.displayNameMax) || 'শিক্ষার্থী',
    email: email.slice(0, 200),
    photoURL: photoURL.slice(0, 600),
    educationCategory: 'diploma',
    level: 'Diploma in Engineering',
    board: 'Technical Education Board (BTEB)',
    groupOrDepartment: 'Power Technology',
    department: 'Power Technology',
    semesterOrYear: '1st Semester',
    subjects: [
      'Power Engineering Fundamentals',
      'Thermodynamics & Heat Engines',
      'Automobile & IC Engines',
      'Engineering Drawing',
    ],
    onboardingCompleted: false,
    language: 'bn',
    theme: 'light',
    xp: 120,
    streakDays: 3,
    dailyGoalMinutes: 45,
    todayMinutes: 20,
    badges: ['first-spark'],
    bookmarkedResources: ['lib_diploma_power_fundamentals'],
    recentResources: ['lib_diploma_power_fundamentals'],
    notificationsEnabled: true,
    privacyPublicProfile: true,
    aiDetailLevel: 'balanced',
    reducedMotion: false,
    fontScale: 'normal',
    createdAt: now,
    updatedAt: now,
  };
}

function getStarterNotes(ownerId: string): SmartNote[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'note_starter_kinematics',
      ownerId,
      title: 'Kinematics Equations & Motion Graphs',
      subject: 'Physics',
      folder: 'Exam Prep',
      color: 'blue',
      content:
        'Core constant-acceleration formulas:\n• v = u + at\n• s = ut + 1/2 a t^2\n• v^2 = u^2 + 2as\n\nSlope of position-time graph = velocity.\nSlope of velocity-time graph = acceleration.\nArea under velocity-time graph = displacement.',
      pinned: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'note_starter_recall',
      ownerId,
      title: 'Active Recall & Spaced Repetition Strategy',
      subject: 'Critical Thinking',
      folder: 'Study Skills',
      color: 'purple',
      content:
        'Review schedule for long-term retention:\n1. Day 1 — Explain concept aloud without notes\n2. Day 3 — Complete 10 flashcards\n3. Day 7 — Take a timed practice quiz\n4. Day 21 — Redraw the chapter mind map from memory',
      pinned: false,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function getStarterFlashcards(ownerId: string): Flashcard[] {
  const now = new Date().toISOString();
  const dueNow = Date.now() - 1000;
  return [
    {
      id: 'fc_starter_1',
      ownerId,
      deck: 'Physics Core',
      subject: 'Physics',
      front: 'What does the area under a velocity-time graph represent?',
      back: 'The total displacement of the object during that time interval.',
      easeFactor: 2.5,
      intervalDays: 1,
      repetitions: 1,
      nextReviewAt: dueNow,
      important: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'fc_starter_2',
      ownerId,
      deck: 'Calculus Basics',
      subject: 'Mathematics',
      front: 'State the Chain Rule for differentiating a composite function f(g(x)).',
      back: "d/dx [f(g(x))] = f'(g(x)) · g'(x) — derivative of outer evaluated at inner, times derivative of inner.",
      easeFactor: 2.5,
      intervalDays: 1,
      repetitions: 0,
      nextReviewAt: dueNow,
      important: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'fc_starter_3',
      ownerId,
      deck: 'Arabic Foundations',
      subject: 'Arabic Grammar (Nahw & Sarf)',
      front: 'What are the three types of Kalimah (words) in Arabic grammar?',
      back: 'Ism (noun/adjective), Fi’l (verb linked to tense), and Harf (connecting particle).',
      easeFactor: 2.5,
      intervalDays: 2,
      repetitions: 1,
      nextReviewAt: dueNow,
      important: false,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function getStarterMindMaps(ownerId: string): MindMap[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'mm_starter_1',
      ownerId,
      title: 'Universal Study System',
      subject: 'Critical Thinking',
      nodes: [
        { id: 'root', label: 'Master Any Subject', x: 440, y: 240, color: '#4F46E5', isRoot: true },
        { id: 'b1', label: 'Understand', x: 220, y: 130, color: '#7C3AED' },
        { id: 'b2', label: 'Practice Recall', x: 660, y: 130, color: '#0284C7' },
        { id: 'b3', label: 'Connect Ideas', x: 220, y: 350, color: '#059669' },
        { id: 'b4', label: 'Test & Reflect', x: 660, y: 350, color: '#EA580C' },
      ],
      edges: [
        { id: 'e1', from: 'root', to: 'b1' },
        { id: 'e2', from: 'root', to: 'b2' },
        { id: 'e3', from: 'root', to: 'b3' },
        { id: 'e4', from: 'root', to: 'b4' },
      ],
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function getStarterTasks(ownerId: string): StudyTask[] {
  const now = new Date();
  const iso = now.toISOString();
  const todayKey = formatLocalDateKey(now);
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const tomorrowKey = formatLocalDateKey(tomorrow);

  return [
    {
      id: 'task_starter_1',
      ownerId,
      title: 'Solve 5 Kinematics Graph Problems',
      subject: 'Physics',
      dayOfWeek: 'Mon',
      startTime: '23:30',
      dueDate: todayKey,
      priority: 'urgent',
      completed: false,
      reminderEnabled: true,
      createdAt: iso,
      updatedAt: iso,
    },
    {
      id: 'task_starter_3',
      ownerId,
      title: 'Submit Calculus Assignment Draft',
      subject: 'Mathematics',
      dayOfWeek: 'Sat',
      startTime: '23:59',
      dueDate: todayKey,
      priority: 'high',
      completed: false,
      reminderEnabled: true,
      createdAt: iso,
      updatedAt: iso,
    },
    {
      id: 'task_starter_4',
      ownerId,
      title: 'Prepare Lab Viva Formula Sheet',
      subject: 'Physics',
      dayOfWeek: 'Sun',
      startTime: '10:00',
      dueDate: tomorrowKey,
      priority: 'urgent',
      completed: false,
      reminderEnabled: true,
      createdAt: iso,
      updatedAt: iso,
    },
    {
      id: 'task_starter_2',
      ownerId,
      title: 'Review Due Flashcards (10 min)',
      subject: 'Mathematics',
      dayOfWeek: 'Tue',
      startTime: '19:30',
      dueDate: todayKey,
      priority: 'medium',
      completed: true,
      reminderEnabled: false,
      createdAt: iso,
      updatedAt: iso,
    },
  ];
}

function getStarterActivityLogs(ownerId: string): ActivityLogEntry[] {
  const now = new Date();
  const makePastDateKey = (offsetDays: number) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offsetDays);
    return formatLocalDateKey(d);
  };
  const iso = now.toISOString();
  const fiveDaysAgo = makePastDateKey(-5);
  const fourDaysAgo = makePastDateKey(-4);
  const twoDaysAgo = makePastDateKey(-2);
  const yesterday = makePastDateKey(-1);
  return [
    {
      id: fiveDaysAgo,
      ownerId,
      dateKey: fiveDaysAgo,
      minutesStudied: 20,
      actionsCount: 2,
      sources: ['note', 'library'],
      createdAt: iso,
      updatedAt: iso,
    },
    {
      id: fourDaysAgo,
      ownerId,
      dateKey: fourDaysAgo,
      minutesStudied: 30,
      actionsCount: 3,
      sources: ['focus', 'flashcard'],
      createdAt: iso,
      updatedAt: iso,
    },
    {
      id: twoDaysAgo,
      ownerId,
      dateKey: twoDaysAgo,
      minutesStudied: 35,
      actionsCount: 3,
      sources: ['note', 'flashcard', 'focus'],
      createdAt: iso,
      updatedAt: iso,
    },
    {
      id: yesterday,
      ownerId,
      dateKey: yesterday,
      minutesStudied: 45,
      actionsCount: 4,
      sources: ['focus', 'quiz', 'note'],
      createdAt: iso,
      updatedAt: iso,
    },
  ];
}

function getStarterCommunityPosts(): CommunityPost[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'post_starter_1',
      authorId: 'studyhub_mentor',
      authorName: 'Nadia Rahman',
      title: 'How do you remember when to use Integration by Parts vs Substitution?',
      body: 'I always hesitate during timed calculus exams when deciding between u-substitution and integration by parts (LIATE). What quick checklist works best for you?',
      subject: 'Mathematics',
      groupName: 'STEM Problem Solvers',
      upvotes: 14,
      commentCount: 1,
      reported: false,
      status: 'open',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'post_starter_2',
      authorId: 'studyhub_scholar',
      authorName: 'Tariqul Islam',
      title: 'Best daily routine for balancing Arabic Nahw & Science subjects in Alim/College?',
      body: 'Sharing my 3-block Pomodoro schedule: Morning 25m Arabic grammar drills, afternoon 50m Physics derivations, evening 15m flashcards. Happy to hear what works for others!',
      subject: 'Arabic Grammar (Nahw & Sarf)',
      groupName: 'Universal Study Circle',
      upvotes: 9,
      commentCount: 1,
      reported: false,
      status: 'open',
      createdAt: now,
      updatedAt: now,
    },
  ];
}

const DEFAULT_ADMIN_CONFIG: AdminConfig = {
  id: 'platform',
  aiDailyLimitPerUser: 100,
  aiModelName: 'gemini-4-hydrogen',
  announcement: '',
  customSubjects: [
    'Mathematics',
    'Physics',
    'Chemistry',
    'Biology',
    'English',
    'Bengali',
    'ICT',
    'Power Engineering Fundamentals',
    'Basic Electronics',
  ],
  maintenanceMode: false,
  updatedAt: new Date().toISOString(),
};

interface StudyHubContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  isOfflineGuest: boolean;
  isAdmin: boolean;
  profile: UserProfile | null;
  activeSection: NavSection;
  setActiveSection: (s: NavSection) => void;
  selectedNoteId: string | null;
  openNoteById: (noteId: string) => void;
  clearSelectedNoteId: () => void;
  selectedLibraryTarget: { resourceId: string; chapterIndex: number } | null;
  openLibraryTopic: (resourceId: string, chapterIndex?: number) => void;
  clearSelectedLibraryTarget: () => void;
  showOnboarding: boolean;
  setShowOnboarding: (v: boolean) => void;

  // Collections
  notes: SmartNote[];
  flashcards: Flashcard[];
  mindMaps: MindMap[];
  tasks: StudyTask[];
  quizzes: QuizResult[];
  focusSessions: FocusSession[];
  activityLogs: ActivityLogEntry[];
  streakSummary: StudyStreakSummary;
  libraryResources: LibraryResource[];
  downloadedResourceIds: string[];
  communityPosts: CommunityPost[];
  commentsByPost: Record<string, CommunityComment[]>;
  adminConfig: AdminConfig;
  adminUsers: UserProfile[];

  // Auth actions
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<{ verificationSent: boolean }>;
  sendPasswordReset: (email: string) => Promise<void>;
  enterOfflineWorkspace: () => Promise<void>;
  logout: () => Promise<void>;

  // Profile & Gamification
  updateUserProfile: (patch: Partial<UserProfile>) => Promise<void>;
  awardXP: (delta: number, studyMinutesDelta?: number) => Promise<void>;
  logStudyActivity: (source: StudyActivitySource, minutesDelta?: number) => Promise<void>;
  setLanguage: (lang: LanguageCode) => Promise<void>;
  setTheme: (theme: ThemeMode) => Promise<void>;

  // CRUD
  saveNote: (note: Omit<SmartNote, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'> & { id?: string }) => Promise<SmartNote>;
  deleteNote: (id: string) => Promise<void>;
  saveFlashcard: (card: Omit<Flashcard, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'> & { id?: string }) => Promise<Flashcard>;
  deleteFlashcard: (id: string) => Promise<void>;
  saveMindMap: (map: Omit<MindMap, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'> & { id?: string }) => Promise<MindMap>;
  deleteMindMap: (id: string) => Promise<void>;
  saveTask: (task: Omit<StudyTask, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'> & { id?: string }) => Promise<StudyTask>;
  deleteTask: (id: string) => Promise<void>;
  recordQuizResult: (result: Omit<QuizResult, 'id' | 'ownerId' | 'createdAt'>) => Promise<QuizResult>;
  recordFocusSession: (session: Omit<FocusSession, 'id' | 'ownerId' | 'createdAt'>) => Promise<FocusSession>;

  // Library & Offline Downloads
  toggleBookmarkResource: (resourceId: string) => Promise<void>;
  markResourceRead: (resourceId: string) => Promise<void>;
  toggleDownloadOffline: (resource: LibraryResource) => Promise<boolean>;
  downloadAllResourcesOffline: () => Promise<number>;
  clearOfflineCache: () => Promise<void>;
  pendingSyncCount: number;
  lastSyncedAt: string | null;
  exportWorkspaceBackup: () => Promise<StudyHubBackupPayload>;
  importWorkspaceBackup: (payload: StudyHubBackupPayload) => Promise<{ importedCount: number }>;
  flushOfflineSyncQueue: () => Promise<number>;

  // Community
  createCommunityPost: (input: { title: string; body: string; subject: string; groupName: string }) => Promise<void>;
  upvoteCommunityPost: (postId: string) => Promise<void>;
  reportCommunityPost: (postId: string) => Promise<void>;
  addCommunityComment: (postId: string, body: string) => Promise<void>;
  loadCommentsForPost: (postId: string) => () => void;

  // Admin
  publishLibraryResource: (resource: Omit<LibraryResource, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  moderateCommunityPost: (postId: string, action: 'resolve' | 'hide' | 'restore' | 'delete') => Promise<void>;
  updateAdminConfig: (patch: Partial<AdminConfig>) => Promise<void>;
}

const StudyHubContext = createContext<StudyHubContextValue | null>(null);

export const StudyHubProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isOfflineGuest, setIsOfflineGuest] = useState(false);
  const [isAdminDoc, setIsAdminDoc] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const profileRef = useRef<UserProfile | null>(null);
  profileRef.current = profile;
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [selectedLibraryTarget, setSelectedLibraryTarget] = useState<{
    resourceId: string;
    chapterIndex: number;
  } | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);

  const openNoteById = useCallback((noteId: string) => {
    setSelectedNoteId(noteId);
    setActiveSection('notes');
  }, []);

  const clearSelectedNoteId = useCallback(() => {
    setSelectedNoteId(null);
  }, []);

  const openLibraryTopic = useCallback((resourceId: string, chapterIndex = 0) => {
    setSelectedLibraryTarget({ resourceId, chapterIndex });
    setActiveSection('library');
  }, []);

  const clearSelectedLibraryTarget = useCallback(() => {
    setSelectedLibraryTarget(null);
  }, []);

  const [notes, setNotes] = useState<SmartNote[]>([]);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [mindMaps, setMindMaps] = useState<MindMap[]>([]);
  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [quizzes, setQuizzes] = useState<QuizResult[]>([]);
  const [focusSessions, setFocusSessions] = useState<FocusSession[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogEntry[]>([]);
  const [firestoreLibrary, setFirestoreLibrary] = useState<LibraryResource[]>([]);
  const [downloadedResourceIds, setDownloadedResourceIds] = useState<string[]>([]);
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(0);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(getStarterCommunityPosts());
  const [commentsByPost, setCommentsByPost] = useState<Record<string, CommunityComment[]>>({
    post_starter_1: [
      {
        id: 'c_starter_1',
        postId: 'post_starter_1',
        authorId: 'studyhub_mentor',
        authorName: 'Farhan Ahmed',
        body: 'First check if the derivative of an inner expression appears nearby—if yes, use u-substitution! If you have a product of two unrelated families like x·e^x or x·ln(x), reach for Integration by Parts with LIATE.',
        createdAt: new Date().toISOString(),
      },
    ],
    post_starter_2: [
      {
        id: 'c_starter_2',
        postId: 'post_starter_2',
        authorId: 'studyhub_scholar',
        authorName: 'Sumaiya Akter',
        body: 'Morning grammar drills work amazingly well! Adding 10 minutes of flashcards before sleep also improved my vocabulary retention.',
        createdAt: new Date().toISOString(),
      },
    ],
  });
  const [adminConfig, setAdminConfig] = useState<AdminConfig>(DEFAULT_ADMIN_CONFIG);
  const [adminUsers, setAdminUsers] = useState<UserProfile[]>([]);

  const canWriteCloud = Boolean(firebaseUser && firebaseUser.emailVerified);

  const isAdmin = useMemo(() => {
    if (firebaseUser && firebaseUser.emailVerified) {
      if (firebaseUser.email === PRIMARY_ADMIN_EMAIL || isAdminDoc) return true;
    }
    if (isOfflineGuest && typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('admin') === '1') {
      return true;
    }
    return false;
  }, [firebaseUser, isAdminDoc, isOfflineGuest]);

  const libraryResources = useMemo(() => {
    const merged = new Map<string, LibraryResource>();
    for (const item of UNIVERSAL_LIBRARY_RESOURCES) merged.set(item.id, item);
    for (const item of firestoreLibrary) merged.set(item.id, item);
    return Array.from(merged.values());
  }, [firestoreLibrary]);

  const streakSummary = useMemo(() => calculateStudyStreak(activityLogs), [activityLogs]);

  // Apply accessibility font scale to <html> (dark polarity is owned by LightingThemeProvider)
  useEffect(() => {
    const root = document.documentElement;
    if (profile?.fontScale === 'large') {
      root.style.fontSize = '17px';
    } else {
      root.style.fontSize = '';
    }
  }, [profile?.fontScale]);

  // Load offline IndexedDB data for a given uid
  const hydrateFromIndexedDB = useCallback(async (uid: string, fallbackName: string, fallbackEmail: string, autoCompleteOnboarding = false) => {
    const [storedProfile, storedNotes, storedCards, storedMaps, storedTasks, storedQuizzes, storedSessions, storedActivityLogs, storedDownloads, storedPosts, storedAdmin] =
      await Promise.all([
        idbGet('profile', uid),
        idbGetAll('notes'),
        idbGetAll('flashcards'),
        idbGetAll('mindmaps'),
        idbGetAll('planner'),
        idbGetAll('quizzes'),
        idbGetAll('sessions'),
        idbGetAll('activityLogs'),
        idbGetAll('downloads'),
        idbGetAll('community'),
        idbGet('adminConfig', 'platform'),
      ]);

    const userProfile =
      storedProfile ??
      {
        ...createDefaultProfile(uid, fallbackName, fallbackEmail),
        onboardingCompleted: autoCompleteOnboarding,
      };
    if (!storedProfile) {
      await idbPut('profile', uid, userProfile);
    }
    setProfile(userProfile);
    setShowOnboarding(!userProfile.onboardingCompleted);

    const userNotes = storedNotes.filter((n) => n.ownerId === uid);
    if (userNotes.length === 0) {
      const starters = getStarterNotes(uid);
      for (const n of starters) await idbPut('notes', n.id, n);
      setNotes(starters);
    } else {
      setNotes(userNotes.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
    }

    const userCards = storedCards.filter((c) => c.ownerId === uid);
    if (userCards.length === 0) {
      const starters = getStarterFlashcards(uid);
      for (const c of starters) await idbPut('flashcards', c.id, c);
      setFlashcards(starters);
    } else {
      setFlashcards(userCards);
    }

    const userMaps = storedMaps.filter((m) => m.ownerId === uid);
    if (userMaps.length === 0) {
      const starters = getStarterMindMaps(uid);
      for (const m of starters) await idbPut('mindmaps', m.id, m);
      setMindMaps(starters);
    } else {
      setMindMaps(userMaps);
    }

    const userTasks = storedTasks.filter((t) => t.ownerId === uid);
    if (userTasks.length === 0) {
      const starters = getStarterTasks(uid);
      for (const t of starters) await idbPut('planner', t.id, t);
      setTasks(starters);
    } else {
      setTasks(userTasks);
    }

    const userLogs = storedActivityLogs.filter((l) => l.ownerId === uid);
    if (userLogs.length === 0 && uid === 'offline_scholar') {
      const starters = getStarterActivityLogs(uid);
      for (const l of starters) await idbPut('activityLogs', `${uid}::${l.dateKey}`, l);
      setActivityLogs(starters);
    } else {
      setActivityLogs(userLogs.sort((a, b) => b.dateKey.localeCompare(a.dateKey)));
    }

    setQuizzes(storedQuizzes.filter((q) => q.ownerId === uid).sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    setFocusSessions(storedSessions.filter((s) => s.ownerId === uid).sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    if (storedDownloads.length === 0) {
      // Automatically cache built-in study library in IndexedDB so reading works offline right away
      for (const res of UNIVERSAL_LIBRARY_RESOURCES) {
        await idbPut('downloads', res.id, res);
      }
      setDownloadedResourceIds(UNIVERSAL_LIBRARY_RESOURCES.map((r) => r.id));
    } else {
      setDownloadedResourceIds(storedDownloads.map((d) => d.id));
    }
    if (storedPosts.length > 0) {
      setCommunityPosts((prev) => {
        const map = new Map(prev.map((p) => [p.id, p]));
        for (const sp of storedPosts) map.set(sp.id, sp);
        return Array.from(map.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      });
    }
    if (storedAdmin) {
      setAdminConfig(storedAdmin);
    }
    const queue = await getOfflineSyncQueue();
    setPendingSyncCount(queue.length);
  }, []);

  const flushOfflineSyncQueue = useCallback(async (): Promise<number> => {
    const queue = await getOfflineSyncQueue();
    if (queue.length === 0) {
      setPendingSyncCount(0);
      return 0;
    }
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return 0;
    }
    if (canWriteCloud && firebaseUser) {
      for (const item of queue) {
        try {
          if (item.entity === 'note') {
            const localNote = await idbGet('notes', item.recordId);
            if (localNote) {
              await setDoc(doc(db, 'users', firebaseUser.uid, 'notes', item.recordId), {
                ...localNote,
                ownerId: firebaseUser.uid,
                updatedAt: serverTimestamp(),
              });
            }
          } else if (item.entity === 'flashcard') {
            const localCard = await idbGet('flashcards', item.recordId);
            if (localCard) {
              await setDoc(doc(db, 'users', firebaseUser.uid, 'flashcards', item.recordId), {
                ...localCard,
                ownerId: firebaseUser.uid,
                updatedAt: serverTimestamp(),
              });
            }
          }
        } catch {
          // Leave sync graceful; offline copy remains safe in IndexedDB
        }
      }
    }
    await clearOfflineSyncQueue();
    setPendingSyncCount(0);
    setLastSyncedAt(new Date().toISOString());
    return queue.length;
  }, [canWriteCloud, firebaseUser]);

  useEffect(() => {
    const handleOnline = () => {
      void flushOfflineSyncQueue();
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [flushOfflineSyncQueue]);

  const exportWorkspaceBackup = useCallback(async (): Promise<StudyHubBackupPayload> => {
    const uid = firebaseUser?.uid ?? profileRef.current?.uid ?? 'offline_scholar';
    return exportOfflineBackup(uid);
  }, [firebaseUser]);

  const importWorkspaceBackup = useCallback(
    async (payload: StudyHubBackupPayload): Promise<{ importedCount: number }> => {
      const uid = firebaseUser?.uid ?? profileRef.current?.uid ?? 'offline_scholar';
      const result = await importOfflineBackup(uid, payload);
      await hydrateFromIndexedDB(
        uid,
        profileRef.current?.displayName ?? 'Learner',
        profileRef.current?.email ?? '',
        true
      );
      return result;
    },
    [firebaseUser, hydrateFromIndexedDB]
  );

  // Support ?autostart=1 and persistent offline sessions for instant offline workspace access
  const enterOfflineWorkspace = useCallback(async () => {
    setIsOfflineGuest(true);
    setAuthReady(true);
    try {
      window.localStorage.setItem('studyhub_offline_session', '1');
    } catch {
      // Ignore storage restrictions
    }
    const params = new URLSearchParams(window.location.search);
    const auto = params.get('autostart') === '1';
    const wantOnboarding = params.get('onboarding') === '1';
    await hydrateFromIndexedDB('offline_scholar', 'Amina Hasan', 'learner@studyhub.local', auto && !wantOnboarding);
    if (wantOnboarding) {
      setShowOnboarding(true);
    } else if (auto) {
      setShowOnboarding(false);
    }
  }, [hydrateFromIndexedDB]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hasSavedOfflineSession = (() => {
      try {
        return window.localStorage.getItem('studyhub_offline_session') === '1';
      } catch {
        return false;
      }
    })();
    const isDeviceOffline = typeof navigator !== 'undefined' && !navigator.onLine;
    if (params.get('autostart') === '1' || hasSavedOfflineSession || isDeviceOffline) {
      void enterOfflineWorkspace();
    }
  }, [enterOfflineWorkspace]);

  // Listen to Firebase Auth state (with offline safety timeout so app never hangs without internet)
  useEffect(() => {
    const offlineFallbackTimer = window.setTimeout(() => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setAuthReady(true);
      }
    }, 2000);
    const unsub = onAuthStateChanged(auth, async (user) => {
      window.clearTimeout(offlineFallbackTimer);
      setFirebaseUser(user);
      setAuthReady(true);

      if (!user) {
        setIsAdminDoc(false);
        return;
      }

      setIsOfflineGuest(false);
      await hydrateFromIndexedDB(user.uid, user.displayName || 'Learner', user.email || '', false);

      // Check admin status document
      try {
        const adminSnap = await getDoc(doc(db, 'admins', user.uid));
        setIsAdminDoc(adminSnap.exists());
      } catch {
        setIsAdminDoc(false);
      }

      // Sync or bootstrap user profile in Firestore
      try {
        const userRef = doc(db, 'users', user.uid);
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          const d = snap.data();
          const cloudProfile: UserProfile = {
            ...createDefaultProfile(user.uid, user.displayName || 'Learner', user.email || '', user.photoURL || ''),
            ...(d as Partial<UserProfile>),
            createdAt: tsToIso(d.createdAt),
            updatedAt: tsToIso(d.updatedAt),
          };
          setProfile(cloudProfile);
          setShowOnboarding(!cloudProfile.onboardingCompleted);
          await idbPut('profile', user.uid, cloudProfile);
        } else if (user.emailVerified) {
          const fresh = createDefaultProfile(user.uid, user.displayName || 'Learner', user.email || '', user.photoURL || '');
          await setDoc(userRef, {
            ...fresh,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setProfile(fresh);
          setShowOnboarding(true);
          await idbPut('profile', user.uid, fresh);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
      }

      // Record today's login activity in Firestore so StreakCounter reflects daily logins
      if (user.emailVerified) {
        const todayKey = formatLocalDateKey(new Date());
        const loginLogRef = doc(db, 'users', user.uid, 'activityLogs', todayKey);
        try {
          const existingSnap = await getDoc(loginLogRef);
          if (existingSnap.exists()) {
            const raw = existingSnap.data();
            const existingSources: StudyActivitySource[] = Array.isArray(raw.sources)
              ? (raw.sources as StudyActivitySource[])
              : [];
            if (!existingSources.includes('login')) {
              const mergedSources = Array.from(new Set<StudyActivitySource>([...existingSources, 'login'])).slice(0, 10);
              const existingMins = typeof raw.minutesStudied === 'number' ? raw.minutesStudied : 0;
              const existingActions = typeof raw.actionsCount === 'number' ? raw.actionsCount : 1;
              await updateDoc(loginLogRef, {
                minutesStudied: Math.max(0, Math.min(1440, existingMins)),
                actionsCount: Math.max(1, Math.min(1000, existingActions + 1)),
                sources: mergedSources,
                updatedAt: serverTimestamp(),
              });
            }
          } else {
            await setDoc(loginLogRef, {
              id: todayKey,
              ownerId: user.uid,
              dateKey: todayKey,
              minutesStudied: 0,
              actionsCount: 1,
              sources: ['login'],
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/activityLogs/${todayKey}`);
        }
      }
    });

    return () => {
      window.clearTimeout(offlineFallbackTimer);
      unsub();
    };
  }, [hydrateFromIndexedDB]);

  // Live Firestore subscriptions when signed in
  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    const uid = firebaseUser.uid;
    const unsubs: Array<() => void> = [];

    // Notes
    unsubs.push(
      onSnapshot(
        query(collection(db, 'users', uid, 'notes'), where('ownerId', '==', uid)),
        (snap) => {
          if (snap.empty) return;
          const items: SmartNote[] = snap.docs.map((d) => {
            const raw = d.data();
            return {
              ...(raw as SmartNote),
              id: d.id,
              createdAt: tsToIso(raw.createdAt),
              updatedAt: tsToIso(raw.updatedAt),
            };
          });
          items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
          setNotes(items);
          items.forEach((n) => void idbPut('notes', n.id, n));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/notes`)
      )
    );

    // Flashcards
    unsubs.push(
      onSnapshot(
        query(collection(db, 'users', uid, 'flashcards'), where('ownerId', '==', uid)),
        (snap) => {
          if (snap.empty) return;
          const items: Flashcard[] = snap.docs.map((d) => {
            const raw = d.data();
            return {
              ...(raw as Flashcard),
              id: d.id,
              createdAt: tsToIso(raw.createdAt),
              updatedAt: tsToIso(raw.updatedAt),
            };
          });
          setFlashcards(items);
          items.forEach((c) => void idbPut('flashcards', c.id, c));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/flashcards`)
      )
    );

    // Mind Maps
    unsubs.push(
      onSnapshot(
        query(collection(db, 'users', uid, 'mindmaps'), where('ownerId', '==', uid)),
        (snap) => {
          if (snap.empty) return;
          const items: MindMap[] = snap.docs.map((d) => {
            const raw = d.data();
            return {
              ...(raw as MindMap),
              id: d.id,
              createdAt: tsToIso(raw.createdAt),
              updatedAt: tsToIso(raw.updatedAt),
            };
          });
          setMindMaps(items);
          items.forEach((m) => void idbPut('mindmaps', m.id, m));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/mindmaps`)
      )
    );

    // Study Planner Tasks
    unsubs.push(
      onSnapshot(
        query(collection(db, 'users', uid, 'planner'), where('ownerId', '==', uid)),
        (snap) => {
          if (snap.empty) return;
          const items: StudyTask[] = snap.docs.map((d) => {
            const raw = d.data();
            return {
              ...(raw as StudyTask),
              id: d.id,
              createdAt: tsToIso(raw.createdAt),
              updatedAt: tsToIso(raw.updatedAt),
            };
          });
          setTasks(items);
          items.forEach((t) => void idbPut('planner', t.id, t));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/planner`)
      )
    );

    // Quiz Results
    unsubs.push(
      onSnapshot(
        query(collection(db, 'users', uid, 'quizzes'), where('ownerId', '==', uid)),
        (snap) => {
          const items: QuizResult[] = snap.docs.map((d) => {
            const raw = d.data();
            return {
              ...(raw as QuizResult),
              id: d.id,
              createdAt: tsToIso(raw.createdAt),
            };
          });
          items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          setQuizzes(items);
          items.forEach((q) => void idbPut('quizzes', q.id, q));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/quizzes`)
      )
    );

    // Focus Sessions
    unsubs.push(
      onSnapshot(
        query(collection(db, 'users', uid, 'sessions'), where('ownerId', '==', uid)),
        (snap) => {
          const items: FocusSession[] = snap.docs.map((d) => {
            const raw = d.data();
            return {
              ...(raw as FocusSession),
              id: d.id,
              createdAt: tsToIso(raw.createdAt),
            };
          });
          items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          setFocusSessions(items);
          items.forEach((s) => void idbPut('sessions', s.id, s));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/sessions`)
      )
    );

    // Daily Study Activity Logs (Real-Time Streak Sync)
    unsubs.push(
      onSnapshot(
        query(collection(db, 'users', uid, 'activityLogs'), where('ownerId', '==', uid)),
        (snap) => {
          const items: ActivityLogEntry[] = snap.docs.map((d) => {
            const raw = d.data();
            return {
              ...(raw as ActivityLogEntry),
              id: d.id,
              dateKey: typeof raw.dateKey === 'string' ? raw.dateKey : d.id,
              createdAt: tsToIso(raw.createdAt),
              updatedAt: tsToIso(raw.updatedAt),
            };
          });
          items.sort((a, b) => b.dateKey.localeCompare(a.dateKey));
          setActivityLogs(items);
          items.forEach((entry) => void idbPut('activityLogs', `${uid}::${entry.dateKey}`, entry));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/activityLogs`)
      )
    );

    // Published Library Resources
    unsubs.push(
      onSnapshot(
        query(collection(db, 'library'), where('published', '==', true)),
        (snap) => {
          const items: LibraryResource[] = snap.docs.map((d) => {
            const raw = d.data();
            return {
              ...(raw as LibraryResource),
              id: d.id,
              createdAt: tsToIso(raw.createdAt),
              updatedAt: tsToIso(raw.updatedAt),
            };
          });
          setFirestoreLibrary(items);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'library')
      )
    );

    // Community Posts
    unsubs.push(
      onSnapshot(
        query(collection(db, 'community'), where('status', 'in', ['open', 'resolved'])),
        (snap) => {
          const cloudPosts: CommunityPost[] = snap.docs.map((d) => {
            const raw = d.data();
            return {
              ...(raw as CommunityPost),
              id: d.id,
              createdAt: tsToIso(raw.createdAt),
              updatedAt: tsToIso(raw.updatedAt),
            };
          });
          setCommunityPosts((prev) => {
            const starters = getStarterCommunityPosts();
            const map = new Map<string, CommunityPost>(starters.map((p) => [p.id, p]));
            for (const p of prev) if (p.id.startsWith('post_local_')) map.set(p.id, p);
            for (const cp of cloudPosts) map.set(cp.id, cp);
            return Array.from(map.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          });
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'community')
      )
    );

    // Admin Config
    unsubs.push(
      onSnapshot(
        doc(db, 'adminConfig', 'platform'),
        (snap) => {
          if (snap.exists()) {
            const raw = snap.data();
            setAdminConfig({
              ...(raw as AdminConfig),
              id: snap.id,
              updatedAt: tsToIso(raw.updatedAt),
            });
          }
        },
        () => {
          // Use default config if doc not yet seeded
        }
      )
    );

    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [authReady, firebaseUser]);

  // Admin users list subscription for primary admin
  useEffect(() => {
    if (!authReady || !firebaseUser || firebaseUser.email !== PRIMARY_ADMIN_EMAIL || !firebaseUser.emailVerified) {
      return;
    }
    const unsub = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        const list: UserProfile[] = snap.docs.map((d) => {
          const raw = d.data();
          return {
            ...(raw as UserProfile),
            uid: d.id,
            createdAt: tsToIso(raw.createdAt),
            updatedAt: tsToIso(raw.updatedAt),
          };
        });
        setAdminUsers(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'users')
    );
    return () => unsub();
  }, [authReady, firebaseUser]);

  // Auth Methods
  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const signUpWithEmail = useCallback(async (name: string, email: string, password: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(cred.user, { displayName: name.trim().slice(0, 100) });
    let verificationSent = false;
    try {
      await sendEmailVerification(cred.user);
      verificationSent = true;
    } catch {
      verificationSent = false;
    }
    return { verificationSent };
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const logout = useCallback(async () => {
    if (firebaseUser) {
      await fbSignOut(auth);
    }
    try {
      window.localStorage.removeItem('studyhub_offline_session');
    } catch {
      // Ignore
    }
    setIsOfflineGuest(false);
    setProfile(null);
    setActiveSection('dashboard');
  }, [firebaseUser]);

  // Profile update (uses profileRef so concurrent calls like logStudyActivity + awardXP never clobber fields)
  const updateUserProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      const current = profileRef.current;
      if (!current) return;
      const now = new Date().toISOString();
      const rawDept =
        patch.department !== undefined ? patch.department : current.department;
      const cleanDept =
        typeof rawDept === 'string' ? rawDept.trim().slice(0, 120) : undefined;

      const updated: UserProfile = {
        ...current,
        ...patch,
        displayName: (patch.displayName ?? current.displayName).slice(0, VALIDATION_LIMITS.displayNameMax),
        subjects: (patch.subjects ?? current.subjects).slice(0, VALIDATION_LIMITS.subjectsMax),
        ...(cleanDept !== undefined ? { department: cleanDept } : {}),
        updatedAt: now,
      };
      if (cleanDept === undefined) {
        delete updated.department;
      }
      profileRef.current = updated;
      setProfile(updated);
      await idbPut('profile', updated.uid, updated);

      if (canWriteCloud && firebaseUser) {
        const ref = doc(db, 'users', firebaseUser.uid);
        const stripUndefined = (obj: Record<string, unknown>) =>
          Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined));
        try {
          const exists = (await getDoc(ref)).exists();
          if (exists) {
            const { uid: _u, email: _e, createdAt: _c, ...allowedPatch } = updated;
            await updateDoc(ref, { ...stripUndefined(allowedPatch), updatedAt: serverTimestamp() });
          } else {
            await setDoc(ref, { ...stripUndefined(updated as unknown as Record<string, unknown>), createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
        }
      }
    },
    [canWriteCloud, firebaseUser]
  );

  const logStudyActivity = useCallback(
    async (source: StudyActivitySource, minutesDelta = 5) => {
      const currentProfile = profileRef.current;
      const uid = currentProfile?.uid ?? 'offline_scholar';
      const dateKey = formatLocalDateKey(new Date());
      const now = new Date().toISOString();
      const safeMinutes = Math.max(0, Math.min(480, Math.round(minutesDelta)));

      const existingEntry = activityLogs.find((l) => l.dateKey === dateKey && l.ownerId === uid);
      const mergedSources: StudyActivitySource[] = Array.from(
        new Set<StudyActivitySource>([...(existingEntry?.sources ?? []), source])
      ).slice(0, 10);

      const nextEntry: ActivityLogEntry = {
        id: dateKey,
        ownerId: uid,
        dateKey,
        minutesStudied: Math.min(1440, (existingEntry?.minutesStudied ?? 0) + safeMinutes),
        actionsCount: Math.min(1000, (existingEntry?.actionsCount ?? 0) + 1),
        sources: mergedSources,
        createdAt: existingEntry?.createdAt ?? now,
        updatedAt: now,
      };

      const nextLogs = [nextEntry, ...activityLogs.filter((l) => l.dateKey !== dateKey)].sort((a, b) =>
        b.dateKey.localeCompare(a.dateKey)
      );
      setActivityLogs(nextLogs);
      await idbPut('activityLogs', `${uid}::${dateKey}`, nextEntry);

      const nextStreak = calculateStudyStreak(nextLogs).currentStreak;
      if (profileRef.current && profileRef.current.streakDays !== nextStreak) {
        void updateUserProfile({ streakDays: nextStreak });
      }

      if (canWriteCloud && firebaseUser) {
        const ref = doc(db, 'users', firebaseUser.uid, 'activityLogs', dateKey);
        try {
          const snap = await getDoc(ref);
          if (snap.exists()) {
            await updateDoc(ref, {
              minutesStudied: nextEntry.minutesStudied,
              actionsCount: nextEntry.actionsCount,
              sources: nextEntry.sources,
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(ref, {
              id: dateKey,
              ownerId: firebaseUser.uid,
              dateKey,
              minutesStudied: nextEntry.minutesStudied,
              actionsCount: nextEntry.actionsCount,
              sources: nextEntry.sources,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${firebaseUser.uid}/activityLogs/${dateKey}`);
        }
      }
    },
    [activityLogs, canWriteCloud, firebaseUser, updateUserProfile]
  );

  // Keep profile.streakDays aligned with live Firestore activityLogs
  useEffect(() => {
    const current = profileRef.current;
    if (!current) return;
    if (activityLogs.length > 0 && current.streakDays !== streakSummary.currentStreak) {
      void updateUserProfile({ streakDays: streakSummary.currentStreak });
    }
  }, [activityLogs.length, streakSummary.currentStreak, updateUserProfile]);

  const awardXP = useCallback(
    async (delta: number, studyMinutesDelta = 0) => {
      const current = profileRef.current;
      if (!current) return;
      await updateUserProfile({
        xp: Math.max(0, current.xp + delta),
        todayMinutes: Math.min(1440, current.todayMinutes + studyMinutesDelta),
      });
    },
    [updateUserProfile]
  );

  const setLanguage = useCallback(
    async (language: LanguageCode) => {
      await updateUserProfile({ language });
    },
    [updateUserProfile]
  );

  const setTheme = useCallback(
    async (theme: ThemeMode) => {
      await updateUserProfile({ theme });
    },
    [updateUserProfile]
  );

  // Notes CRUD
  const saveNote = useCallback(
    async (input: Omit<SmartNote, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
      const uid = firebaseUser?.uid ?? profile?.uid ?? 'offline_scholar';
      const now = new Date().toISOString();
      const existingNote = input.id ? notes.find((n) => n.id === input.id) : undefined;
      const id = existingNote?.id ?? generateEntityId('note');
      const note: SmartNote = {
        id,
        ownerId: uid,
        title: input.title.trim().slice(0, VALIDATION_LIMITS.noteTitleMax) || 'Untitled Note',
        subject: input.subject.trim().slice(0, 80) || 'General',
        folder: input.folder.trim().slice(0, 80) || 'General',
        color: input.color,
        content: input.content.slice(0, VALIDATION_LIMITS.noteContentMax),
        sketchDataUrl: input.sketchDataUrl ? input.sketchDataUrl.slice(0, 195000) : '',
        pinned: Boolean(input.pinned),
        createdAt: existingNote?.createdAt ?? now,
        updatedAt: now,
      };
      setNotes((prev) => [note, ...prev.filter((n) => n.id !== id)]);
      await idbPut('notes', id, note);
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        await enqueueOfflineSync({ entity: 'note', operation: 'upsert', recordId: id });
        setPendingSyncCount((c) => c + 1);
      }

      if (canWriteCloud && firebaseUser) {
        const ref = doc(db, 'users', firebaseUser.uid, 'notes', id);
        let operation: OperationType = existingNote ? OperationType.UPDATE : OperationType.CREATE;
        try {
          const remoteExists = existingNote ? (await getDoc(ref)).exists() : false;
          if (remoteExists) {
            operation = OperationType.UPDATE;
            await updateDoc(ref, {
              title: note.title,
              subject: note.subject,
              folder: note.folder,
              color: note.color,
              content: note.content,
              sketchDataUrl: note.sketchDataUrl ?? '',
              pinned: Boolean(note.pinned),
              updatedAt: serverTimestamp(),
            });
          } else {
            operation = OperationType.CREATE;
            await setDoc(ref, {
              ...note,
              ownerId: firebaseUser.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, operation, `users/${firebaseUser.uid}/notes/${id}`);
        }
      }
      if (!existingNote) void awardXP(15);
      void logStudyActivity('note', existingNote ? 2 : 5);
      return note;
    },
    [profile?.uid, notes, canWriteCloud, firebaseUser, awardXP, logStudyActivity]
  );

  const deleteNote = useCallback(
    async (id: string) => {
      setNotes((prev) => prev.filter((n) => n.id !== id));
      await idbDelete('notes', id);
      if (canWriteCloud && firebaseUser) {
        try {
          await deleteDoc(doc(db, 'users', firebaseUser.uid, 'notes', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `users/${firebaseUser.uid}/notes/${id}`);
        }
      }
    },
    [canWriteCloud, firebaseUser]
  );

  // Flashcards CRUD
  const saveFlashcard = useCallback(
    async (input: Omit<Flashcard, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
      const uid = firebaseUser?.uid ?? profile?.uid ?? 'offline_scholar';
      const now = new Date().toISOString();
      const existingCard = input.id ? flashcards.find((c) => c.id === input.id) : undefined;
      const id = existingCard?.id ?? generateEntityId('fc');
      const card: Flashcard = {
        id,
        ownerId: uid,
        deck: input.deck.trim().slice(0, 100) || 'General Deck',
        subject: input.subject.trim().slice(0, 80) || 'General',
        front: input.front.trim().slice(0, VALIDATION_LIMITS.flashcardFrontMax) || 'Untitled Question',
        back: input.back.trim().slice(0, VALIDATION_LIMITS.flashcardBackMax) || 'Answer',
        easeFactor: Math.min(5, Math.max(1.3, Number(input.easeFactor) || 2.5)),
        intervalDays: Math.min(3650, Math.max(0, Number(input.intervalDays) || 0)),
        repetitions: Math.min(10000, Math.max(0, Number(input.repetitions) || 0)),
        nextReviewAt: Math.max(0, Number(input.nextReviewAt) || Date.now()),
        important: Boolean(input.important),
        createdAt: existingCard?.createdAt ?? now,
        updatedAt: now,
      };
      setFlashcards((prev) => [card, ...prev.filter((c) => c.id !== id)]);
      await idbPut('flashcards', id, card);
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        await enqueueOfflineSync({ entity: 'flashcard', operation: 'upsert', recordId: id });
        setPendingSyncCount((c) => c + 1);
      }

      if (canWriteCloud && firebaseUser) {
        const ref = doc(db, 'users', firebaseUser.uid, 'flashcards', id);
        let operation: OperationType = existingCard ? OperationType.UPDATE : OperationType.CREATE;
        try {
          const remoteExists = existingCard ? (await getDoc(ref)).exists() : false;
          if (remoteExists) {
            operation = OperationType.UPDATE;
            await updateDoc(ref, {
              deck: card.deck,
              subject: card.subject,
              front: card.front,
              back: card.back,
              easeFactor: card.easeFactor,
              intervalDays: card.intervalDays,
              repetitions: card.repetitions,
              nextReviewAt: card.nextReviewAt,
              important: Boolean(card.important),
              updatedAt: serverTimestamp(),
            });
          } else {
            operation = OperationType.CREATE;
            await setDoc(ref, {
              ...card,
              ownerId: firebaseUser.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, operation, `users/${firebaseUser.uid}/flashcards/${id}`);
        }
      }
      void logStudyActivity('flashcard', 2);
      return card;
    },
    [profile?.uid, flashcards, canWriteCloud, firebaseUser, logStudyActivity]
  );

  const deleteFlashcard = useCallback(
    async (id: string) => {
      setFlashcards((prev) => prev.filter((c) => c.id !== id));
      await idbDelete('flashcards', id);
      if (canWriteCloud && firebaseUser) {
        try {
          await deleteDoc(doc(db, 'users', firebaseUser.uid, 'flashcards', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `users/${firebaseUser.uid}/flashcards/${id}`);
        }
      }
    },
    [canWriteCloud, firebaseUser]
  );

  // Mind Maps CRUD
  const saveMindMap = useCallback(
    async (input: Omit<MindMap, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
      const uid = firebaseUser?.uid ?? profile?.uid ?? 'offline_scholar';
      const now = new Date().toISOString();
      const existing = input.id ? mindMaps.find((m) => m.id === input.id) : undefined;
      const id = existing?.id ?? generateEntityId('mm');
      const mapObj: MindMap = {
        id,
        ownerId: uid,
        title: input.title.trim().slice(0, 140) || 'Untitled Mind Map',
        subject: input.subject.trim().slice(0, 80) || 'General',
        nodes: input.nodes.slice(0, 50),
        edges: input.edges.slice(0, 80),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      setMindMaps((prev) => [mapObj, ...prev.filter((m) => m.id !== id)]);
      await idbPut('mindmaps', id, mapObj);

      if (canWriteCloud && firebaseUser) {
        const ref = doc(db, 'users', firebaseUser.uid, 'mindmaps', id);
        let operation: OperationType = existing ? OperationType.UPDATE : OperationType.CREATE;
        try {
          const remoteExists = existing ? (await getDoc(ref)).exists() : false;
          if (remoteExists) {
            operation = OperationType.UPDATE;
            await updateDoc(ref, {
              title: mapObj.title,
              subject: mapObj.subject,
              nodes: mapObj.nodes,
              edges: mapObj.edges,
              updatedAt: serverTimestamp(),
            });
          } else {
            operation = OperationType.CREATE;
            await setDoc(ref, {
              ...mapObj,
              ownerId: firebaseUser.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, operation, `users/${firebaseUser.uid}/mindmaps/${id}`);
        }
      }
      if (!existing) void awardXP(20);
      void logStudyActivity('mindmap', 4);
      return mapObj;
    },
    [profile?.uid, mindMaps, canWriteCloud, firebaseUser, awardXP, logStudyActivity]
  );

  const deleteMindMap = useCallback(
    async (id: string) => {
      setMindMaps((prev) => prev.filter((m) => m.id !== id));
      await idbDelete('mindmaps', id);
      if (canWriteCloud && firebaseUser) {
        try {
          await deleteDoc(doc(db, 'users', firebaseUser.uid, 'mindmaps', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `users/${firebaseUser.uid}/mindmaps/${id}`);
        }
      }
    },
    [canWriteCloud, firebaseUser]
  );

  // Study Planner Tasks CRUD
  const saveTask = useCallback(
    async (input: Omit<StudyTask, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
      const uid = firebaseUser?.uid ?? profile?.uid ?? 'offline_scholar';
      const now = new Date().toISOString();
      const existing = input.id ? tasks.find((t) => t.id === input.id) : undefined;
      const id = existing?.id ?? generateEntityId('task');
      const task: StudyTask = {
        id,
        ownerId: uid,
        title: input.title.trim().slice(0, VALIDATION_LIMITS.taskTitleMax) || 'Study Task',
        subject: input.subject.trim().slice(0, 80) || 'General',
        dayOfWeek: input.dayOfWeek,
        startTime: input.startTime.slice(0, 20),
        dueDate: input.dueDate.slice(0, 30),
        priority: input.priority,
        completed: Boolean(input.completed),
        reminderEnabled: Boolean(input.reminderEnabled),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      setTasks((prev) => [task, ...prev.filter((t) => t.id !== id)]);
      await idbPut('planner', id, task);

      if (canWriteCloud && firebaseUser) {
        const ref = doc(db, 'users', firebaseUser.uid, 'planner', id);
        let operation: OperationType = existing ? OperationType.UPDATE : OperationType.CREATE;
        try {
          const remoteExists = existing ? (await getDoc(ref)).exists() : false;
          if (remoteExists) {
            operation = OperationType.UPDATE;
            await updateDoc(ref, {
              title: task.title,
              subject: task.subject,
              dayOfWeek: task.dayOfWeek,
              startTime: task.startTime,
              dueDate: task.dueDate,
              priority: task.priority,
              completed: task.completed,
              reminderEnabled: task.reminderEnabled,
              updatedAt: serverTimestamp(),
            });
          } else {
            operation = OperationType.CREATE;
            await setDoc(ref, {
              ...task,
              ownerId: firebaseUser.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, operation, `users/${firebaseUser.uid}/planner/${id}`);
        }
      }
      if (!existing || (!existing.completed && task.completed)) {
        void awardXP(task.completed ? 20 : 5);
        if (task.completed) void logStudyActivity('task', 5);
      }
      return task;
    },
    [profile?.uid, tasks, canWriteCloud, firebaseUser, awardXP, logStudyActivity]
  );

  const deleteTask = useCallback(
    async (id: string) => {
      setTasks((prev) => prev.filter((t) => t.id !== id));
      await idbDelete('planner', id);
      if (canWriteCloud && firebaseUser) {
        try {
          await deleteDoc(doc(db, 'users', firebaseUser.uid, 'planner', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `users/${firebaseUser.uid}/planner/${id}`);
        }
      }
    },
    [canWriteCloud, firebaseUser]
  );

  // Quiz results
  const recordQuizResult = useCallback(
    async (input: Omit<QuizResult, 'id' | 'ownerId' | 'createdAt'>) => {
      const uid = profile?.uid ?? 'offline_scholar';
      const id = generateEntityId('quiz');
      const now = new Date().toISOString();
      const record: QuizResult = {
        id,
        ownerId: uid,
        title: input.title.slice(0, 160),
        subject: input.subject.slice(0, 80),
        score: input.score,
        total: Math.max(1, input.total),
        durationSec: Math.max(0, input.durationSec),
        weakTopics: input.weakTopics.slice(0, 20),
        createdAt: now,
      };
      setQuizzes((prev) => [record, ...prev]);
      await idbPut('quizzes', id, record);

      if (canWriteCloud && firebaseUser) {
        try {
          await setDoc(doc(db, 'users', firebaseUser.uid, 'quizzes', id), {
            ...record,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `users/${firebaseUser.uid}/quizzes/${id}`);
        }
      }
      const earnedXp = 25 + record.score * 5;
      const mins = Math.max(1, Math.round(record.durationSec / 60));
      void awardXP(earnedXp, mins);
      void logStudyActivity('quiz', mins);
      return record;
    },
    [profile?.uid, canWriteCloud, firebaseUser, awardXP, logStudyActivity]
  );

  // Focus sessions
  const recordFocusSession = useCallback(
    async (input: Omit<FocusSession, 'id' | 'ownerId' | 'createdAt'>) => {
      const uid = profile?.uid ?? 'offline_scholar';
      const id = generateEntityId('focus');
      const now = new Date().toISOString();
      const record: FocusSession = {
        id,
        ownerId: uid,
        mode: input.mode,
        subject: input.subject.slice(0, 80) || 'Deep Focus',
        durationMin: Math.max(1, Math.min(480, Math.round(input.durationMin))),
        createdAt: now,
      };
      setFocusSessions((prev) => [record, ...prev]);
      await idbPut('sessions', id, record);

      if (canWriteCloud && firebaseUser) {
        try {
          await setDoc(doc(db, 'users', firebaseUser.uid, 'sessions', id), {
            ...record,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `users/${firebaseUser.uid}/sessions/${id}`);
        }
      }
      if (record.mode !== 'break') {
        void awardXP(Math.min(60, record.durationMin * 2), record.durationMin);
        void logStudyActivity('focus', record.durationMin);
      }
      return record;
    },
    [profile?.uid, canWriteCloud, firebaseUser, awardXP, logStudyActivity]
  );

  // Library helpers
  const toggleBookmarkResource = useCallback(
    async (resourceId: string) => {
      if (!profile) return;
      const exists = profile.bookmarkedResources.includes(resourceId);
      const next = exists
        ? profile.bookmarkedResources.filter((id) => id !== resourceId)
        : [resourceId, ...profile.bookmarkedResources].slice(0, 100);
      await updateUserProfile({ bookmarkedResources: next });
    },
    [profile, updateUserProfile]
  );

  const markResourceRead = useCallback(
    async (resourceId: string) => {
      if (!profile) return;
      const next = [resourceId, ...profile.recentResources.filter((id) => id !== resourceId)].slice(0, 20);
      await updateUserProfile({ recentResources: next });
      void logStudyActivity('library', 3);
    },
    [profile, updateUserProfile, logStudyActivity]
  );

  const toggleDownloadOffline = useCallback(async (resource: LibraryResource) => {
    const existing = await idbGet('downloads', resource.id);
    if (existing) {
      await idbDelete('downloads', resource.id);
      setDownloadedResourceIds((prev) => prev.filter((id) => id !== resource.id));
      return false;
    }
    await idbPut('downloads', resource.id, resource);
    setDownloadedResourceIds((prev) => [...new Set([...prev, resource.id])]);
    return true;
  }, []);

  const downloadAllResourcesOffline = useCallback(async () => {
    for (const resource of libraryResources) {
      await idbPut('downloads', resource.id, resource);
    }
    const allIds = libraryResources.map((r) => r.id);
    setDownloadedResourceIds(allIds);
    return allIds.length;
  }, [libraryResources]);

  const clearOfflineCache = useCallback(async () => {
    await idbClearAll();
    setDownloadedResourceIds([]);
  }, []);

  // Community actions
  const createCommunityPost = useCallback(
    async (input: { title: string; body: string; subject: string; groupName: string }) => {
      const uid = profile?.uid ?? 'offline_scholar';
      const authorName = profile?.displayName ?? 'Learner';
      const id = canWriteCloud ? generateEntityId('post') : generateEntityId('post_local');
      const now = new Date().toISOString();
      const post: CommunityPost = {
        id,
        authorId: uid,
        authorName: authorName.slice(0, 100),
        title: input.title.trim().slice(0, VALIDATION_LIMITS.postTitleMax),
        body: input.body.trim().slice(0, VALIDATION_LIMITS.postBodyMax),
        subject: input.subject.trim().slice(0, 80) || 'General',
        groupName: input.groupName.trim().slice(0, 80) || 'Universal Study Circle',
        upvotes: 0,
        commentCount: 0,
        reported: false,
        status: 'open',
        createdAt: now,
        updatedAt: now,
      };
      setCommunityPosts((prev) => [post, ...prev]);
      await idbPut('community', id, post);

      if (canWriteCloud && firebaseUser) {
        try {
          await setDoc(doc(db, 'community', id), {
            ...post,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `community/${id}`);
        }
      }
      void awardXP(15);
    },
    [profile, canWriteCloud, firebaseUser, awardXP]
  );

  const upvoteCommunityPost = useCallback(
    async (postId: string) => {
      const target = communityPosts.find((p) => p.id === postId);
      if (!target) return;
      const updated = { ...target, upvotes: target.upvotes + 1, updatedAt: new Date().toISOString() };
      setCommunityPosts((prev) => prev.map((p) => (p.id === postId ? updated : p)));
      await idbPut('community', postId, updated);

      if (canWriteCloud && !postId.startsWith('post_starter_') && !postId.startsWith('post_local_')) {
        try {
          await updateDoc(doc(db, 'community', postId), {
            upvotes: target.upvotes + 1,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `community/${postId}`);
        }
      }
    },
    [communityPosts, canWriteCloud]
  );

  const reportCommunityPost = useCallback(
    async (postId: string) => {
      const target = communityPosts.find((p) => p.id === postId);
      if (!target) return;
      const updated = { ...target, reported: true, updatedAt: new Date().toISOString() };
      setCommunityPosts((prev) => prev.map((p) => (p.id === postId ? updated : p)));
      await idbPut('community', postId, updated);

      if (canWriteCloud && !postId.startsWith('post_starter_') && !postId.startsWith('post_local_')) {
        try {
          await updateDoc(doc(db, 'community', postId), {
            reported: true,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `community/${postId}`);
        }
      }
    },
    [communityPosts, canWriteCloud]
  );

  const addCommunityComment = useCallback(
    async (postId: string, body: string) => {
      const uid = profile?.uid ?? 'offline_scholar';
      const authorName = profile?.displayName ?? 'Learner';
      const commentId = generateEntityId('cmt');
      const now = new Date().toISOString();
      const comment: CommunityComment = {
        id: commentId,
        postId,
        authorId: uid,
        authorName: authorName.slice(0, 100),
        body: body.trim().slice(0, 2000),
        createdAt: now,
      };
      setCommentsByPost((prev) => ({
        ...prev,
        [postId]: [...(prev[postId] ?? []), comment],
      }));
      const target = communityPosts.find((p) => p.id === postId);
      if (target) {
        const nextPost = { ...target, commentCount: target.commentCount + 1, updatedAt: now };
        setCommunityPosts((prev) => prev.map((p) => (p.id === postId ? nextPost : p)));
        await idbPut('community', postId, nextPost);
      }

      if (canWriteCloud && !postId.startsWith('post_starter_') && !postId.startsWith('post_local_') && target) {
        try {
          const batch = writeBatch(db);
          batch.set(doc(db, 'community', postId, 'comments', commentId), {
            ...comment,
            createdAt: serverTimestamp(),
          });
          batch.update(doc(db, 'community', postId), {
            commentCount: target.commentCount + 1,
            updatedAt: serverTimestamp(),
          });
          await batch.commit();
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `community/${postId}/comments/${commentId}`);
        }
      }
      void awardXP(10);
    },
    [profile, communityPosts, canWriteCloud, awardXP]
  );

  const loadCommentsForPost = useCallback(
    (postId: string) => {
      if (!canWriteCloud || postId.startsWith('post_starter_') || postId.startsWith('post_local_')) {
        return () => {};
      }
      return onSnapshot(
        query(collection(db, 'community', postId, 'comments'), where('postId', '==', postId)),
        (snap) => {
          const list: CommunityComment[] = snap.docs.map((d) => {
            const raw = d.data();
            return {
              ...(raw as CommunityComment),
              id: d.id,
              createdAt: tsToIso(raw.createdAt),
            };
          });
          list.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
          setCommentsByPost((prev) => ({ ...prev, [postId]: list }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, `community/${postId}/comments`)
      );
    },
    [canWriteCloud]
  );

  // Admin actions
  const publishLibraryResource = useCallback(
    async (input: Omit<LibraryResource, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>) => {
      if (!isAdmin) return;
      const id = generateEntityId('lib');
      const now = new Date().toISOString();
      const resource: LibraryResource = {
        ...input,
        id,
        createdBy: profile?.uid ?? 'admin',
        createdAt: now,
        updatedAt: now,
      };
      setFirestoreLibrary((prev) => [resource, ...prev]);

      if (canWriteCloud && firebaseUser) {
        try {
          await setDoc(doc(db, 'library', id), {
            ...resource,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `library/${id}`);
        }
      }
    },
    [isAdmin, profile?.uid, canWriteCloud, firebaseUser]
  );

  const moderateCommunityPost = useCallback(
    async (postId: string, action: 'resolve' | 'hide' | 'restore' | 'delete') => {
      if (!isAdmin) return;
      if (action === 'delete') {
        setCommunityPosts((prev) => prev.filter((p) => p.id !== postId));
        await idbDelete('community', postId);
        if (canWriteCloud && !postId.startsWith('post_starter_') && !postId.startsWith('post_local_')) {
          try {
            await deleteDoc(doc(db, 'community', postId));
          } catch (err) {
            handleFirestoreError(err, OperationType.DELETE, `community/${postId}`);
          }
        }
        return;
      }
      const nextStatus = action === 'hide' ? 'hidden' : action === 'resolve' ? 'resolved' : 'open';
      const nextReported = action === 'restore' || action === 'resolve' ? false : undefined;
      setCommunityPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, status: nextStatus, reported: nextReported ?? p.reported, updatedAt: new Date().toISOString() }
            : p
        )
      );
      if (canWriteCloud && !postId.startsWith('post_starter_') && !postId.startsWith('post_local_')) {
        try {
          await updateDoc(doc(db, 'community', postId), {
            status: nextStatus,
            reported: nextReported ?? false,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `community/${postId}`);
        }
      }
    },
    [isAdmin, canWriteCloud]
  );

  const updateAdminConfig = useCallback(
    async (patch: Partial<AdminConfig>) => {
      if (!isAdmin) return;
      const updated: AdminConfig = {
        ...adminConfig,
        ...patch,
        id: 'platform',
        updatedAt: new Date().toISOString(),
      };
      setAdminConfig(updated);
      await idbPut('adminConfig', 'platform', updated);

      if (canWriteCloud) {
        try {
          await setDoc(doc(db, 'adminConfig', 'platform'), {
            ...updated,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, 'adminConfig/platform');
        }
      }
    },
    [isAdmin, adminConfig, canWriteCloud]
  );

  const value = useMemo<StudyHubContextValue>(
    () => ({
      authReady,
      firebaseUser,
      isOfflineGuest,
      isAdmin,
      profile,
      activeSection,
      setActiveSection,
      selectedNoteId,
      openNoteById,
      clearSelectedNoteId,
      selectedLibraryTarget,
      openLibraryTopic,
      clearSelectedLibraryTarget,
      showOnboarding,
      setShowOnboarding,
      notes,
      flashcards,
      mindMaps,
      tasks,
      quizzes,
      focusSessions,
      activityLogs,
      streakSummary,
      libraryResources,
      downloadedResourceIds,
      communityPosts,
      commentsByPost,
      adminConfig,
      adminUsers,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      sendPasswordReset,
      enterOfflineWorkspace,
      logout,
      updateUserProfile,
      awardXP,
      logStudyActivity,
      setLanguage,
      setTheme,
      saveNote,
      deleteNote,
      saveFlashcard,
      deleteFlashcard,
      saveMindMap,
      deleteMindMap,
      saveTask,
      deleteTask,
      recordQuizResult,
      recordFocusSession,
      toggleBookmarkResource,
      markResourceRead,
      toggleDownloadOffline,
      downloadAllResourcesOffline,
      clearOfflineCache,
      pendingSyncCount,
      lastSyncedAt,
      exportWorkspaceBackup,
      importWorkspaceBackup,
      flushOfflineSyncQueue,
      createCommunityPost,
      upvoteCommunityPost,
      reportCommunityPost,
      addCommunityComment,
      loadCommentsForPost,
      publishLibraryResource,
      moderateCommunityPost,
      updateAdminConfig,
    }),
    [
      authReady,
      firebaseUser,
      isOfflineGuest,
      isAdmin,
      profile,
      activeSection,
      selectedNoteId,
      openNoteById,
      clearSelectedNoteId,
      selectedLibraryTarget,
      openLibraryTopic,
      clearSelectedLibraryTarget,
      showOnboarding,
      notes,
      flashcards,
      mindMaps,
      tasks,
      quizzes,
      focusSessions,
      activityLogs,
      streakSummary,
      libraryResources,
      downloadedResourceIds,
      communityPosts,
      commentsByPost,
      adminConfig,
      adminUsers,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      sendPasswordReset,
      enterOfflineWorkspace,
      logout,
      updateUserProfile,
      awardXP,
      logStudyActivity,
      setLanguage,
      setTheme,
      saveNote,
      deleteNote,
      saveFlashcard,
      deleteFlashcard,
      saveMindMap,
      deleteMindMap,
      saveTask,
      deleteTask,
      recordQuizResult,
      recordFocusSession,
      toggleBookmarkResource,
      markResourceRead,
      toggleDownloadOffline,
      downloadAllResourcesOffline,
      clearOfflineCache,
      pendingSyncCount,
      lastSyncedAt,
      exportWorkspaceBackup,
      importWorkspaceBackup,
      flushOfflineSyncQueue,
      createCommunityPost,
      upvoteCommunityPost,
      reportCommunityPost,
      addCommunityComment,
      loadCommentsForPost,
      publishLibraryResource,
      moderateCommunityPost,
      updateAdminConfig,
    ]
  );

  // Ensure taxonomy import is retained for consumers
  void EDUCATION_TAXONOMIES;

  return <StudyHubContext.Provider value={value}>{children}</StudyHubContext.Provider>;
};

export function useStudyHub() {
  const ctx = useContext(StudyHubContext);
  if (!ctx) throw new Error('useStudyHub must be used within StudyHubProvider');
  return ctx;
}
