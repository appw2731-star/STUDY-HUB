import { toBengaliDigits } from '../utils/clockAlarmEngine';

export type ExamStreamCategory = 'all' | 'diploma' | 'college' | 'school';
export type ExamUrgencyStatus = 'deadline-soon' | 'open' | 'upcoming' | 'closed';

export interface GovtExamCalendarItem {
  id: string;
  stream: Exclude<ExamStreamCategory, 'all'>;
  isDiplomaPriority: boolean;
  priorityRank: number;
  titleEn: string;
  titleBn: string;
  authorityEn: string;
  authorityBn: string;
  targetAudienceEn: string;
  targetAudienceBn: string;
  applicationDeadline: string; // YYYY-MM-DD
  examDate: string; // YYYY-MM-DD
  examDateLabelEn?: string;
  examDateLabelBn?: string;
  resultPortalNameEn: string;
  resultPortalNameBn: string;
  resultPortalUrl: string;
  applyNoticeUrl: string;
  linkedPortalId: string;
  noteEn: string;
  noteBn: string;
}

export interface GovtExamWithMeta extends GovtExamCalendarItem {
  daysUntilDeadline: number;
  daysUntilExam: number;
  urgency: ExamUrgencyStatus;
}

export const EXAM_STREAM_FILTERS: Array<{
  id: ExamStreamCategory;
  labelEn: string;
  labelBn: string;
}> = [
  { id: 'all', labelEn: 'All Exams', labelBn: 'সব পরীক্ষা' },
  { id: 'diploma', labelEn: 'Diploma (BTEB)', labelBn: 'ডিপ্লোমা (বাকাশিবো)' },
  { id: 'college', labelEn: 'Class 11–12 (HSC)', labelBn: 'একাদশ–দ্বাদশ (এইচএসসি)' },
  { id: 'school', labelEn: 'Class 6–10 (SSC)', labelBn: '৬ষ্ঠ–১০ম (এসএসসি)' },
];

