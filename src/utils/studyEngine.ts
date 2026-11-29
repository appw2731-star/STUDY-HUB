import type {
  EducationCategory,
  Flashcard,
  QuizResult,
  FocusSession,
  MindMapNode,
  MindMapEdge,
  StudyTask,
  NoteColor,
  NavSection,
  SmartNote,
  LibraryResource,
} from '../types/study';

export interface EducationTaxonomy {
  id: EducationCategory;
  labelEn: string;
  labelBn: string;
  subtitleEn: string;
  levels: string[];
  boards: string[];
  groups: string[];
  semesters: string[];
  defaultSubjects: string[];
  departmentSubjects?: Record<string, string[]>;
}

export const EDUCATION_TAXONOMIES: Record<EducationCategory, EducationTaxonomy> = {
  school: {
    id: 'school',
    labelEn: 'School',
    labelBn: 'স্কুল',
    subtitleEn: 'High School & Secondary (Classes 6–10)',
    levels: ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10 / SSC'],
    boards: ['National Curriculum (NCTB)', 'English Version / O-Level'],
    groups: ['General', 'Science', 'Business Studies', 'Humanities'],
    semesters: ['Term 1', 'Term 2', 'Annual / Board Exam'],
    defaultSubjects: ['Mathematics', 'General Science', 'Physics', 'English', 'Bengali', 'ICT'],
  },
  college: {
    id: 'college',
    labelEn: 'College',
    labelBn: 'কলেজ',
    subtitleEn: 'Higher Secondary (HSC / A-Level)',
    levels: ['HSC 1st Year (Class 11)', 'HSC 2nd Year (Class 12)', 'Admission Prep'],
    boards: ['National Higher Secondary Board', 'Cambridge / Edexcel'],
    groups: ['Science', 'Business Studies', 'Humanities'],
    semesters: ['1st Year', '2nd Year', 'Board Exam'],
    defaultSubjects: ['Higher Mathematics', 'Physics', 'Chemistry', 'Biology', 'ICT', 'English'],
  },
  university: {
    id: 'university',
    labelEn: 'University',
    labelBn: 'বিশ্ববিদ্যালয়',
    subtitleEn: 'Undergraduate, Honours & Masters',
    levels: ['Undergraduate (BSc / BA / BBA)', 'Honours', 'Masters (MSc / MA / MBA)'],
    boards: ['Public University', 'Private University', 'National University'],
    groups: ['Computer Science & Engineering', 'Electrical & Mechanical', 'Business & Economics', 'Arts & Social Sciences'],
    semesters: ['Semester 1', 'Semester 2', 'Semester 3', 'Semester 4', 'Final Year'],
    defaultSubjects: ['Data Structures & Algorithms', 'Calculus & Linear Algebra', 'Statistics', 'English', 'Research Methodology'],
  },
  madrasa: {
    id: 'madrasa',
    labelEn: 'Madrasa',
    labelBn: 'মাদ্রাসা',
    subtitleEn: 'Alia & Qawmi (Dakhil, Alim, Fazil, Kamil)',
    levels: ['Dakhil', 'Alim', 'Fazil', 'Kamil'],
    boards: ['Madrasa Education Board', 'Befaq / Qawmi Board'],
    groups: ['General / Islamic Studies', 'Science', 'Muzabbid / Hifz'],
    semesters: ['1st Year', '2nd Year', 'Final Year'],
    defaultSubjects: ['Quran Majid & Tajweed', 'Al-Hadith', 'Al-Fiqh & Usul', 'Arabic Grammar (Nahw & Sarf)', 'Mathematics', 'English'],
  },
  diploma: {
    id: 'diploma',
    labelEn: 'Diploma',
    labelBn: 'ডিপ্লোমা',
    subtitleEn: 'Polytechnic Engineering (Power, Computer, Electrical, Civil, Mechanical)',
    levels: ['Diploma in Engineering'],
    boards: ['Technical Education Board (BTEB)', 'Polytechnic Institute'],
    groups: [
      'Power Technology',
      'Computer Technology',
      'Electrical Technology',
      'Civil Technology',
      'Mechanical Technology',
    ],
    semesters: [
      '1st Semester',
      '2nd Semester',
      '3rd Semester',
      '4th Semester',
      '5th Semester',
      '6th Semester',
      '7th Semester',
      '8th Semester',
    ],
    defaultSubjects: [
      'Power Engineering Fundamentals',
      'Thermodynamics & Heat Engines',
      'Automobile & IC Engines',
      'Power Plant Engineering',
      'Fluid Mechanics & Hydraulics',
      'Engineering Drawing',
      'Applied Mathematics',
    ],
    departmentSubjects: {
      'Power Technology': [
        'Power Engineering Fundamentals',
        'Thermodynamics & Heat Engines',
        'Automobile & IC Engines',
        'Power Plant Engineering',
        'Fluid Mechanics & Hydraulics',
        'Refrigeration & Air Conditioning',
        'Electrical Machines',
        'Engineering Drawing',
      ],
      'Computer Technology': [
        'Programming Fundamentals',
        'Data Structures & Algorithms',
        'Digital Logic',
        'Database Management',
        'Web Development',
        'Applied Mathematics',
      ],
      'Electrical Technology': [
        'Electrical Circuits',
        'Basic Electronics',
        'Electrical Machines',
        'Power Generation & Transmission',
        'Engineering Drawing',
        'Applied Mathematics',
      ],
      'Civil Technology': [
        'Engineering Drawing',
        'Surveying',
        'Structural Mechanics',
        'Construction Materials',
        'Fluid Mechanics',
        'Applied Mathematics',
      ],
      'Mechanical Technology': [
        'Thermodynamics',
        'Workshop Practice',
        'Machine Shop Practice',
        'Fluid Mechanics',
        'Engineering Drawing',
        'Applied Mathematics',
      ],
    },
  },
  other: {
    id: 'other',
    labelEn: 'Independent Learner',
    labelBn: 'স্বাধীন শিক্ষার্থী',
    subtitleEn: 'Job Prep, Skills & Self-Paced Learning',
    levels: ['Beginner', 'Intermediate', 'Job & Competitive Exam'],
    boards: ['Self-Directed', 'Job & BCS Prep'],
    groups: ['Software & IT', 'Languages (English / Arabic / Bengali)', 'General Knowledge'],
    semesters: ['30-Day Sprint', '90-Day Track', 'Ongoing Mastery'],
    defaultSubjects: ['Critical Thinking', 'English Communication', 'Software Engineering', 'General Knowledge'],
  },
};

