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
  subtitleBn: string;
  levels: string[];
  boards: string[];
  groups: string[];
  semesters: string[];
  defaultSubjects: string[];
  departmentSubjects?: Record<string, string[]>;
}

/**
 * Focused student categories shown in Onboarding, Settings, and Library filters:
 * Classes 6–10 (School), Classes 11–12 (College), and Diploma in Engineering.
 */
export const ACTIVE_STUDENT_CATEGORIES: EducationCategory[] = ['school', 'college', 'diploma'];

export const EDUCATION_TAXONOMIES: Record<EducationCategory, EducationTaxonomy> = {
  school: {
    id: 'school',
    labelEn: 'School (Class 6–10)',
    labelBn: 'স্কুল (৬ষ্ঠ–১০ম শ্রেণি)',
    subtitleEn: 'Secondary & SSC (Classes 6 to 10)',
    subtitleBn: 'মাধ্যমিক ও এসএসসি (৬ষ্ঠ থেকে ১০ম শ্রেণি)',
    levels: ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10 / SSC'],
    boards: ['National Curriculum (NCTB)', 'English Version / O-Level'],
    groups: ['General', 'Science', 'Business Studies', 'Humanities'],
    semesters: ['Term 1', 'Term 2', 'Annual / Board Exam'],
    defaultSubjects: ['Mathematics', 'General Science', 'Physics', 'English', 'Bengali', 'ICT'],
  },
  college: {
    id: 'college',
    labelEn: 'College (Class 11–12)',
    labelBn: 'কলেজ (১১শ–১২শ শ্রেণি)',
    subtitleEn: 'Higher Secondary & HSC (Classes 11 to 12)',
    subtitleBn: 'উচ্চমাধ্যমিক ও এইচএসসি (১১শ ও ১২শ শ্রেণি)',
    levels: ['HSC 1st Year (Class 11)', 'HSC 2nd Year (Class 12)'],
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
    subtitleBn: 'স্নাতক, অনার্স ও মাস্টার্স',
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
    subtitleBn: 'আলিয়া ও কওমি (দাখিল, আলিম, ফাজিল, কামিল)',
    levels: ['Dakhil', 'Alim', 'Fazil', 'Kamil'],
    boards: ['Madrasa Education Board', 'Befaq / Qawmi Board'],
    groups: ['General / Islamic Studies', 'Science', 'Muzabbid / Hifz'],
    semesters: ['1st Year', '2nd Year', 'Final Year'],
    defaultSubjects: ['Quran Majid & Tajweed', 'Al-Hadith', 'Al-Fiqh & Usul', 'Arabic Grammar (Nahw & Sarf)', 'Mathematics', 'English'],
  },
  diploma: {
    id: 'diploma',
    labelEn: 'Diploma in Engineering',
    labelBn: 'ডিপ্লোমা ইন ইঞ্জিনিয়ারিং',
    subtitleEn: 'Polytechnic Engineering (Power, Computer, Electrical, Civil, Mechanical)',
    subtitleBn: 'পলিটেকনিক ইঞ্জিনিয়ারিং (পাওয়ার, কম্পিউটার, ইলেকট্রিক্যাল, সিভিল, মেকানিক্যাল)',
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
    subtitleBn: 'চাকরি প্রস্তুতি, দক্ষতা ও নিজস্ব গতিতে শিক্ষা',
    levels: ['Beginner', 'Intermediate', 'Job & Competitive Exam'],
    boards: ['Self-Directed', 'Job & BCS Prep'],
    groups: ['Software & IT', 'Languages (English / Arabic / Bengali)', 'General Knowledge'],
    semesters: ['30-Day Sprint', '90-Day Track', 'Ongoing Mastery'],
    defaultSubjects: ['Critical Thinking', 'English Communication', 'Software Engineering', 'General Knowledge'],
  },
};

export interface DiplomaDepartmentOption {
  id: string;
  labelEn: string;
  labelBn: string;
  shortCode: string;
  focusEn: string;
  focusBn: string;
  keywords: string[];
}