export const GOVT_EXAM_CALENDAR: GovtExamCalendarItem[] = [
  {
    id: 'bteb-diploma-semester-final',
    stream: 'diploma',
    isDiplomaPriority: true,
    priorityRank: 1,
    titleEn: 'Diploma in Engineering Semester Final Exam',
    titleBn: 'ডিপ্লোমা ইন ইঞ্জিনিয়ারিং সেমিস্টার ফাইনাল পরীক্ষা',
    authorityEn: 'Bangladesh Technical Education Board (BTEB)',
    authorityBn: 'বাংলাদেশ কারিগরি শিক্ষা বোর্ড (বাকাশিবো)',
    targetAudienceEn: 'All Technologies (Power, CMT, Electrical, Civil, Mechanical)',
    targetAudienceBn: 'সকল টেকনোলজি (পাওয়ার, কম্পিউটার, ইলেকট্রিক্যাল, সিভিল, মেকানিক্যাল)',
    applicationDeadline: '2026-12-10',
    examDate: '2026-12-28',
    resultPortalNameEn: 'BTEB Official Result Portal',
    resultPortalNameBn: 'বাকাশিবো অফিশিয়াল রেজাল্ট পোর্টাল',
    resultPortalUrl: 'https://bteb.gov.bd/',
    applyNoticeUrl: 'https://bteb.gov.bd/',
    linkedPortalId: 'bteb-portal',
    noteEn: 'Complete online form fill-up through your polytechnic institute before deadline.',
    noteBn: 'নির্ধারিত তারিখের আগে নিজ পলিটেকনিক ইনস্টিটিউটের মাধ্যমে ফরম পূরণ সম্পন্ন করুন।',
  },
  {
    id: 'dte-diploma-stipend-cycle',
    stream: 'diploma',
    isDiplomaPriority: true,
    priorityRank: 2,
    titleEn: 'Polytechnic Diploma Stipend & Grant Application',
    titleBn: 'পলিটেকনিক ডিপ্লোমা উপবৃত্তি ও অনুদান আবেদন',
    authorityEn: 'Directorate of Technical Education (DTE) & PMEAT',
    authorityBn: 'কারিগরি শিক্ষা অধিদপ্তর (ডিটিই) ও শিক্ষা সহায়তা ট্রাস্ট',
    targetAudienceEn: 'Diploma 1st–8th Semester Regular Students',
    targetAudienceBn: 'ডিপ্লোমা ১ম–৮ম সেমিস্টারের নিয়মিত শিক্ষার্থী',
    applicationDeadline: '2026-12-15',
    examDate: '2027-01-10',
    examDateLabelEn: 'Merit Verification',
    examDateLabelBn: 'তালিকা প্রকাশ',
    resultPortalNameEn: 'DTE Notice & Stipend Portal',
    resultPortalNameBn: 'ডিটিই নোটিশ ও উপবৃত্তি পোর্টাল',
    resultPortalUrl: 'https://techedu.gov.bd/',
    applyNoticeUrl: 'https://pmeat.gov.bd/',
    linkedPortalId: 'dte-techedu',
    noteEn: 'Keep 17-digit online birth registration (BDRIS) and active mobile banking ready.',
    noteBn: '১৭ ডিজিটের অনলাইন জন্ম নিবন্ধন ও সচল মোবাইল ব্যাংকিং অ্যাকাউন্ট প্রস্তুত রাখুন।',
  },
  {
    id: 'bteb-diploma-rescrutiny-supp',
    stream: 'diploma',
    isDiplomaPriority: true,
    priorityRank: 3,
    titleEn: 'BTEB Referred & Re-Scrutiny Board Examination',
    titleBn: 'বাকাশিবো রেফার্ড ও বোর্ড খাতা পুনঃনিরীক্ষণ',
    authorityEn: 'Bangladesh Technical Education Board (BTEB)',
    authorityBn: 'বাংলাদেশ কারিগরি শিক্ষা বোর্ড (বাকাশিবো)',
    targetAudienceEn: 'Diploma Probidhan 2016 & 2022 Candidates',
    targetAudienceBn: 'ডিপ্লোমা প্রবিধান ২০১৬ ও ২০২২ পরীক্ষার্থী',
    applicationDeadline: '2026-12-22',
    examDate: '2027-01-20',
    resultPortalNameEn: 'BTEB Re-Scrutiny Results',
    resultPortalNameBn: 'বাকাশিবো পুনঃনিরীক্ষণ রেজাল্ট',
    resultPortalUrl: 'https://bteb.gov.bd/',
    applyNoticeUrl: 'https://bteb.gov.bd/',
    linkedPortalId: 'bteb-portal',
    noteEn: 'Verify subject codes carefully during board challenge or referred subject registration.',
    noteBn: 'খাতা চ্যালেঞ্জ বা রেফার্ড বিষয়ের আবেদনের সময় বিষয় কোড ভালোভাবে যাচাই করুন।',
  },
  {
    id: 'duet-bsc-admission-diploma',
    stream: 'diploma',
    isDiplomaPriority: true,
    priorityRank: 4,
    titleEn: 'DUET B.Sc. Engineering Admission Test (Diploma)',
    titleBn: 'ডুয়েট (DUET) বিএসসি ইঞ্জিনিয়ারিং ভর্তি পরীক্ষা',
    authorityEn: 'Dhaka University of Engineering & Technology (DUET)',
    authorityBn: 'ঢাকা প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয় (ডুয়েট), গাজীপুর',
    targetAudienceEn: 'Diploma in Engineering Graduates (All Departments)',
    targetAudienceBn: 'ডিপ্লোমা ইন ইঞ্জিনিয়ারিং উত্তীর্ণ শিক্ষার্থী (সকল বিভাগ)',
    applicationDeadline: '2027-04-20',
    examDate: '2027-05-15',
    resultPortalNameEn: 'DUET Admission Result Portal',
    resultPortalNameBn: 'ডুয়েট ভর্তি রেজাল্ট পোর্টাল',
    resultPortalUrl: 'https://www.duet.ac.bd/',
    applyNoticeUrl: 'https://www.duet.ac.bd/',
    linkedPortalId: 'dte-techedu',
    noteEn: 'Covers Physics, Chemistry, Mathematics, English, and core Department Technical papers.',
    noteBn: 'পদার্থবিজ্ঞান, রসায়ন, গণিত, ইংরেজি এবং নিজ ডিপার্টমেন্টের টেকনিক্যাল বিষয়ে পরীক্ষা।',
  },
  {
    id: 'bteb-govt-polytechnic-admission',
    stream: 'diploma',
    isDiplomaPriority: true,
    priorityRank: 5,
    titleEn: 'Government Polytechnic Diploma Admission 2027',
    titleBn: 'সরকারি পলিটেকনিক ডিপ্লোমা ভর্তি কার্যক্রম ২০২৭',
    authorityEn: 'Bangladesh Technical Education Board (BTEB)',
    authorityBn: 'বাংলাদেশ কারিগরি শিক্ষা বোর্ড (বাকাশিবো)',
    targetAudienceEn: 'SSC / Equivalent Passed Applicants',
    targetAudienceBn: 'এসএসসি বা সমমান উত্তীর্ণ ভর্তিচ্ছু শিক্ষার্থী',
    applicationDeadline: '2027-06-15',
    examDate: '2027-06-28',
    examDateLabelEn: '1st Merit List',
    examDateLabelBn: '১ম মেধাতালিকা',
    resultPortalNameEn: 'BTEB Admission Result Portal',
    resultPortalNameBn: 'বাকাশিবো ভর্তি ফলাফল পোর্টাল',
    resultPortalUrl: 'https://bteb.gov.bd/',
    applyNoticeUrl: 'https://bteb.gov.bd/',
    linkedPortalId: 'bteb-portal',
    noteEn: 'Apply online with SSC GPA and select preferred polytechnic shifts and technologies.',
    noteBn: 'এসএসসি জিপিএ দিয়ে পছন্দের পলিটেকনিক শিফট ও টেকনোলজি নির্বাচন করে আবেদন করুন।',
  },
  {
    id: 'ssc-public-exam-2027',
    stream: 'school',
    isDiplomaPriority: false,
    priorityRank: 6,
    titleEn: 'SSC & Equivalent Public Board Examination 2027',
    titleBn: 'এসএসসি ও সমমান পাবলিক বোর্ড পরীক্ষা ২০২৭',
    authorityEn: 'Boards of Intermediate & Secondary Education',
    authorityBn: 'মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা বোর্ডসমূহ',
    targetAudienceEn: 'Class 10 / SSC Candidates (Science, Humanities, Business)',
    targetAudienceBn: '১০ম শ্রেণি / এসএসসি পরীক্ষার্থী (বিজ্ঞান, মানবিক, ব্যবসায় শিক্ষা)',
    applicationDeadline: '2026-12-18',
    examDate: '2027-02-15',
    resultPortalNameEn: 'Education Board Results',
    resultPortalNameBn: 'শিক্ষা বোর্ড ফলাফল পোর্টাল',
    resultPortalUrl: 'http://www.educationboardresults.gov.bd/',
    applyNoticeUrl: 'https://dshe.gov.bd/',
    linkedPortalId: 'education-board-results',
    noteEn: 'Verify registration card details and complete school form fill-up before closing date.',
    noteBn: 'রেজিস্ট্রেশন কার্ডের তথ্য যাচাই করে বিদ্যালয়ের মাধ্যমে ফরম পূরণ সম্পন্ন করুন।',
  },
  {
    id: 'hsc-public-exam-2027',
    stream: 'college',
    isDiplomaPriority: false,
    priorityRank: 7,
    titleEn: 'HSC & Equivalent Public Board Examination 2027',
    titleBn: 'এইচএসসি ও সমমান পাবলিক বোর্ড পরীক্ষা ২০২৭',
    authorityEn: 'Boards of Intermediate & Secondary Education',
    authorityBn: 'মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা বোর্ডসমূহ',
    targetAudienceEn: 'Class 12 / HSC Candidates (All Education Boards)',
    targetAudienceBn: 'দ্বাদশ শ্রেণি / এইচএসসি পরীক্ষার্থী (সকল শিক্ষা বোর্ড)',
    applicationDeadline: '2027-03-10',
    examDate: '2027-06-20',
    resultPortalNameEn: 'eBoardResults Marksheet Portal',
    resultPortalNameBn: 'ই-বোর্ড রেজাল্ট ও মার্কশিট পোর্টাল',
    resultPortalUrl: 'https://eboardresults.com/v2/home',
    applyNoticeUrl: 'https://dshe.gov.bd/',
    linkedPortalId: 'eboard-results',
    noteEn: 'Check board test exam pass requirements and practical exam schedule from your college.',
    noteBn: 'কলেজের নির্বাচনী পরীক্ষার ফলাফল ও ব্যবহারিক পরীক্ষার সময়সূচি আগে থেকেই জেনে নিন।',
  },
  {
    id: 'xi-class-admission-2027',
    stream: 'college',
    isDiplomaPriority: false,
    priorityRank: 8,
    titleEn: 'XI Class Central College Admission 2027',
    titleBn: 'একাদশ শ্রেণি কেন্দ্রীয় কলেজ ভর্তি ২০২৭',
    authorityEn: 'Dhaka Education Board (Central Admission Committee)',
    authorityBn: 'ঢাকা শিক্ষা বোর্ড (কেন্দ্রীয় ভর্তি কমিটি)',
    targetAudienceEn: 'SSC Passed Students Entering Class 11',
    targetAudienceBn: 'এসএসসি উত্তীর্ণ একাদশ শ্রেণির ভর্তিচ্ছু শিক্ষার্থী',
    applicationDeadline: '2027-05-30',
    examDate: '2027-06-12',
    examDateLabelEn: '1st Merit Result',
    examDateLabelBn: '১ম মেধাতালিকা',
    resultPortalNameEn: 'XI Class Admission Portal',
    resultPortalNameBn: 'একাদশ শ্রেণি ভর্তি পোর্টাল',
    resultPortalUrl: 'https://xiclassadmission.gov.bd/',
    applyNoticeUrl: 'https://xiclassadmission.gov.bd/',
    linkedPortalId: 'xi-class-admission',
    noteEn: 'Select 5–10 colleges in order of preference and confirm registration fee online.',
    noteBn: 'পছন্দক্রম অনুযায়ী ৫ থেকে ১০টি কলেজ নির্বাচন করে অনলাইনে নিশ্চায়ন সম্পন্ন করুন।',
  },
];