export function getSuggestedSubjectsForStream(
  category: EducationCategory,
  groupOrDepartment?: string
): string[] {
  const tax = EDUCATION_TAXONOMIES[category];
  if (groupOrDepartment && tax.departmentSubjects?.[groupOrDepartment]) {
    return tax.departmentSubjects[groupOrDepartment];
  }
  return tax.defaultSubjects;
}

// Synchronized validation constants with firebase-blueprint.json
export const VALIDATION_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  displayNameMax: 100,
  noteTitleMax: 160,
  noteContentMax: 30000,
  flashcardFrontMax: 1000,
  flashcardBackMax: 2000,
  taskTitleMax: 180,
  postTitleMin: 3,
  postTitleMax: 180,
  postBodyMin: 5,
  postBodyMax: 5000,
  subjectsMax: 20,
} as const;

export function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
  return cleaned || `id_${Date.now()}`;
}

export function generateEntityId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return sanitizeId(`${prefix}_${Date.now()}_${rand}`);
}

/**
 * Spaced Repetition SM-2 Algorithm for Smart Flashcards & Smart Revision.
 * quality: 1 (Again), 3 (Hard), 4 (Good), 5 (Easy)
 */
export function calculateNextReview(
  card: Pick<Flashcard, 'easeFactor' | 'intervalDays' | 'repetitions'>,
  quality: 1 | 3 | 4 | 5,
  nowMs: number = Date.now()
): { easeFactor: number; intervalDays: number; repetitions: number; nextReviewAt: number } {
  let { easeFactor, intervalDays, repetitions } = card;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.round(intervalDays * easeFactor);
    }
    repetitions += 1;
  }

  easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (easeFactor < 1.3) easeFactor = 1.3;
  if (easeFactor > 5.0) easeFactor = 5.0;
  easeFactor = Math.round(easeFactor * 100) / 100;

  const dayMs = 24 * 60 * 60 * 1000;
  const nextReviewAt = nowMs + intervalDays * dayMs;

  return { easeFactor, intervalDays, repetitions, nextReviewAt };
}