export const DIPLOMA_DEPARTMENTS: DiplomaDepartmentOption[] = [
  {
    id: 'Power Technology',
    labelEn: 'Power Technology',
    labelBn: 'পাওয়ার টেকনোলজি',
    shortCode: 'PWR',
    focusEn: 'IC Engines, Thermodynamics, Power Plants, Hydraulics & Refrigeration',
    focusBn: 'আইসি ইঞ্জিন, থার্মোডাইনামিক্স, পাওয়ার প্ল্যান্ট, হাইড্রোলিক্স ও রেফ্রিজারেশন',
    keywords: ['power', 'thermal', 'thermodynamics', 'engine', 'boiler', 'hydraulic', 'refrigeration', 'automobile'],
  },
  {
    id: 'Computer Technology',
    labelEn: 'Computer Technology',
    labelBn: 'কম্পিউটার টেকনোলজি',
    shortCode: 'CMT',
    focusEn: 'Programming, Data Structures, Digital Logic, Databases & Web Dev',
    focusBn: 'প্রোগ্রামিং, ডেটা স্ট্রাকচার, ডিজিটাল লজিক, ডেটাবেজ ও ওয়েব ডেভেলপমেন্ট',
    keywords: ['computer', 'programming', 'data structures', 'algorithm', 'digital', 'database', 'web', 'microprocessor', 'software'],
  },
  {
    id: 'Electrical Technology',
    labelEn: 'Electrical Technology',
    labelBn: 'ইলেকট্রিক্যাল টেকনোলজি',
    shortCode: 'ET',
    focusEn: 'Circuits, Basic Electronics, Electrical Machines & Power Transmission',
    focusBn: 'সার্কিট, বেসিক ইলেকট্রনিক্স, ইলেকট্রিক্যাল মেশিন ও পাওয়ার ট্রান্সমিশন',
    keywords: ['electrical', 'electronics', 'circuit', 'ohm', 'kirchhoff', 'diode', 'machine', 'transmission', 'power generation'],
  },
  {
    id: 'Civil Technology',
    labelEn: 'Civil Technology',
    labelBn: 'সিভিল টেকনোলজি',
    shortCode: 'CT',
    focusEn: 'Surveying, Structural Mechanics, Construction Materials & Hydraulics',
    focusBn: 'সার্ভেয়িং, স্ট্রাকচারাল মেকানিক্স, নির্মাণ সামগ্রী ও হাইড্রোলিক্স',
    keywords: ['civil', 'surveying', 'structural', 'construction', 'concrete', 'fluid', 'drawing', 'estimating'],
  },
  {
    id: 'Mechanical Technology',
    labelEn: 'Mechanical Technology',
    labelBn: 'মেকানিক্যাল টেকনোলজি',
    shortCode: 'MT',
    focusEn: 'Thermodynamics, Workshop Practice, Machine Shop & Engineering Drawing',
    focusBn: 'থার্মোডাইনামিক্স, ওয়ার্কশপ প্র্যাকটিস, মেশিন শপ ও ইঞ্জিনিয়ারিং ড্রয়িং',
    keywords: ['mechanical', 'workshop', 'machine', 'lathe', 'thermodynamics', 'fluid', 'manufacturing', 'drawing'],
  },
];

