import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateNextReview,
  calculateXPProgress,
  evaluateBadges,
  computeWeakTopics,
  formatTimer,
  calculateStudyMinutes,
  buildRadialMindMapLayout,
  sanitizeId,
  EDUCATION_TAXONOMIES,
  getSuggestedSubjectsForStream,
  formatLocalDateKey,
  calculateStudyStreak,
  buildWeeklyActivitySummary,
  selectUpcomingDeadlineTasks,
  formatDeadlineCountdown,
  buildQuickNoteDraft,
  buildCommandPaletteResults,
  DIPLOMA_DEPARTMENTS,
  resolveDiplomaDepartment,
  getCurriculumSubjects,
  filterCurriculumContent,
} from './studyEngine';

test('SM-2 spaced repetition schedules Good and Again ratings accurately', () => {
  const now = 1_700_000_000_000;
  const firstGood = calculateNextReview({ easeFactor: 2.5, intervalDays: 0, repetitions: 0 }, 4, now);
  assert.equal(firstGood.repetitions, 1);
  assert.equal(firstGood.intervalDays, 1);
  assert.equal(firstGood.nextReviewAt, now + 86_400_000);

  const secondGood = calculateNextReview(firstGood, 4, now);
  assert.equal(secondGood.repetitions, 2);
  assert.equal(secondGood.intervalDays, 6);

  const resetAgain = calculateNextReview(secondGood, 1, now);
  assert.equal(resetAgain.repetitions, 0);
  assert.equal(resetAgain.intervalDays, 1);
  assert.ok(resetAgain.easeFactor >= 1.3);
});

test('XP progression computes level, title, and bounded percentage', () => {
  const starter = calculateXPProgress(0);
  assert.equal(starter.level, 1);
  assert.equal(starter.progressPercent, 0);

  const mid = calculateXPProgress(375);
  assert.equal(mid.level, 2);
  assert.equal(mid.currentLevelXp, 125);
  assert.equal(mid.progressPercent, 50);
});

test('Badge evaluator unlocks earned milestones and locks unearned ones', () => {
  const badges = evaluateBadges({
    notesCount: 2,
    flashcardsReviewed: 6,
    quizzesCompleted: 1,
    focusMinutes: 10,
    streakDays: 4,
  });
  const map = new Map(badges.map((b) => [b.id, b.unlocked]));
  assert.equal(map.get('first-spark'), true);
  assert.equal(map.get('memory-architect'), true);
  assert.equal(map.get('exam-ready'), true);
  assert.equal(map.get('deep-focus'), false);
  assert.equal(map.get('consistent-learner'), true);
});

test('Weak topics aggregator ranks most missed subtopics first', () => {
  const weak = computeWeakTopics([
    {
      id: 'q1',
      ownerId: 'u1',
      title: 'Calculus Quiz',
      subject: 'Mathematics',
      score: 3,
      total: 5,
      durationSec: 120,
      weakTopics: ['Chain Rule', 'Integration by Parts'],
      createdAt: '2026-11-01',
    },
    {
      id: 'q2',
      ownerId: 'u1',
      title: 'Derivatives Test',
      subject: 'Mathematics',
      score: 4,
      total: 5,
      durationSec: 90,
      weakTopics: ['Chain Rule'],
      createdAt: '2026-11-02',
    },
  ]);
  assert.equal(weak[0].topic, 'Chain Rule');
  assert.equal(weak[0].misses, 2);
  assert.equal(weak.length, 2);
});

test('Timer formatting and focus session aggregation exclude break minutes', () => {
  assert.equal(formatTimer(1500), '25:00');
  assert.equal(formatTimer(65), '01:05');
  assert.equal(formatTimer(-5), '00:00');

  const mins = calculateStudyMinutes([
    { id: 's1', ownerId: 'u1', mode: 'pomodoro', subject: 'Physics', durationMin: 25, createdAt: '' },
    { id: 's2', ownerId: 'u1', mode: 'break', subject: 'Break', durationMin: 5, createdAt: '' },
    { id: 's3', ownerId: 'u1', mode: 'stopwatch', subject: 'Arabic', durationMin: 18, createdAt: '' },
  ]);
  assert.equal(mins, 43);
});