/**
 * XP & Level progression rewarding consistent study milestones.
 */
export function calculateXPProgress(xp: number): {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
} {
  const safeXp = Math.max(0, Math.floor(xp));
  const xpPerLevel = 250;
  const level = Math.floor(safeXp / xpPerLevel) + 1;
  const currentLevelXp = safeXp % xpPerLevel;
  const progressPercent = Math.min(100, Math.round((currentLevelXp / xpPerLevel) * 100));

  const titles = [
    'Curious Seeker',
    'Focused Scholar',
    'Knowledge Builder',
    'Concept Explorer',
    'Polymath Apprentice',
    'Master Thinker',
    'Universal Luminary',
  ];
  const title = titles[Math.min(titles.length - 1, Math.floor((level - 1) / 2))];

  return {
    level,
    title,
    currentLevelXp,
    nextLevelXp: xpPerLevel,
    progressPercent,
  };
}

export interface BadgeInfo {
  id: string;
  name: string;
  description: string;
  unlocked: boolean;
}

export function evaluateBadges(metrics: {
  notesCount: number;
  flashcardsReviewed: number;
  quizzesCompleted: number;
  focusMinutes: number;
  streakDays: number;
}): BadgeInfo[] {
  return [
    {
      id: 'first-spark',
      name: 'First Spark',
      description: 'Create your first smart study note',
      unlocked: metrics.notesCount >= 1,
    },
    {
      id: 'memory-architect',
      name: 'Memory Architect',
      description: 'Review at least 5 flashcards using spaced repetition',
      unlocked: metrics.flashcardsReviewed >= 5,
    },
    {
      id: 'exam-ready',
      name: 'Exam Ready',
      description: 'Complete an AI-graded quiz or practice exam',
      unlocked: metrics.quizzesCompleted >= 1,
    },
    {
      id: 'deep-focus',
      name: 'Deep Focus',
      description: 'Accumulate 25+ minutes in Focus Zone',
      unlocked: metrics.focusMinutes >= 25,
    },
    {
      id: 'consistent-learner',
      name: 'Consistent Learner',
      description: 'Maintain a 3-day balanced learning streak',
      unlocked: metrics.streakDays >= 3,
    },
    {
      id: 'note-collector',
      name: 'Archivist',
      description: 'Organize 5 or more notes across subjects',
      unlocked: metrics.notesCount >= 5,
    },
  ];
}

/**
 * Extracts ranked weak topics from past quiz attempts for Smart Revision.
 */
export function computeWeakTopics(quizzes: QuizResult[]): { topic: string; subject: string; misses: number }[] {
  const tally = new Map<string, { topic: string; subject: string; misses: number }>();
  for (const quiz of quizzes) {
    for (const topic of quiz.weakTopics) {
      const key = `${quiz.subject}::${topic.toLowerCase()}`;
      const existing = tally.get(key);
      if (existing) {
        existing.misses += 1;
      } else {
        tally.set(key, { topic, subject: quiz.subject, misses: 1 });
      }
    }
  }
  return Array.from(tally.values()).sort((a, b) => b.misses - a.misses);
}

export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function calculateStudyMinutes(sessions: FocusSession[]): number {
  return sessions
    .filter((s) => s.mode !== 'break')
    .reduce((sum, s) => sum + Math.max(0, s.durationMin), 0);
}

/**
 * Converts AI Mind Map tree output into a balanced radial SVG layout.
 */