const BN_MONTHS = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
];

const EN_MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function parseIsoDayUtc(isoDate: string): number {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return 0;
  return Date.UTC(parts[0], parts[1] - 1, parts[2]);
}

function getReferenceDayUtc(referenceDate: Date): number {
  return Date.UTC(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
}

/**
 * Computes signed whole days from referenceDate to an ISO YYYY-MM-DD target date.
 */
export function computeDaysUntilIsoDate(isoDate: string, referenceDate: Date = new Date()): number {
  const targetUtc = parseIsoDayUtc(isoDate);
  const refUtc = getReferenceDayUtc(referenceDate);
  return Math.round((targetUtc - refUtc) / 86_400_000);
}

/**
 * Categorizes exam application urgency relative to a reference date.
 */
export function getExamUrgencyStatus(
  exam: Pick<GovtExamCalendarItem, 'applicationDeadline'>,
  referenceDate: Date = new Date()
): ExamUrgencyStatus {
  const days = computeDaysUntilIsoDate(exam.applicationDeadline, referenceDate);
  if (days < 0) return 'closed';
  if (days <= 21) return 'deadline-soon';
  if (days <= 60) return 'open';
  return 'upcoming';
}

/**
 * Formats an ISO YYYY-MM-DD calendar date cleanly in English or pure Bengali with Bengali digits.
 */
export function formatExamCalendarDate(isoDate: string, lang: 'en' | 'bn'): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return isoDate;
  const [year, month, day] = parts;
  if (lang === 'bn') {
    const monthName = BN_MONTHS[month - 1] ?? '';
    return `${toBengaliDigits(day)} ${monthName} ${toBengaliDigits(year)}`;
  }
  const monthName = EN_MONTHS_SHORT[month - 1] ?? '';
  return `${day} ${monthName} ${year}`;
}