test('Radial mind map builder creates root, branches, children, and connected edges', () => {
  const map = buildRadialMindMapLayout('Photosynthesis', [
    { label: 'Light Reactions', children: ['Chlorophyll', 'ATP'] },
    { label: 'Calvin Cycle', children: ['Carbon Fixation', 'Glucose'] },
  ]);
  assert.equal(map.nodes.length, 7);
  assert.equal(map.edges.length, 6);
  assert.equal(map.nodes[0].isRoot, true);
});

test('Universal education taxonomy includes all 6 categories, Diploma Power Technology, and sanitizeId strips unsafe chars', () => {
  const keys = Object.keys(EDUCATION_TAXONOMIES);
  assert.deepEqual(keys.sort(), ['college', 'diploma', 'madrasa', 'other', 'school', 'university']);
  assert.equal(EDUCATION_TAXONOMIES.diploma.groups.includes('Power Technology'), true);
  assert.equal(EDUCATION_TAXONOMIES.diploma.groups.includes('Health & Nursing'), false);
  assert.equal(EDUCATION_TAXONOMIES.diploma.groups.includes('Textile & Graphics'), false);
  const powerSubjects = getSuggestedSubjectsForStream('diploma', 'Power Technology');
  assert.equal(powerSubjects.includes('Power Engineering Fundamentals'), true);
  assert.equal(powerSubjects.includes('Thermodynamics & Heat Engines'), true);
  assert.equal(sanitizeId('note/../../$evil 123'), 'noteevil123');
});

test('calculateStudyStreak counts consecutive days ending today and builds 7-day strip', () => {
  const ref = new Date(2026, 10, 28, 12, 0, 0); // 2026-11-28 local
  assert.equal(formatLocalDateKey(ref), '2026-11-28');

  const summary = calculateStudyStreak(
    [
      { dateKey: '2026-11-26', minutesStudied: 25, actionsCount: 2 },
      { dateKey: '2026-11-27', minutesStudied: 40, actionsCount: 3 },
      { dateKey: '2026-11-28', minutesStudied: 15, actionsCount: 1 },
    ],
    ref
  );

  assert.equal(summary.currentStreak, 3);
  assert.equal(summary.longestStreak, 3);
  assert.equal(summary.studiedToday, true);
  assert.equal(summary.todayMinutesLogged, 15);
  assert.equal(summary.last7Days.length, 7);
  assert.equal(summary.last7Days[6].isToday, true);
  assert.equal(summary.last7Days[6].active, true);
  assert.equal(summary.last7Days[5].active, true);
  assert.equal(summary.last7Days[4].active, true);
  assert.equal(summary.last7Days[3].active, false);
});

test('calculateStudyStreak keeps yesterday streak alive when today not yet logged and resets after 2+ day gap', () => {
  const ref = new Date(2026, 10, 28, 12, 0, 0); // 2026-11-28

  const pendingToday = calculateStudyStreak(
    [
      { dateKey: '2026-11-26', minutesStudied: 30, actionsCount: 1 },
      { dateKey: '2026-11-27', minutesStudied: 20, actionsCount: 2 },
    ],
    ref
  );
  assert.equal(pendingToday.currentStreak, 2);
  assert.equal(pendingToday.studiedToday, false);

  const brokenStreak = calculateStudyStreak(
    [
      { dateKey: '2026-11-20', minutesStudied: 20, actionsCount: 1 },
      { dateKey: '2026-11-21', minutesStudied: 25, actionsCount: 1 },
      { dateKey: '2026-11-22', minutesStudied: 30, actionsCount: 2 },
      { dateKey: '2026-11-23', minutesStudied: 15, actionsCount: 1 },
    ],
    ref
  );
  assert.equal(brokenStreak.currentStreak, 0);
  assert.equal(brokenStreak.longestStreak, 4);
  assert.equal(brokenStreak.totalActiveDays, 4);
});