export function buildRadialMindMapLayout(
  rootTitle: string,
  branches: { label: string; children: string[] }[]
): { nodes: MindMapNode[]; edges: MindMapEdge[] } {
  const palette = ['#7C3AED', '#0284C7', '#059669', '#EA580C', '#DB2777', '#0891B2'];
  const centerX = 440;
  const centerY = 260;

  const nodes: MindMapNode[] = [
    {
      id: 'root',
      label: rootTitle.slice(0, 60),
      x: centerX,
      y: centerY,
      color: '#4F46E5',
      isRoot: true,
    },
  ];
  const edges: MindMapEdge[] = [];

  const branchCount = Math.max(1, branches.length);
  branches.slice(0, 6).forEach((branch, idx) => {
    const angle = (idx / branchCount) * Math.PI * 2 - Math.PI / 2;
    const bx = Math.round(centerX + Math.cos(angle) * 195);
    const by = Math.round(centerY + Math.sin(angle) * 145);
    const bId = `b_${idx}`;
    const color = palette[idx % palette.length];

    nodes.push({ id: bId, label: branch.label.slice(0, 48), x: bx, y: by, color });
    edges.push({ id: `e_root_${bId}`, from: 'root', to: bId });

    const kids = branch.children.slice(0, 3);
    kids.forEach((child, cIdx) => {
      const spread = (cIdx - (kids.length - 1) / 2) * 0.42;
      const cAngle = angle + spread;
      const cx = Math.round(bx + Math.cos(cAngle) * 135);
      const cy = Math.round(by + Math.sin(cAngle) * 95);
      const cId = `c_${idx}_${cIdx}`;
      nodes.push({ id: cId, label: child.slice(0, 44), x: Math.max(70, Math.min(810, cx)), y: Math.max(40, Math.min(480, cy)), color });
      edges.push({ id: `e_${bId}_${cId}`, from: bId, to: cId });
    });
  });

  return { nodes, edges };
}

export interface StudyStreakDay {
  dateKey: string;
  dayLabel: string;
  isToday: boolean;
  active: boolean;
  minutesStudied: number;
  actionsCount: number;
}

export interface StudyStreakSummary {
  currentStreak: number;
  longestStreak: number;
  studiedToday: boolean;
  totalActiveDays: number;
  todayMinutesLogged: number;
  todayActionsCount: number;
  last7Days: StudyStreakDay[];
}

const SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Formats a Date into local calendar YYYY-MM-DD key matching Firestore activityLogs doc IDs.
 */
export function formatLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function shiftDateKey(baseDate: Date, deltaDays: number): Date {
  const copy = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  copy.setDate(copy.getDate() + deltaDays);
  return copy;
}

function parseDateKeyToUtcDayNumber(dateKey: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const utcMs = Date.UTC(year, month, day);
  return Math.floor(utcMs / 86_400_000);
}

/**
 * Computes consecutive daily study streak, longest streak, and trailing 7-day calendar
 * from Firestore/IndexedDB activity log entries.
 */
export function calculateStudyStreak(
  activityLogs: Array<{ dateKey: string; minutesStudied: number; actionsCount: number }>,
  referenceDate: Date = new Date()
): StudyStreakSummary {
  const activeMap = new Map<string, { minutesStudied: number; actionsCount: number }>();

  for (const entry of activityLogs) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.dateKey)) continue;
    const mins = Math.max(0, Number(entry.minutesStudied) || 0);
    const actions = Math.max(0, Number(entry.actionsCount) || 0);
    if (actions <= 0 && mins <= 0) continue;

    const prev = activeMap.get(entry.dateKey);
    if (prev) {
      prev.minutesStudied += mins;
      prev.actionsCount += actions;
    } else {
      activeMap.set(entry.dateKey, { minutesStudied: mins, actionsCount: actions });
    }
  }

  const todayKey = formatLocalDateKey(referenceDate);
  const yesterdayKey = formatLocalDateKey(shiftDateKey(referenceDate, -1));
  const todayEntry = activeMap.get(todayKey);
  const studiedToday = Boolean(todayEntry);

  // Count current consecutive streak ending today, or ending yesterday if today isn't logged yet
  let currentStreak = 0;
  if (studiedToday || activeMap.has(yesterdayKey)) {
    let cursorOffset = studiedToday ? 0 : -1;
    while (activeMap.has(formatLocalDateKey(shiftDateKey(referenceDate, cursorOffset)))) {
      currentStreak += 1;
      cursorOffset -= 1;
    }
  }

  // Compute longest consecutive streak across all recorded active days
  const sortedDayNums = Array.from(activeMap.keys())
    .map(parseDateKeyToUtcDayNumber)
    .filter((n): n is number => n !== null)
    .sort((a, b) => a - b);

  let longestStreak = 0;
  let running = 0;
  let prevDayNum: number | null = null;
  for (const dayNum of sortedDayNums) {
    if (prevDayNum !== null && dayNum === prevDayNum + 1) {
      running += 1;
    } else {
      running = 1;
    }
    if (running > longestStreak) longestStreak = running;
    prevDayNum = dayNum;
  }

  // Trailing 7 calendar days for visual dashboard strip
  const last7Days: StudyStreakDay[] = [];
  for (let offset = -6; offset <= 0; offset++) {
    const d = shiftDateKey(referenceDate, offset);
    const key = formatLocalDateKey(d);
    const data = activeMap.get(key);
    last7Days.push({
      dateKey: key,
      dayLabel: SHORT_WEEKDAYS[d.getDay()],
      isToday: offset === 0,
      active: Boolean(data),
      minutesStudied: data?.minutesStudied ?? 0,
      actionsCount: data?.actionsCount ?? 0,
    });
  }

  return {
    currentStreak,
    longestStreak: Math.max(longestStreak, currentStreak),
    studiedToday,
    totalActiveDays: activeMap.size,
    todayMinutesLogged: todayEntry?.minutesStudied ?? 0,
    todayActionsCount: todayEntry?.actionsCount ?? 0,
    last7Days,
  };
}