export interface PrioritizeExamsOptions {
  streamFilter?: ExamStreamCategory;
  searchQuery?: string;
  prioritizeDiploma?: boolean;
  referenceDate?: Date;
}

/**
 * Filters and sorts Government Exam Calendar items with explicit Diploma (BTEB) prioritization.
 */
export function prioritizeGovtExams(
  exams: GovtExamCalendarItem[],
  options: PrioritizeExamsOptions = {}
): GovtExamWithMeta[] {
  const {
    streamFilter = 'all',
    searchQuery = '',
    prioritizeDiploma = true,
    referenceDate = new Date(),
  } = options;

  const q = searchQuery.trim().toLowerCase();

  const enriched: GovtExamWithMeta[] = exams
    .filter((exam) => {
      if (streamFilter !== 'all' && exam.stream !== streamFilter) return false;
      if (!q) return true;
      const haystack = [
        exam.titleEn,
        exam.titleBn,
        exam.authorityEn,
        exam.authorityBn,
        exam.targetAudienceEn,
        exam.targetAudienceBn,
        exam.resultPortalNameEn,
        exam.resultPortalNameBn,
        exam.noteEn,
        exam.noteBn,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    })
    .map((exam) => ({
      ...exam,
      daysUntilDeadline: computeDaysUntilIsoDate(exam.applicationDeadline, referenceDate),
      daysUntilExam: computeDaysUntilIsoDate(exam.examDate, referenceDate),
      urgency: getExamUrgencyStatus(exam, referenceDate),
    }));

  return enriched.sort((a, b) => {
    // Closed exams sink to the bottom
    const aClosed = a.urgency === 'closed' ? 1 : 0;
    const bClosed = b.urgency === 'closed' ? 1 : 0;
    if (aClosed !== bClosed) return aClosed - bClosed;

    // When Diploma prioritization is enabled, Diploma/BTEB exams strictly lead
    if (prioritizeDiploma) {
      const aDip = a.isDiplomaPriority ? 0 : 1;
      const bDip = b.isDiplomaPriority ? 0 : 1;
      if (aDip !== bDip) return aDip - bDip;
    }

    // Within the same priority tier, sort by nearest application deadline
    if (a.daysUntilDeadline !== b.daysUntilDeadline) {
      return a.daysUntilDeadline - b.daysUntilDeadline;
    }

    return a.priorityRank - b.priorityRank;
  });
}