test('calculateStudyStreak counts login-only activity days (0 study minutes) and returns 0 when empty', () => {
  const ref = new Date(2026, 10, 28, 12, 0, 0); // 2026-11-28

  const emptySummary = calculateStudyStreak([], ref);
  assert.equal(emptySummary.currentStreak, 0);
  assert.equal(emptySummary.longestStreak, 0);
  assert.equal(emptySummary.studiedToday, false);

  const loginOnlyStreak = calculateStudyStreak(
    [
      { dateKey: '2026-11-27', minutesStudied: 0, actionsCount: 1 },
      { dateKey: '2026-11-28', minutesStudied: 0, actionsCount: 1 },
    ],
    ref
  );
  assert.equal(loginOnlyStreak.currentStreak, 2);
  assert.equal(loginOnlyStreak.studiedToday, true);
  assert.equal(loginOnlyStreak.todayMinutesLogged, 0);
  assert.equal(loginOnlyStreak.todayActionsCount, 1);
  assert.equal(loginOnlyStreak.last7Days[6].active, true);
});

test('buildWeeklyActivitySummary aggregates trailing 7 days, avoids double counting focus sessions, and computes metrics', () => {
  const ref = new Date(2026, 10, 28, 12, 0, 0); // 2026-11-28 (Sat)
  const summary = buildWeeklyActivitySummary(
    [
      { dateKey: '2026-11-23', minutesStudied: 20, actionsCount: 2 },
      { dateKey: '2026-11-26', minutesStudied: 35, actionsCount: 3 },
      { dateKey: '2026-11-27', minutesStudied: 50, actionsCount: 4 },
      { dateKey: '2026-11-10', minutesStudied: 90, actionsCount: 5 }, // outside 7-day window
    ],
    [
      { mode: 'pomodoro', durationMin: 25, createdAt: '2026-11-26T10:00:00' }, // <= 35m in log, should not double count
      { mode: 'pomodoro', durationMin: 45, createdAt: '2026-11-28T09:00:00' }, // today session without log
      { mode: 'break', durationMin: 15, createdAt: '2026-11-28T09:30:00' }, // breaks excluded
    ],
    45,
    ref
  );

  assert.equal(summary.days.length, 7);
  assert.equal(summary.days[0].dateKey, '2026-11-22');
  assert.equal(summary.days[6].dateKey, '2026-11-28');
  assert.equal(summary.days[6].isToday, true);
  assert.equal(summary.days[6].minutes, 45);
  assert.equal(summary.totalMinutes, 20 + 35 + 50 + 45);
  assert.equal(summary.averageMinutes, Math.round(150 / 7));
  assert.equal(summary.goalMetDays, 2);
  assert.equal(summary.bestDay?.dateKey, '2026-11-27');
  assert.equal(summary.bestDay?.minutes, 50);

  const empty = buildWeeklyActivitySummary([], [], 45, ref);
  assert.equal(empty.days.length, 7);
  assert.equal(empty.totalMinutes, 0);
  assert.equal(empty.averageMinutes, 0);
  assert.equal(empty.bestDay, null);
  assert.equal(empty.goalMetDays, 0);
});