export interface WeeklyActivityDay {
  dateKey: string;
  dayLabel: string;
  shortDate: string;
  isToday: boolean;
  minutes: number;
  actionsCount: number;
  goalMet: boolean;
}

export interface WeeklyActivitySummaryData {
  days: WeeklyActivityDay[];
  totalMinutes: number;
  averageMinutes: number;
  bestDay: WeeklyActivityDay | null;
  goalMetDays: number;
  dailyGoalMinutes: number;
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Aggregates study time spent each day over the trailing 7 local calendar days
 * from Firestore/IndexedDB activity logs and focus sessions without double-counting.
 */
export function buildWeeklyActivitySummary(
  activityLogs: Array<{ dateKey: string; minutesStudied: number; actionsCount: number }>,
  focusSessions: Array<{ mode: 'pomodoro' | 'stopwatch' | 'break'; durationMin: number; createdAt: string }> = [],
  dailyGoalMinutes = 45,
  referenceDate: Date = new Date()
): WeeklyActivitySummaryData {
  const safeGoal = Math.max(5, Math.min(720, Math.round(dailyGoalMinutes || 45)));

  const logByDay = new Map<string, { minutes: number; actions: number }>();
  for (const entry of activityLogs) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.dateKey)) continue;
    const mins = Math.max(0, Number(entry.minutesStudied) || 0);
    const actions = Math.max(0, Number(entry.actionsCount) || 0);
    const prev = logByDay.get(entry.dateKey);
    if (prev) {
      prev.minutes += mins;
      prev.actions += actions;
    } else {
      logByDay.set(entry.dateKey, { minutes: mins, actions });
    }
  }

  const focusByDay = new Map<string, { minutes: number; count: number }>();
  for (const session of focusSessions) {
    if (session.mode === 'break') continue;
    const parsed = new Date(session.createdAt);
    const key = Number.isNaN(parsed.getTime())
      ? session.createdAt.slice(0, 10)
      : formatLocalDateKey(parsed);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) continue;
    const mins = Math.max(0, Math.round(Number(session.durationMin) || 0));
    const prev = focusByDay.get(key);
    if (prev) {
      prev.minutes += mins;
      prev.count += 1;
    } else {
      focusByDay.set(key, { minutes: mins, count: 1 });
    }
  }

  const days: WeeklyActivityDay[] = [];
  for (let offset = -6; offset <= 0; offset++) {
    const d = shiftDateKey(referenceDate, offset);
    const dateKey = formatLocalDateKey(d);
    const logData = logByDay.get(dateKey);
    const focusData = focusByDay.get(dateKey);
    const minutes = Math.min(1440, Math.max(logData?.minutes ?? 0, focusData?.minutes ?? 0));
    const actionsCount = Math.max(logData?.actions ?? 0, focusData?.count ?? 0);

    days.push({
      dateKey,
      dayLabel: SHORT_WEEKDAYS[d.getDay()],
      shortDate: `${SHORT_MONTHS[d.getMonth()]} ${d.getDate()}`,
      isToday: offset === 0,
      minutes,
      actionsCount,
      goalMet: minutes >= safeGoal,
    });
  }

  const totalMinutes = days.reduce((sum, day) => sum + day.minutes, 0);
  const averageMinutes = Math.round(totalMinutes / 7);
  const goalMetDays = days.filter((day) => day.goalMet).length;

  let bestDay: WeeklyActivityDay | null = null;
  for (const day of days) {
    if (day.minutes > 0 && (!bestDay || day.minutes > bestDay.minutes)) {
      bestDay = day;
    }
  }

  return {
    days,
    totalMinutes,
    averageMinutes,
    bestDay,
    goalMetDays,
    dailyGoalMinutes: safeGoal,
  };
}

