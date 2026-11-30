export type EducationCategory =
  | 'school'
  | 'college'
  | 'university'
  | 'madrasa'
  | 'diploma'
  | 'other';

export type LanguageCode = 'en' | 'bn';
export type ThemeMode = 'light' | 'dark';
export type NoteColor = 'purple' | 'blue' | 'emerald' | 'orange' | 'cyan' | 'pink' | 'amber';
export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export type NavSection =
  | 'dashboard'
  | 'govt-services'
  | 'ai-teacher'
  | 'notes'
  | 'flashcards'
  | 'mindmap'
  | 'exams'
  | 'planner'
  | 'focus'
  | 'library'
  | 'community'
  | 'career'
  | 'progress'
  | 'settings'
  | 'admin';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  educationCategory: EducationCategory;
  level: string;
  board: string;
  groupOrDepartment: string;
  department?: string;
  semesterOrYear: string;
  subjects: string[];
  onboardingCompleted: boolean;
  language: LanguageCode;
  theme: ThemeMode;
  xp: number;
  streakDays: number;
  dailyGoalMinutes: number;
  todayMinutes: number;
  badges: string[];
  bookmarkedResources: string[];
  recentResources: string[];
  notificationsEnabled: boolean;
  privacyPublicProfile: boolean;
  aiDetailLevel: 'concise' | 'balanced' | 'deep';
  reducedMotion: boolean;
  fontScale: 'normal' | 'large';
  createdAt: string;
  updatedAt: string;
}

export interface SmartNote {
  id: string;
  ownerId: string;
  title: string;
  subject: string;
  folder: string;
  color: NoteColor;
  content: string;
  sketchDataUrl?: string;
  pinned?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Flashcard {
  id: string;
  ownerId: string;
  deck: string;
  subject: string;
  front: string;
  back: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: number; // epoch ms
  important?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MindMapNode {
  id: string;
  label: string;
  x: number;
  y: number;
  color: string;
  isRoot?: boolean;
}

export interface MindMapEdge {
  id: string;
  from: string;
  to: string;
}

export interface MindMap {
  id: string;
  ownerId: string;
  title: string;
  subject: string;
  nodes: MindMapNode[];
  edges: MindMapEdge[];
  createdAt: string;
  updatedAt: string;
}

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface StudyTask {
  id: string;
  ownerId: string;
  title: string;
  subject: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  dueDate: string;
  priority: TaskPriority;
  completed: boolean;
  reminderEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface QuizResult {
  id: string;
  ownerId: string;
  title: string;
  subject: string;
  score: number;
  total: number;
  durationSec: number;
  weakTopics: string[];
  createdAt: string;
}

export interface FocusSession {
  id: string;
  ownerId: string;
  mode: 'pomodoro' | 'stopwatch' | 'break';
  subject: string;
  durationMin: number;
  createdAt: string;
}

export type StudyActivitySource =
  | 'login'
  | 'note'
  | 'flashcard'
  | 'quiz'
  | 'focus'
  | 'task'
  | 'mindmap'
  | 'library'
  | 'challenge'
  | 'checkin';

export interface ActivityLogEntry {
  id: string; // YYYY-MM-DD
  ownerId: string;
  dateKey: string; // YYYY-MM-DD
  minutesStudied: number;
  actionsCount: number;
  sources: StudyActivitySource[];
  createdAt: string;
  updatedAt: string;
}

export interface LibraryChapter {
  title: string;
  summary: string;
  content: string;
}

export interface LibraryResource {
  id: string;
  title: string;
  author: string;
  subject: string;
  educationCategory: EducationCategory;
  level: string;
  resourceType: 'book' | 'notes' | 'pdf-guide';
  language: 'en' | 'bn' | 'bilingual';
  description: string;
  chapters: LibraryChapter[];
  published: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  title: string;
  body: string;
  subject: string;
  groupName: string;
  upvotes: number;
  commentCount: number;
  reported: boolean;
  status: 'open' | 'resolved' | 'hidden';
  createdAt: string;
  updatedAt: string;
}

export interface CommunityComment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export interface AdminConfig {
  id: string;
  aiDailyLimitPerUser: number;
  aiModelName: string;
  announcement: string;
  customSubjects: string[];
  maintenanceMode: boolean;
  updatedAt: string;
}

export interface CareerTrack {
  id: string;
  title: string;
  titleBn: string;
  field: string;
  educationPaths: EducationCategory[];
  summary: string;
  coreSubjects: string[];
  keySkills: string[];
  roadmap: { stage: string; milestone: string; duration: string }[];
  recommendedResourceIds: string[];
}