test('selectUpcomingDeadlineTasks filters urgent or due-today incomplete tasks and formats live countdowns', () => {
  const now = new Date(2026, 10, 28, 14, 0, 0); // 2026-11-28 14:00:00 local
  const selected = selectUpcomingDeadlineTasks(
    [
      {
        id: 't_done',
        ownerId: 'u1',
        title: 'Completed Urgent Task',
        subject: 'Physics',
        dayOfWeek: 'Sat',
        startTime: '18:00',
        dueDate: '2026-11-28',
        priority: 'urgent',
        completed: true,
        reminderEnabled: true,
        createdAt: '',
        updatedAt: '',
      },
      {
        id: 't_future_normal',
        ownerId: 'u1',
        title: 'Next Week Medium Task',
        subject: 'English',
        dayOfWeek: 'Wed',
        startTime: '12:00',
        dueDate: '2026-12-03',
        priority: 'medium',
        completed: false,
        reminderEnabled: false,
        createdAt: '',
        updatedAt: '',
      },
      {
        id: 't_urgent_tomorrow',
        ownerId: 'u1',
        title: 'Urgent Lab Viva',
        subject: 'Chemistry',
        dayOfWeek: 'Sun',
        startTime: '16:30',
        dueDate: '2026-11-29',
        priority: 'urgent',
        completed: false,
        reminderEnabled: true,
        createdAt: '',
        updatedAt: '',
      },
      {
        id: 't_due_today',
        ownerId: 'u1',
        title: 'Math Problem Set',
        subject: 'Mathematics',
        dayOfWeek: 'Sat',
        startTime: '15:30',
        dueDate: '2026-11-28',
        priority: 'high',
        completed: false,
        reminderEnabled: true,
        createdAt: '',
        updatedAt: '',
      },
      {
        id: 't_overdue',
        ownerId: 'u1',
        title: 'Morning Quiz Prep',
        subject: 'Biology',
        dayOfWeek: 'Sat',
        startTime: '12:00',
        dueDate: '2026-11-28',
        priority: 'urgent',
        completed: false,
        reminderEnabled: true,
        createdAt: '',
        updatedAt: '',
      },
    ],
    now
  );

  assert.deepEqual(
    selected.map((s) => s.task.id),
    ['t_overdue', 't_due_today', 't_urgent_tomorrow']
  );
  assert.equal(selected[0].reason, 'overdue');
  assert.equal(selected[1].reason, 'due-today');
  assert.equal(selected[2].reason, 'urgent');

  const cdOverdue = formatDeadlineCountdown(selected[0].remainingMs);
  assert.equal(cdOverdue.isOverdue, true);
  assert.equal(cdOverdue.clock, '-02:00:00');

  const cdCritical = formatDeadlineCountdown(selected[1].remainingMs);
  assert.equal(cdCritical.isOverdue, false);
  assert.equal(cdCritical.isCritical, true);
  assert.equal(cdCritical.clock, '01:30:00');

  const cdMultiDay = formatDeadlineCountdown(selected[2].remainingMs);
  assert.equal(cdMultiDay.isOverdue, false);
  assert.equal(cdMultiDay.isCritical, false);
  assert.equal(cdMultiDay.clock, '1d 02:30:00');
});

test('buildQuickNoteDraft rejects empty input and derives title from first line with Quick Notes folder', () => {
  const empty = buildQuickNoteDraft({ text: '   ' });
  assert.equal(empty.valid, false);

  const built = buildQuickNoteDraft({
    text: '- Remember Kirchhoff Voltage Law\nSum of potential differences around a closed loop equals zero.',
    subject: 'Physics',
    color: 'amber',
  });
  assert.equal(built.valid, true);
  if (built.valid) {
    assert.equal(built.payload.title, 'Remember Kirchhoff Voltage Law');
    assert.equal(built.payload.folder, 'Quick Notes');
    assert.equal(built.payload.subject, 'Physics');
    assert.equal(built.payload.color, 'amber');
    assert.equal(built.payload.pinned, false);
  }
});