const BN_EDUCATION_TERM_MAP: Record<string, string> = {
  'Class 6': '৬ষ্ঠ শ্রেণি',
  'Class 7': '৭ম শ্রেণি',
  'Class 8': '৮ম শ্রেণি',
  'Class 9': '৯ম শ্রেণি',
  'Class 10 / SSC': '১০ম শ্রেণি / এসএসসি',
  'HSC 1st Year (Class 11)': 'একাদশ শ্রেণি (এইচএসসি ১ম বর্ষ)',
  'HSC 2nd Year (Class 12)': 'দ্বাদশ শ্রেণি (এইচএসসি ২য় বর্ষ)',
  'Diploma in Engineering': 'ডিপ্লোমা ইন ইঞ্জিনিয়ারিং',
  'National Curriculum (NCTB)': 'জাতীয় শিক্ষাক্রম (এনসিটিবি)',
  'English Version / O-Level': 'ইংলিশ ভার্সন',
  'National Higher Secondary Board': 'মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা বোর্ড',
  'Cambridge / Edexcel': 'ইংলিশ মিডিয়াম',
  'Technical Education Board (BTEB)': 'বাংলাদেশ কারিগরি শিক্ষা বোর্ড (বাকাশিবো)',
  'Polytechnic Institute': 'পলিটেকনিক ইনস্টিটিউট',
  'General': 'সাধারণ',
  'Science': 'বিজ্ঞান',
  'Business Studies': 'ব্যবসায় শিক্ষা',
  'Humanities': 'মানবিক',
  'Power Technology': 'পাওয়ার টেকনোলজি',
  'Computer Technology': 'কম্পিউটার টেকনোলজি',
  'Electrical Technology': 'ইলেকট্রিক্যাল টেকনোলজি',
  'Civil Technology': 'সিভিল টেকনোলজি',
  'Mechanical Technology': 'মেকানিক্যাল টেকনোলজি',
  'Term 1': '১ম সাময়িক',
  'Term 2': '২য় সাময়িক',
  'Annual / Board Exam': 'বার্ষিক / বোর্ড পরীক্ষা',
  '1st Year': '১ম বর্ষ',
  '2nd Year': '২য় বর্ষ',
  'Board Exam': 'বোর্ড পরীক্ষা',
  '1st Semester': '১ম সেমিস্টার',
  '2nd Semester': '২য় সেমিস্টার',
  '3rd Semester': '৩য় সেমিস্টার',
  '4th Semester': '৪র্থ সেমিস্টার',
  '5th Semester': '৫ম সেমিস্টার',
  '6th Semester': '৬ষ্ঠ সেমিস্টার',
  '7th Semester': '৭ম সেমিস্টার',
  '8th Semester': '৮ম সেমিস্টার',
  'Mathematics': 'গণিত',
  'Higher Mathematics': 'উচ্চতর গণিত',
  'General Science': 'সাধারণ বিজ্ঞান',
  'Physics': 'পদার্থবিজ্ঞান',
  'Chemistry': 'রসায়ন',
  'Biology': 'জীববিজ্ঞান',
  'English': 'ইংরেজি',
  'Bengali': 'বাংলা',
  'ICT': 'তথ্য ও যোগাযোগ প্রযুক্তি',
  'Power Engineering Fundamentals': 'পাওয়ার ইঞ্জিনিয়ারিং ফান্ডামেন্টালস',
  'Thermodynamics & Heat Engines': 'থার্মোডাইনামিক্স ও হিট ইঞ্জিন',
  'Automobile & IC Engines': 'অটোমোবাইল ও আইসি ইঞ্জিন',
  'Power Plant Engineering': 'পাওয়ার প্ল্যান্ট ইঞ্জিনিয়ারিং',
  'Fluid Mechanics & Hydraulics': 'ফ্লুইড মেকানিক্স ও হাইড্রোলিক্স',
  'Refrigeration & Air Conditioning': 'রেফ্রিজারেশন ও এয়ার কন্ডিশনিং',
  'Electrical Machines': 'ইলেকট্রিক্যাল মেশিনস',
  'Engineering Drawing': 'ইঞ্জিনিয়ারিং ড্রয়িং',
  'Applied Mathematics': 'অ্যাপ্লায়েড ম্যাথমেটিক্স',
  'Programming Fundamentals': 'প্রোগ্রামিং ফান্ডামেন্টালস',
  'Data Structures & Algorithms': 'ডেটা স্ট্রাকচার ও অ্যালগরিদম',
  'Digital Logic': 'ডিজিটাল লজিক',
  'Database Management': 'ডেটাবেজ ম্যানেজমেন্ট',
  'Web Development': 'ওয়েব ডেভেলপমেন্ট',
  'Electrical Circuits': 'ইলেকট্রিক্যাল সার্কিট',
  'Basic Electronics': 'বেসিক ইলেকট্রনিক্স',
  'Power Generation & Transmission': 'পাওয়ার জেনারেশন ও ট্রান্সমিশন',
  'Surveying': 'সার্ভেয়িং',
  'Structural Mechanics': 'স্ট্রাকচারাল মেকানিক্স',
  'Construction Materials': 'নির্মাণ সামগ্রী',
  'Fluid Mechanics': 'ফ্লুইড মেকানিক্স',
  'Thermodynamics': 'থার্মোডাইনামিক্স',
  'Workshop Practice': 'ওয়ার্কশপ প্র্যাকটিস',
  'Machine Shop Practice': 'মেশিন শপ প্র্যাকটিস',
  'Curious Seeker': 'আগ্রহী শিক্ষার্থী',
  'Focused Scholar': 'মনোযোগী শিক্ষার্থী',
  'Knowledge Builder': 'জ্ঞান নির্মাতা',
  'Concept Explorer': 'ধারণা অন্বেষক',
  'Polymath Apprentice': 'মেধাবী শিক্ষার্থী',
  'Master Thinker': 'দক্ষ চিন্তাবিদ',
  'Universal Luminary': 'সেরা শিক্ষার্থী',
  'Amina Hasan': 'আমিনা হাসান',
  'Amina': 'আমিনা',
  'Critical Thinking': 'যুক্তিশীল চিন্তাভাবনা',
  'Exam Prep': 'পরীক্ষার প্রস্তুতি',
  'Study Skills': 'পড়াশোনার কৌশল',
  'Quick Notes': 'কুইক নোটস',
  'Kinematics Equations & Motion Graphs': 'গতিবিদ্যার সমীকরণ ও গতির লেখচিত্র',
  'Active Recall & Spaced Repetition Strategy': 'সক্রিয় পুনরাবৃত্তি ও স্মৃতিশক্তি বৃদ্ধির কৌশল',
  'Solve 5 Kinematics Graph Problems': 'গতিবিদ্যার ৫টি গ্রাফ সমস্যা সমাধান',
  'Submit Calculus Assignment Draft': 'ক্যালকুলাস অ্যাসাইনমেন্টের খসড়া জমা দেওয়া',
  'Prepare Lab Viva Formula Sheet': 'ল্যাব ভাইভার সূত্রের শিট তৈরি করা',
  'Review Due Flashcards (10 min)': 'বাকি থাকা ফ্ল্যাশকার্ড রিভিশন (১০ মিনিট)',
  'Foundations of Classical Mechanics & Motion': 'চিরায়ত বলবিদ্যা ও গতির মূল ভিত্তি',
  'Clear conceptual guide to kinematics, Newton’s Laws, work-energy theorem, and rotational motion with worked bilingual examples.': 'গতিবিদ্যা, নিউটনের গতির সূত্র, কাজ-শক্তি উপপাদ্য এবং ঘূর্ণন গতির সহজ ব্যাখ্যা ও উদাহরণসহ গাইড।',
  'Differential & Integral Calculus Visual Handbook': 'অন্তরীকরণ ও সমাকলন ক্যালকুলাস গাইড',
  'Intuitive visual handbook covering limits, derivatives, chain rule, integration techniques, and real engineering applications.': 'লিমিট, অন্তরীকরণ, চেইন রুল এবং সমাকলন কৌশলের সহজ ও বাস্তব উদাহরণভিত্তিক গাইড।',
  'Applied Electronics & Circuit Analysis Lab Guide': 'অ্যাপ্লায়েড ইলেকট্রনিক্স ও সার্কিট ল্যাব গাইড',
  'Hands-on guide to Ohm’s Law, Kirchhoff’s Laws, diodes, BJT transistors, op-amps, and breadboard safety.': 'ওহমের সূত্র, কার্শফের সূত্র, ডায়োড, ট্রানজিস্টর ও ব্রেডবোর্ড সার্কিট অনুশীলন গাইড।',
  'Power Technology & Thermal Engineering Guide': 'পাওয়ার টেকনোলজি ও থার্মাল ইঞ্জিনিয়ারিং গাইড',
  'Essential guide for Diploma Power Department covering IC engines, four-stroke cycles, steam boilers, power plants, hydraulics, and refrigeration.': 'ডিপ্লোমা পাওয়ার ডিপার্টমেন্টের আইসি ইঞ্জিন, ফোর-স্ট্রোক সাইকেল, স্টিম বয়লার, পাওয়ার প্ল্যান্ট, হাইড্রোলিক্স ও রেফ্রিজারেশন গাইড।',
};