export type DeadlineReason = 'overdue' | 'urgent-today' | 'urgent' | 'due-today';

export interface DeadlineTaskItem {
  task: StudyTask;
  reason: DeadlineReason;
  targetMs: number;
  remainingMs: number;
  isOverdue: boolean;
  isDueToday: boolean;
}

const PRIORITY_RANK: Record<StudyTask['priority'], number> = {
  urgent: 4,
  high: 3,
  medium: 2,
  low: 1,
};

/**
 * Parses a StudyTask's local dueDate (YYYY-MM-DD) and startTime (HH:MM) into an epoch timestamp.
 * Defaults to 23:59:59 local time when startTime is omitted or invalid.
 */
export function parseTaskDeadlineMs(
  task: Pick<StudyTask, 'dueDate' | 'startTime'>,
  referenceDate: Date = new Date()
): number {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec((task.dueDate || '').trim());
  const year = dateMatch ? Number(dateMatch[1]) : referenceDate.getFullYear();
  const month = dateMatch ? Number(dateMatch[2]) - 1 : referenceDate.getMonth();
  const day = dateMatch ? Number(dateMatch[3]) : referenceDate.getDate();

  const timeMatch = /^(\d{1,2}):(\d{2})$/.exec((task.startTime || '').trim());
  const hours = timeMatch ? Math.min(23, Math.max(0, Number(timeMatch[1]))) : 23;
  const minutes = timeMatch ? Math.min(59, Math.max(0, Number(timeMatch[2]))) : 59;
  const seconds = timeMatch ? 0 : 59;

  return new Date(year, month, day, hours, minutes, seconds, 0).getTime();
}

/**
 * Selects incomplete Study Planner tasks that are marked as urgent or due today,
 * ordered by urgency and earliest deadline first.
 */
export function selectUpcomingDeadlineTasks(
  tasks: StudyTask[],
  now: Date = new Date()
): DeadlineTaskItem[] {
  const todayKey = formatLocalDateKey(now);
  const nowMs = now.getTime();

  const items: DeadlineTaskItem[] = [];
  for (const task of tasks) {
    if (task.completed) continue;
    const isUrgent = task.priority === 'urgent';
    const isDueToday = task.dueDate === todayKey;
    if (!isUrgent && !isDueToday) continue;

    const targetMs = parseTaskDeadlineMs(task, now);
    const remainingMs = targetMs - nowMs;
    const isOverdue = remainingMs <= 0;

    let reason: DeadlineReason;
    if (isOverdue) {
      reason = 'overdue';
    } else if (isUrgent && isDueToday) {
      reason = 'urgent-today';
    } else if (isUrgent) {
      reason = 'urgent';
    } else {
      reason = 'due-today';
    }

    items.push({
      task,
      reason,
      targetMs,
      remainingMs,
      isOverdue,
      isDueToday,
    });
  }

  return items.sort((a, b) => {
    if (a.targetMs !== b.targetMs) return a.targetMs - b.targetMs;
    return PRIORITY_RANK[b.task.priority] - PRIORITY_RANK[a.task.priority];
  });
}

/**
 * Formats remaining milliseconds until a task deadline into a live HH:MM:SS (or Xd HH:MM:SS)
 * countdown string, clearly flagging overdue and critical (<2h) deadlines.
 */