test('buildCommandPaletteResults searches sections, notes, and library chapter topics with filtering', () => {
  const sections = [
    { id: 'dashboard' as const, label: 'Home', description: 'Main dashboard', keywords: ['overview'] },
    { id: 'focus' as const, label: 'Focus Zone', description: 'Pomodoro timer', keywords: ['pomodoro', 'stopwatch'] },
    { id: 'notes' as const, label: 'Smart Notes', description: 'Digital notebook', keywords: ['notebook'] },
  ];
  const notes = [
    {
      id: 'n1',
      ownerId: 'u1',
      title: 'Kinematics Equations',
      subject: 'Physics',
      folder: 'Exam Prep',
      color: 'blue' as const,
      content: 'v = u + at and s = ut + 0.5at^2',
      pinned: true,
      createdAt: '',
      updatedAt: '',
    },
  ];
  const libraryResources = [
    {
      id: 'lib1',
      title: 'Memory Mastery Guide',
      author: 'Study Hub Press',
      subject: 'Study Skills',
      educationCategory: 'university' as const,
      level: 'Undergraduate',
      resourceType: 'book' as const,
      language: 'en' as const,
      description: 'Guide to long-term retention',
      chapters: [
        {
          title: 'Active Recall Basics',
          summary: 'Core active recall retrieval method',
          content: 'Testing yourself strengthens retrieval pathways.',
        },
        {
          title: 'Feynman Technique',
          summary: 'Teach concepts in simple language',
          content: 'Explain complex physics concepts simply.',
        },
      ],
      published: true,
      createdBy: 'admin',
      createdAt: '',
      updatedAt: '',
    },
  ];

  // Empty query returns default items across all categories
  const initial = buildCommandPaletteResults({ query: '', filter: 'all', sections, notes, libraryResources });
  assert.equal(initial.some((r) => r.category === 'section'), true);
  assert.equal(initial.some((r) => r.category === 'note'), true);
  assert.equal(initial.some((r) => r.category === 'library'), true);

  // Keyword match finds Focus Zone via "pomodoro"
  const focusHits = buildCommandPaletteResults({ query: 'pomodoro', filter: 'all', sections, notes, libraryResources });
  assert.equal(focusHits.length, 1);
  assert.equal(focusHits[0].sectionId, 'focus');

  // Chapter-level topic search finds chapter index 1 ("Feynman Technique")
  const chapterHits = buildCommandPaletteResults({ query: 'feynman', filter: 'library', sections, notes, libraryResources });
  assert.equal(chapterHits.length, 1);
  assert.equal(chapterHits[0].resourceId, 'lib1');
  assert.equal(chapterHits[0].chapterIndex, 1);
  assert.equal(chapterHits[0].title, 'Feynman Technique');

  // Note content search matches formula text when filtered to notes
  const noteHits = buildCommandPaletteResults({ query: '0.5at^2', filter: 'note', sections, notes, libraryResources });
  assert.equal(noteHits.length, 1);
  assert.equal(noteHits[0].noteId, 'n1');
});

test('resolveDiplomaDepartment and getCurriculumSubjects resolve Diploma departments cleanly', () => {
  assert.equal(DIPLOMA_DEPARTMENTS.length, 5);
  assert.equal(
    resolveDiplomaDepartment({
      educationCategory: 'diploma',
      department: 'Power Technology',
      groupOrDepartment: 'Electrical Technology',
    }),
    'Power Technology'
  );
  assert.equal(
    resolveDiplomaDepartment({
      educationCategory: 'diploma',
      groupOrDepartment: 'Civil Technology',
    }),
    'Civil Technology'
  );
  assert.equal(
    resolveDiplomaDepartment({
      educationCategory: 'university',
      department: 'Power Technology',
      groupOrDepartment: 'Computer Science & Engineering',
    }),
    null
  );

  const civilSubjects = getCurriculumSubjects({
    educationCategory: 'diploma',
    department: 'Civil Technology',
    subjects: ['Soil Mechanics'],
  });
  assert.equal(civilSubjects.includes('Surveying'), true);
  assert.equal(civilSubjects.includes('Soil Mechanics'), true);
});