export function localizeEducationTerm(term: string | undefined | null, lang: 'en' | 'bn'): string {
  if (!term) return '';
  if (lang === 'en') return term;
  return BN_EDUCATION_TERM_MAP[term] ?? term;
}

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

/**
 * Returns the active Diploma Department for a Diploma student (preferring the explicit
 * `department` field and falling back cleanly to `groupOrDepartment`), or null for non-Diploma profiles.
 */
export function resolveDiplomaDepartment(
  profile?: {
    educationCategory?: EducationCategory;
    department?: string;
    groupOrDepartment?: string;
  } | null
): string | null {
  if (!profile || profile.educationCategory !== 'diploma') return null;
  const candidate = (profile.department || profile.groupOrDepartment || '').trim();
  if (candidate && EDUCATION_TAXONOMIES.diploma.groups.includes(candidate)) {
    return candidate;
  }
  return candidate || EDUCATION_TAXONOMIES.diploma.groups[0];
}

/**
 * Computes the complete subject list relevant to the student's active curriculum
 * (combining their enrolled subjects with suggested stream/department subjects).
 */
export function getCurriculumSubjects(
  profile?: {
    educationCategory?: EducationCategory;
    department?: string;
    groupOrDepartment?: string;
    subjects?: string[];
  } | null
): string[] {
  if (!profile?.educationCategory) return [];
  const activeDept =
    profile.educationCategory === 'diploma'
      ? resolveDiplomaDepartment(profile) ?? undefined
      : profile.groupOrDepartment;
  const suggested = getSuggestedSubjectsForStream(profile.educationCategory, activeDept);
  const enrolled = Array.isArray(profile.subjects) ? profile.subjects : [];
  return Array.from(
    new Set(
      [...suggested, ...enrolled]
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );
}

export interface CurriculumFilterResult {
  isDiploma: boolean;
  department: string | null;
  curriculumLabel: string;
  subjects: string[];
  libraryResources: LibraryResource[];
  notes: SmartNote[];
  flashcards: Flashcard[];
  tasks: StudyTask[];
}

function textMatchesAnyToken(text: string, tokens: string[]): boolean {
  const lower = text.toLowerCase();
  return tokens.some((tok) => tok.length >= 2 && lower.includes(tok));
}

/**
 * Filters Dashboard content (library guides, notes, flashcards, planner tasks)
 * specifically for the learner's Diploma Department or active education curriculum.
 */
export function filterCurriculumContent(params: {
  profile: {
    educationCategory: EducationCategory;
    department?: string;
    groupOrDepartment?: string;
    subjects?: string[];
  } | null;
  libraryResources: LibraryResource[];
  notes: SmartNote[];
  flashcards: Flashcard[];
  tasks: StudyTask[];
}): CurriculumFilterResult {
  const { profile, libraryResources, notes, flashcards, tasks } = params;
  if (!profile) {
    return {
      isDiploma: false,
      department: null,
      curriculumLabel: 'Universal Curriculum',
      subjects: [],
      libraryResources,
      notes,
      flashcards,
      tasks,
    };
  }

  const isDiploma = profile.educationCategory === 'diploma';
  const department = resolveDiplomaDepartment(profile);
  const tax = EDUCATION_TAXONOMIES[profile.educationCategory];
  const subjects = getCurriculumSubjects(profile);
  const subjectLowers = subjects.map((s) => s.toLowerCase());

  const deptMeta = department
    ? DIPLOMA_DEPARTMENTS.find((d) => d.id.toLowerCase() === department.toLowerCase())
    : undefined;
  const deptKeywords = deptMeta
    ? [deptMeta.id.toLowerCase(), ...deptMeta.keywords]
    : department
      ? [department.toLowerCase()]
      : [];

  const allSubjectTokens = Array.from(new Set([...subjectLowers, ...deptKeywords]));

  const scoreResource = (res: LibraryResource): number => {
    const haystack = `${res.title} ${res.subject} ${res.level} ${res.description}`.toLowerCase();
    let score = 0;

    if (isDiploma && department) {
      if (haystack.includes(department.toLowerCase())) score += 100;
      if (deptMeta && textMatchesAnyToken(haystack, deptMeta.keywords)) score += 60;
      if (subjectLowers.some((s) => res.subject.toLowerCase() === s || haystack.includes(s))) {
        score += 45;
      }
      if (res.educationCategory === 'diploma') score += 30;
    } else {
      if (res.educationCategory === profile.educationCategory) score += 60;
      if (subjectLowers.some((s) => res.subject.toLowerCase() === s || haystack.includes(s))) {
        score += 45;
      }
      if (
        profile.groupOrDepartment &&
        haystack.includes(profile.groupOrDepartment.toLowerCase())
      ) {
        score += 35;
      }
    }

    return score;
  };

  const matchedResources = libraryResources
    .map((res) => ({ res, score: scoreResource(res) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.res);

  const matchesItemSubject = (itemSubject: string, extraText = ''): boolean => {
    const subjLower = itemSubject.trim().toLowerCase();
    const combined = `${subjLower} ${extraText.toLowerCase()}`;
    if (subjectLowers.some((s) => subjLower === s || subjLower.includes(s) || s.includes(subjLower))) {
      return true;
    }
    if (isDiploma && deptKeywords.length > 0 && textMatchesAnyToken(combined, deptKeywords)) {
      return true;
    }
    return false;
  };

  const matchedNotes = notes.filter((n) => matchesItemSubject(n.subject, `${n.title} ${n.folder}`));
  const matchedFlashcards = flashcards.filter((c) =>
    matchesItemSubject(c.subject, `${c.deck} ${c.front}`)
  );
  const matchedTasks = tasks.filter((t) => matchesItemSubject(t.subject, t.title));

  // Keep a small token reference so subject matching stays deterministic
  void allSubjectTokens;

  return {
    isDiploma,
    department,
    curriculumLabel: isDiploma && department
      ? `Diploma · ${department}`
      : `${tax.labelEn}${profile.groupOrDepartment ? ` · ${profile.groupOrDepartment}` : ''}`,
    subjects,
    libraryResources: matchedResources,
    notes: matchedNotes,
    flashcards: matchedFlashcards,
    tasks: matchedTasks,
  };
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