export function formatDeadlineCountdown(remainingMs: number): {
  clock: string;
  isOverdue: boolean;
  isCritical: boolean;
} {
  const isOverdue = remainingMs <= 0;
  const totalSec = Math.floor(Math.abs(remainingMs) / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  const hh = String(hours).padStart(2, '0');
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  const timePart = `${hh}:${mm}:${ss}`;
  const clock = days > 0 ? `${days}d ${timePart}` : timePart;

  return {
    clock: isOverdue ? `-${clock}` : clock,
    isOverdue,
    isCritical: !isOverdue && remainingMs <= 2 * 60 * 60 * 1000,
  };
}

export interface QuickNotePayload {
  title: string;
  content: string;
  subject: string;
  folder: string;
  color: NoteColor;
  pinned: boolean;
}

const VALID_NOTE_COLORS: ReadonlySet<NoteColor> = new Set([
  'purple',
  'blue',
  'emerald',
  'orange',
  'cyan',
  'pink',
  'amber',
]);

/**
 * Validates and normalizes a brief Quick Note draft so it conforms to
 * Firestore blueprint limits and derives a clean title from the first line when omitted.
 */
export function buildQuickNoteDraft(input: {
  text: string;
  title?: string;
  subject?: string;
  color?: NoteColor;
}): { valid: true; payload: QuickNotePayload } | { valid: false; error: string } {
  const trimmedText = input.text.trim();
  const trimmedTitle = (input.title ?? '').trim();

  if (!trimmedText && !trimmedTitle) {
    return { valid: false, error: 'Please write a brief thought or reminder before saving.' };
  }

  const firstLine = trimmedText
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*•#\s]+/, '').trim())
    .find(Boolean);

  const rawTitle = trimmedTitle || firstLine || 'Quick Study Note';
  const title =
    rawTitle.length > 72 && !trimmedTitle
      ? `${rawTitle.slice(0, 69).trimEnd()}…`
      : rawTitle.slice(0, VALIDATION_LIMITS.noteTitleMax);

  const safeColor: NoteColor =
    input.color && VALID_NOTE_COLORS.has(input.color) ? input.color : 'blue';

  return {
    valid: true,
    payload: {
      title,
      content: trimmedText.slice(0, VALIDATION_LIMITS.noteContentMax),
      subject: (input.subject ?? '').trim().slice(0, 80) || 'General',
      folder: 'Quick Notes',
      color: safeColor,
      pinned: false,
    },
  };
}

export type CommandCategory = 'section' | 'note' | 'library';
export type CommandFilter = 'all' | CommandCategory;

export interface CommandSectionEntry {
  id: NavSection;
  label: string;
  secondaryLabel?: string;
  description: string;
  keywords: string[];
}

export interface CommandPaletteItem {
  uid: string;
  category: CommandCategory;
  title: string;
  subtitle: string;
  snippet?: string;
  score: number;
  sectionId?: NavSection;
  noteId?: string;
  resourceId?: string;
  chapterIndex?: number;
}

function buildMatchSnippet(text: string, queryLower: string, maxLen = 96): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  if (!queryLower) {
    return clean.length > maxLen ? `${clean.slice(0, maxLen - 1).trimEnd()}…` : clean;
  }
  const idx = clean.toLowerCase().indexOf(queryLower);
  if (idx === -1) {
    return clean.length > maxLen ? `${clean.slice(0, maxLen - 1).trimEnd()}…` : clean;
  }
  const start = Math.max(0, idx - 26);
  const end = Math.min(clean.length, start + maxLen);
  const prefix = start > 0 ? '…' : '';
  const suffix = end < clean.length ? '…' : '';
  return `${prefix}${clean.slice(start, end).trim()}${suffix}`;
}

/**
 * Ranks and filters global command-palette results across study sections,
 * user notes, and library resources + chapter topics.
 */