test('filterCurriculumContent prioritizes Diploma department guides, notes, flashcards, and tasks', () => {
  const sampleResources = [
    {
      id: 'lib_diploma_power',
      title: 'Power Technology & Thermal Engineering Guide',
      author: 'BTEB Series',
      subject: 'Power Engineering Fundamentals',
      educationCategory: 'diploma' as const,
      level: 'Diploma in Engineering (Power Technology)',
      resourceType: 'book' as const,
      language: 'bilingual' as const,
      description: 'IC engines, steam boilers, hydraulics, and refrigeration.',
      chapters: [{ title: 'Ch 1', summary: 'IC Engines', content: 'Four stroke' }],
      published: true,
      createdBy: 'system',
      createdAt: '',
      updatedAt: '',
    },
    {
      id: 'lib_diploma_civil',
      title: 'Civil Technology: Surveying & Structural Mechanics Handbook',
      author: 'BTEB Series',
      subject: 'Surveying',
      educationCategory: 'diploma' as const,
      level: 'Diploma in Engineering (Civil Technology)',
      resourceType: 'pdf-guide' as const,
      language: 'bilingual' as const,
      description: 'Chain surveying, leveling, and concrete mix ratios.',
      chapters: [{ title: 'Ch 1', summary: 'Surveying', content: 'Reduced Level' }],
      published: true,
      createdBy: 'system',
      createdAt: '',
      updatedAt: '',
    },
    {
      id: 'lib_arabic',
      title: 'Essentials of Arabic Grammar',
      author: 'Al-Bayan',
      subject: 'Arabic Grammar (Nahw & Sarf)',
      educationCategory: 'madrasa' as const,
      level: 'Alim',
      resourceType: 'notes' as const,
      language: 'bilingual' as const,
      description: 'Nominal and verbal sentences.',
      chapters: [{ title: 'Ch 1', summary: 'Kalimah', content: 'Ism' }],
      published: true,
      createdBy: 'system',
      createdAt: '',
      updatedAt: '',
    },
  ];

  const sampleNotes = [
    {
      id: 'n_power',
      ownerId: 'u1',
      title: 'Four-Stroke Engine Efficiency',
      subject: 'Automobile & IC Engines',
      folder: 'Power',
      color: 'orange' as const,
      content: 'Otto cycle formulas',
      createdAt: '',
      updatedAt: '',
    },
    {
      id: 'n_arabic',
      ownerId: 'u1',
      title: 'Arabic Verb Forms',
      subject: 'Arabic Grammar (Nahw & Sarf)',
      folder: 'Language',
      color: 'emerald' as const,
      content: 'Awzan',
      createdAt: '',
      updatedAt: '',
    },
  ];

  const sampleFlashcards = [
    {
      id: 'fc_power',
      ownerId: 'u1',
      deck: 'Thermodynamics',
      subject: 'Thermodynamics & Heat Engines',
      front: 'First Law?',
      back: 'dQ = dU + dW',
      easeFactor: 2.5,
      intervalDays: 1,
      repetitions: 0,
      nextReviewAt: 0,
      createdAt: '',
      updatedAt: '',
    },
    {
      id: 'fc_arabic',
      ownerId: 'u1',
      deck: 'Arabic',
      subject: 'Arabic Grammar (Nahw & Sarf)',
      front: 'Kalimah?',
      back: 'Ism, Fil, Harf',
      easeFactor: 2.5,
      intervalDays: 1,
      repetitions: 0,
      nextReviewAt: 0,
      createdAt: '',
      updatedAt: '',
    },
  ];

  const sampleTasks = [
    {
      id: 't_power',
      ownerId: 'u1',
      title: 'Steam Boiler Diagram Practice',
      subject: 'Power Plant Engineering',
      dayOfWeek: 'Mon' as const,
      startTime: '18:00',
      dueDate: '2026-11-29',
      priority: 'urgent' as const,
      completed: false,
      reminderEnabled: true,
      createdAt: '',
      updatedAt: '',
    },
    {
      id: 't_arabic',
      ownerId: 'u1',
      title: 'Arabic Essay Draft',
      subject: 'Arabic Grammar (Nahw & Sarf)',
      dayOfWeek: 'Tue' as const,
      startTime: '19:00',
      dueDate: '2026-11-29',
      priority: 'medium' as const,
      completed: false,
      reminderEnabled: false,
      createdAt: '',
      updatedAt: '',
    },
  ];

  const filtered = filterCurriculumContent({
    profile: {
      educationCategory: 'diploma',
      department: 'Power Technology',
      groupOrDepartment: 'Power Technology',
      subjects: ['Power Engineering Fundamentals', 'Thermodynamics & Heat Engines'],
    },
    libraryResources: sampleResources,
    notes: sampleNotes,
    flashcards: sampleFlashcards,
    tasks: sampleTasks,
  });

  assert.equal(filtered.isDiploma, true);
  assert.equal(filtered.department, 'Power Technology');
  assert.equal(filtered.curriculumLabel, 'Diploma · Power Technology');
  assert.equal(filtered.libraryResources[0].id, 'lib_diploma_power');
  assert.equal(filtered.libraryResources.some((r) => r.id === 'lib_arabic'), false);
  assert.deepEqual(
    filtered.notes.map((n) => n.id),
    ['n_power']
  );
  assert.deepEqual(
    filtered.flashcards.map((c) => c.id),
    ['fc_power']
  );
  assert.deepEqual(
    filtered.tasks.map((t) => t.id),
    ['t_power']
  );
});