export function buildCommandPaletteResults(params: {
  query: string;
  filter: CommandFilter;
  sections: CommandSectionEntry[];
  notes: SmartNote[];
  libraryResources: LibraryResource[];
}): CommandPaletteItem[] {
  const q = params.query.trim().toLowerCase();
  const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
  const results: CommandPaletteItem[] = [];

  const matchesAllTokens = (haystack: string): boolean => {
    if (tokens.length === 0) return true;
    const lower = haystack.toLowerCase();
    return tokens.every((tok) => lower.includes(tok));
  };

  // 1. Study Sections
  if (params.filter === 'all' || params.filter === 'section') {
    const sectionLimit = q ? params.sections.length : 6;
    let added = 0;
    for (const sec of params.sections) {
      const combined = `${sec.label} ${sec.secondaryLabel ?? ''} ${sec.description} ${sec.keywords.join(' ')}`;
      if (!matchesAllTokens(combined)) continue;

      let score = 60;
      if (q) {
        const labelLower = sec.label.toLowerCase();
        const secLower = (sec.secondaryLabel ?? '').toLowerCase();
        if (labelLower === q || secLower === q) score = 120;
        else if (labelLower.startsWith(q) || secLower.startsWith(q)) score = 105;
        else if (labelLower.includes(q) || secLower.includes(q)) score = 90;
        else if (sec.keywords.some((k) => k.toLowerCase().includes(q))) score = 82;
        else score = 70;
      } else {
        if (added >= sectionLimit) continue;
        score = 100 - added;
        added += 1;
      }

      results.push({
        uid: `section:${sec.id}`,
        category: 'section',
        title: sec.label,
        subtitle: sec.description,
        score,
        sectionId: sec.id,
      });
    }
  }

  // 2. Smart Notes
  if (params.filter === 'all' || params.filter === 'note') {
    const noteLimit = q ? 10 : 4;
    const noteMatches: CommandPaletteItem[] = [];

    for (const note of params.notes) {
      const combined = `${note.title} ${note.subject} ${note.folder} ${note.content}`;
      if (!matchesAllTokens(combined)) continue;

      let score = 55;
      if (q) {
        const titleLower = note.title.toLowerCase();
        const subjLower = note.subject.toLowerCase();
        if (titleLower === q) score = 115;
        else if (titleLower.startsWith(q)) score = 102;
        else if (titleLower.includes(q)) score = 88;
        else if (subjLower.includes(q) || note.folder.toLowerCase().includes(q)) score = 76;
        else score = 66;
      } else {
        score = note.pinned ? 85 : 75;
      }

      noteMatches.push({
        uid: `note:${note.id}`,
        category: 'note',
        title: note.title,
        subtitle: `${note.subject} · ${note.folder}`,
        snippet: buildMatchSnippet(note.content, q),
        score,
        sectionId: 'notes',
        noteId: note.id,
      });
    }

    noteMatches.sort((a, b) => b.score - a.score);
    results.push(...noteMatches.slice(0, noteLimit));
  }

  // 3. Library Resources & Chapter Topics
  if (params.filter === 'all' || params.filter === 'library') {
    const libLimit = q ? 12 : 4;
    const libMatches: CommandPaletteItem[] = [];

    for (const res of params.libraryResources) {
      const resCombined = `${res.title} ${res.subject} ${res.author} ${res.description} ${res.level ?? ''}`;
      const resMatches = matchesAllTokens(resCombined);

      let matchedChapterIdx = -1;
      let matchedChapterTitle = '';
      let matchedChapterContent = '';

      if (q) {
        for (let i = 0; i < res.chapters.length; i++) {
          const ch = res.chapters[i];
          const chCombined = `${ch.title} ${ch.summary} ${ch.content} ${res.subject} ${res.title}`;
          if (matchesAllTokens(chCombined)) {
            const directInChapter = tokens.every((tok) =>
              `${ch.title} ${ch.summary} ${ch.content}`.toLowerCase().includes(tok)
            );
            if (directInChapter) {
              matchedChapterIdx = i;
              matchedChapterTitle = ch.title;
              matchedChapterContent = ch.summary || ch.content;
              break;
            }
          }
        }
      }

      if (!resMatches && matchedChapterIdx === -1) continue;

      let score = 50;
      if (q) {
        const titleLower = res.title.toLowerCase();
        const chTitleLower = matchedChapterTitle.toLowerCase();
        if (titleLower === q || chTitleLower === q) score = 112;
        else if (titleLower.startsWith(q) || chTitleLower.startsWith(q)) score = 98;
        else if (titleLower.includes(q) || chTitleLower.includes(q)) score = 86;
        else if (res.subject.toLowerCase().includes(q)) score = 78;
        else score = 68;
      } else {
        score = 70;
      }

      const isChapterHit = matchedChapterIdx >= 0 && !res.title.toLowerCase().includes(q);
      libMatches.push({
        uid: `library:${res.id}:${matchedChapterIdx >= 0 ? matchedChapterIdx : 0}`,
        category: 'library',
        title: isChapterHit ? matchedChapterTitle : res.title,
        subtitle: isChapterHit
          ? `${res.title} · ${res.subject}`
          : `${res.subject} · ${res.author} · ${res.chapters.length} chapters`,
        snippet: buildMatchSnippet(
          isChapterHit ? matchedChapterContent : res.description,
          q
        ),
        score,
        sectionId: 'library',
        resourceId: res.id,
        chapterIndex: matchedChapterIdx >= 0 ? matchedChapterIdx : 0,
      });
    }

    libMatches.sort((a, b) => b.score - a.score);
    results.push(...libMatches.slice(0, libLimit));
  }

  return results;
}




