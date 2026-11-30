export type GovtPortalCategory =
  | 'all'
  | 'results'
  | 'diploma'
  | 'books-admission'
  | 'scholarship-citizen';

export interface GovtPortalItem {
  id: string;
  category: Exclude<GovtPortalCategory, 'all'>;
  forStreams: ('school' | 'college' | 'diploma')[];
  titleEn: string;
  titleBn: string;
  departmentEn: string;
  departmentBn: string;
  descriptionEn: string;
  descriptionBn: string;
  servicesEn: [string, string, string];
  servicesBn: [string, string, string];
  hotlineEn: string;
  hotlineBn: string;
  url: string;
  domain: string;
}

export const GOVT_PORTAL_CATEGORIES: {
  id: GovtPortalCategory;
  labelEn: string;
  labelBn: string;
}[] = [
  { id: 'all', labelEn: 'All Portals', labelBn: 'সকল সেবা' },
  { id: 'results', labelEn: 'Board Results', labelBn: 'বোর্ড রেজাল্ট' },
  { id: 'diploma', labelEn: 'Diploma & BTEB', labelBn: 'ডিপ্লোমা ও কারিগরি' },
  { id: 'books-admission', labelEn: 'Books & Admission', labelBn: 'বই ও ভর্তি' },
  { id: 'scholarship-citizen', labelEn: 'Stipends & Citizen', labelBn: 'উপবৃত্তি ও নাগরিক' },
];

export const GOVT_STUDENT_PORTALS: GovtPortalItem[] = [
  {
    id: 'ministry-of-education',
    category: 'books-admission',
    forStreams: ['school', 'college', 'diploma'],
    titleEn: 'Ministry of Education (MoE)',
    titleBn: 'শিক্ষা মন্ত্রণালয়, বাংলাদেশ',
    departmentEn: 'Secondary & Higher Education Division (SHED)',
    departmentBn: 'মাধ্যমিক ও উচ্চ শিক্ষা বিভাগ, গণপ্রজাতন্ত্রী বাংলাদেশ সরকার',
    descriptionEn:
      'Central portal of the Ministry of Education for national education policies, public exam circulars, academic holidays, and official notifications.',
    descriptionBn:
      'জাতীয় শিক্ষানীতি, পাবলিক পরীক্ষার সরকারি নির্দেশনা, শিক্ষাপ্রতিষ্ঠানের ছুটির তালিকা এবং গুরুত্বপূর্ণ সরকারি প্রজ্ঞাপনের মূল ওয়েবসাইট।',
    servicesEn: [
      'Official national exam & holiday circulars',
      'Secondary, Higher Secondary & Scholarship orders',
      'Direct links to all education boards & directorates',
    ],
    servicesBn: [
      'জাতীয় পরীক্ষা ও ছুটির অফিশিয়াল প্রজ্ঞাপন',
      'মাধ্যমিক, উচ্চমাধ্যমিক ও বৃত্তি সংক্রান্ত নির্দেশনা',
      'সকল শিক্ষা বোর্ড ও অধিদপ্তরের সমন্বিত তথ্য',
    ],
    hotlineEn: '333',
    hotlineBn: '৩৩৩',
    url: 'https://shed.gov.bd/',
    domain: 'shed.gov.bd',
  },
  {
    id: 'tmed-technical-division',
    category: 'diploma',
    forStreams: ['diploma'],
    titleEn: 'Technical & Madrasah Education Division (TMED)',
    titleBn: 'কারিগরি ও মাদ্রাসা শিক্ষা বিভাগ',
    departmentEn: 'Ministry of Education, Bangladesh',
    departmentBn: 'শিক্ষা মন্ত্রণালয়, গণপ্রজাতন্ত্রী বাংলাদেশ সরকার',
    descriptionEn:
      'Official Ministry division overseeing Diploma in Engineering education, polytechnic curriculum policies, stipends, and technical scholarships.',
    descriptionBn:
      'ডিপ্লোমা ইন ইঞ্জিনিয়ারিং শিক্ষা, পলিটেকনিক কারিকুলাম নীতিমালা, কারিগরি উপবৃত্তি এবং সরকারি প্রজ্ঞাপনের অফিশিয়াল মন্ত্রণালয় পোর্টাল।',
    servicesEn: [
      'Diploma & polytechnic national policy circulars',
      'Technical education stipend & scholarship directives',
      'Official orders for government & private polytechnics',
    ],
    servicesBn: [
      'ডিপ্লোমা ও পলিটেকনিক শিক্ষার সরকারি পরিপত্র',
      'কারিগরি উপবৃত্তি ও মেধাবৃত্তির নির্দেশনা',
      'সরকারি ও বেসরকারি পলিটেকনিক সংক্রান্ত প্রজ্ঞাপন',
    ],
    hotlineEn: '333',
    hotlineBn: '৩৩৩',
    url: 'https://tmed.gov.bd/',
    domain: 'tmed.gov.bd',
  },
  {
    id: 'education-board-results',
    category: 'results',
    forStreams: ['school', 'college', 'diploma'],
    titleEn: 'Education Board Results',
    titleBn: 'শিক্ষা বোর্ড ফলাফল পোর্টাল',
    departmentEn: 'Ministry of Education, Bangladesh',
    departmentBn: 'শিক্ষা মন্ত্রণালয়, গণপ্রজাতন্ত্রী বাংলাদেশ সরকার',
    descriptionEn:
      'Official portal for checking SSC, HSC, Dakhil, Alim, and Technical Board examination results with roll and registration numbers.',
    descriptionBn:
      'এসএসসি, এইচএসসি, দাখিল, আলিম এবং কারিগরি বোর্ডের পরীক্ষার ফলাফল দেখার অফিশিয়াল সরকারি ওয়েবসাইট।',
    servicesEn: [
      'SSC, HSC & Technical Board exam results',
      'Subject-wise grade sheet verification',
      'Instant lookup by roll and registration ID',
    ],
    servicesBn: [
      'এসএসসি, এইচএসসি ও কারিগরি পরীক্ষার রেজাল্ট',
      'বিষয়ভিত্তিক গ্রেড ও ফলাফল যাচাই',
      'রোল ও রেজিস্ট্রেশন নম্বর দিয়ে দ্রুত ফলাফল',
    ],
    hotlineEn: '333',
    hotlineBn: '৩৩৩',
    url: 'http://www.educationboardresults.gov.bd/',
    domain: 'educationboardresults.gov.bd',
  },
  {
    id: 'eboard-results',
    category: 'results',
    forStreams: ['school', 'college', 'diploma'],
    titleEn: 'eBoardResults Marksheet Portal',
    titleBn: 'ই-বোর্ড রেজাল্ট ও মার্কশিট বাতায়ন',
    departmentEn: 'Web Based Result Publication System',
    departmentBn: 'ওয়েব ভিত্তিক ফলাফল প্রকাশনা ব্যবস্থা',
    descriptionEn:
      'Detailed subject-wise marksheet download, institution result sheet, and board-wide statistics for all education boards.',
    descriptionBn:
      'সকল শিক্ষা বোর্ডের বিস্তারিত নম্বরপত্রসহ (মার্কশিট) ফলাফল ও প্রতিষ্ঠানের ফলাফল ডাউনলোডের পোর্টাল।',
    servicesEn: [
      'Full marksheet with subject numbers',
      'Institution & center-wise result sheets',
      'Board analytics and pass-rate summaries',
    ],
    servicesBn: [
      'বিষয়ভিত্তিক নম্বরসহ পূর্ণাঙ্গ মার্কশিট',
      'প্রতিষ্ঠান ও কেন্দ্রভিত্তিক ফলাফল শিট',
      'বোর্ড ভিত্তিক ফলাফল পরিসংখ্যান',
    ],
    hotlineEn: '333',
    hotlineBn: '৩৩৩',
    url: 'https://eboardresults.com/v2/home',
    domain: 'eboardresults.com',
  },
  {
    id: 'bteb-portal',
    category: 'diploma',
    forStreams: ['diploma'],
    titleEn: 'Bangladesh Technical Education Board (BTEB)',
    titleBn: 'বাংলাদেশ কারিগরি শিক্ষা বোর্ড (বাকাশিবো)',
    departmentEn: 'Technical & Madrasah Education Division',
    departmentBn: 'কারিগরি ও মাদ্রাসা শিক্ষা বিভাগ, শিক্ষা মন্ত্রণালয়',
    descriptionEn:
      'Official hub for Diploma in Engineering exam routines, semester results, probidhan syllabus, registration, and board notices.',
    descriptionBn:
      'ডিপ্লোমা ইন ইঞ্জিনিয়ারিং পরীক্ষার রুটিন, সেমিস্টার রেজাল্ট, প্রবিধান সিলেবাস, রেজিস্ট্রেশন ও জরুরি নোটিশ বাতায়ন।',
    servicesEn: [
      'Diploma semester results & exam routines',
      'Official Probidhan 2022 curriculum & syllabus',
      'Student registration, admit card & board notices',
    ],
    servicesBn: [
      'ডিপ্লোমা সেমিস্টার রেজাল্ট ও পরীক্ষার রুটিন',
      'অফিশিয়াল প্রবিধান ২০২২ সিলেবাস ও কারিকুলাম',
      'রেজিস্ট্রেশন, প্রবেশপত্র ও বোর্ডের জরুরি নোটিশ',
    ],
    hotlineEn: '02-55006522',
    hotlineBn: '০২-৫৫০০৬৫২২',
    url: 'https://bteb.gov.bd/',
    domain: 'bteb.gov.bd',
  },
  {
    id: 'dte-techedu',
    category: 'diploma',
    forStreams: ['diploma'],
    titleEn: 'Directorate of Technical Education (DTE)',
    titleBn: 'কারিগরি শিক্ষা অধিদপ্তর (ডিটিই)',
    departmentEn: 'Directorate of Technical Education, Bangladesh',
    departmentBn: 'কারিগরি শিক্ষা অধিদপ্তর, গণপ্রজাতন্ত্রী বাংলাদেশ সরকার',
    descriptionEn:
      'Polytechnic institute admission notices, diploma student stipends, institute transfers, and official technical circulars.',
    descriptionBn:
      'পলিটেকনিক ইনস্টিটিউট ভর্তি, ডিপ্লোমা শিক্ষার্থীদের উপবৃত্তি, বদলি ও সরকারি কারিগরি পরিপত্রের পোর্টাল।',
    servicesEn: [
      'Government polytechnic admission & circulars',
      'Diploma student stipend & scholarship notices',
      'Institute transfer & industrial attachment orders',
    ],
    servicesBn: [
      'সরকারি পলিটেকনিক ভর্তি ও নির্দেশিকা',
      'ডিপ্লোমা শিক্ষার্থীদের উপবৃত্তি ও বৃত্তি নোটিশ',
      'প্রতিষ্ঠান বদলি ও ইন্ডাস্ট্রিয়াল অ্যাটাচমেন্ট তথ্য',
    ],
    hotlineEn: '333',
    hotlineBn: '৩৩৩',
    url: 'https://techedu.gov.bd/',
    domain: 'techedu.gov.bd',
  },
  {
    id: 'nctb-books',
    category: 'books-admission',
    forStreams: ['school', 'college'],
    titleEn: 'NCTB Digital Textbooks Portal',
    titleBn: 'জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (এনসিটিবি)',
    departmentEn: 'National Curriculum & Textbook Board',
    departmentBn: 'জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড, বাংলাদেশ',
    descriptionEn:
      'Download official government PDF textbooks for Classes 6 to 12, teacher guides, and national curriculum updates free of cost.',
    descriptionBn:
      '৬ষ্ঠ থেকে ১২শ শ্রেণির সকল সরকারি পাঠ্যবইয়ের ফ্রি পিডিএফ (PDF), শিক্ষক নির্দেশিকা ও শিক্ষাক্রম তথ্য।',
    servicesEn: [
      'Free Class 6–10 & HSC official PDF textbooks',
      'Updated syllabus and curriculum manuals',
      'Bengali & English version textbook archive',
    ],
    servicesBn: [
      '৬ষ্ঠ থেকে ১২শ শ্রেণির ফ্রি পিডিএফ পাঠ্যবই',
      'সর্বশেষ সিলেবাস ও শিক্ষাক্রম নির্দেশিকা',
      'বাংলা ও ইংরেজি ভার্সনের সম্পূর্ণ বইয়ের তালিকা',
    ],
    hotlineEn: '02-223384019',
    hotlineBn: '০২-২২৩৩৮৪০১৯',
    url: 'https://nctb.gov.bd/',
    domain: 'nctb.gov.bd',
  },
  {
    id: 'xi-class-admission',
    category: 'books-admission',
    forStreams: ['school', 'college'],
    titleEn: 'XI Class College Admission System',
    titleBn: 'একাদশ শ্রেণি কলেজ ভর্তি সিস্টেম',
    departmentEn: 'Board of Intermediate & Secondary Education',
    departmentBn: 'মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা বোর্ড, ঢাকা',
    descriptionEn:
      'Centralized online application portal for SSC graduates applying to Class 11 (HSC) colleges across Bangladesh.',
    descriptionBn:
      'এসএসসি উত্তীর্ণ শিক্ষার্থীদের একাদশ শ্রেণিতে (কলেজ) অনলাইন আবেদন, মেধাতালিকা ও নিশ্চায়ন পোর্টাল।',
    servicesEn: [
      'Online HSC college admission application',
      'Merit list checking & college migration status',
      'Seat availability and admission guidelines',
    ],
    servicesBn: [
      'একাদশ শ্রেণিতে অনলাইন ভর্তি আবেদন',
      'মেধাতালিকা যাচাই ও মাইগ্রেশন তথ্য',
      'কলেজভিত্তিক আসন সংখ্যা ও ভর্তি নির্দেশিকা',
    ],
    hotlineEn: '333',
    hotlineBn: '৩৩৩',
    url: 'https://xiclassadmission.gov.bd/',
    domain: 'xiclassadmission.gov.bd',
  },
  {
    id: 'dshe-portal',
    category: 'books-admission',
    forStreams: ['school', 'college'],
    titleEn: 'Directorate of Secondary & Higher Education (DSHE)',
    titleBn: 'মাধ্যমিক ও উচ্চ শিক্ষা অধিদপ্তর (মাউশি)',
    departmentEn: 'Secondary & Higher Education Division',
    departmentBn: 'মাধ্যমিক ও উচ্চ শিক্ষা বিভাগ, শিক্ষা মন্ত্রণালয়',
    descriptionEn:
      'Official portal for Class 6–12 academic calendars, holiday notices, student scholarships, and school-college announcements.',
    descriptionBn:
      '৬ষ্ঠ থেকে ১২শ শ্রেণির স্কুল-কলেজের নোটিশ, শিক্ষাপঞ্জি, বৃত্তির ফলাফল এবং একাডেমিক নির্দেশনার মূল পোর্টাল।',
    servicesEn: [
      'School & college academic calendar and notices',
      'Merit & general scholarship result lists',
      'Official circulars for students and guardians',
    ],
    servicesBn: [
      'স্কুল ও কলেজের শিক্ষাপঞ্জি এবং ছুটির নোটিশ',
      'মেধা ও সাধারণ বৃত্তির ফলাফল তালিকা',
      'শিক্ষার্থী ও অভিভাবকদের জন্য সরকারি পরিপত্র',
    ],
    hotlineEn: '16135',
    hotlineBn: '১৬১৩৫',
    url: 'https://dshe.gov.bd/',
    domain: 'dshe.gov.bd',
  },
  {
    id: 'muktopaath',
    category: 'books-admission',
    forStreams: ['school', 'college', 'diploma'],
    titleEn: 'Muktopaath National E-Learning',
    titleBn: 'মুক্তপাঠ জাতীয় ই-লার্নিং প্ল্যাটফর্ম',
    departmentEn: 'a2i — Aspire to Innovate, ICT Division',
    departmentBn: 'এটুআই (a2i), তথ্য ও যোগাযোগ প্রযুক্তি বিভাগ',
    descriptionEn:
      'Government online learning portal offering free skill development courses, digital certificates, and academic tutorials.',
    descriptionBn:
      'শিক্ষার্থীদের জন্য সরকারি ফ্রি অনলাইন কোর্স, দক্ষতা উন্নয়ন প্রশিক্ষণ এবং সরকারি সার্টিফিকেট অর্জনের প্ল্যাটফর্ম।',
    servicesEn: [
      'Free government-certified online courses',
      'ICT, programming, language & career skills',
      'Downloadable verified digital certificates',
    ],
    servicesBn: [
      'বিনামূল্যে সরকারি অনলাইন দক্ষতা কোর্স',
      'আইসিটি, প্রোগ্রামিং, ভাষা ও ক্যারিয়ার প্রশিক্ষণ',
      'অনলাইন যাচাইযোগ্য সরকারি সার্টিফিকেট',
    ],
    hotlineEn: '333',
    hotlineBn: '৩৩৩',
    url: 'https://muktopaath.gov.bd/',
    domain: 'muktopaath.gov.bd',
  },
  {
    id: 'pmeat-stipend',
    category: 'scholarship-citizen',
    forStreams: ['school', 'college', 'diploma'],
    titleEn: 'Education Assistance Trust (PMEAT)',
    titleBn: 'শিক্ষা সহায়তা ট্রাস্ট (উপবৃত্তি ও অনুদান)',
    departmentEn: 'Ministry of Education, Bangladesh',
    departmentBn: 'শিক্ষা মন্ত্রণালয়, গণপ্রজাতন্ত্রী বাংলাদেশ সরকার',
    descriptionEn:
      'Apply for government stipends, admission financial assistance, and emergency medical grants for Class 6–12 & Diploma students.',
    descriptionBn:
      '৬ষ্ঠ থেকে ১২শ শ্রেণি ও ডিপ্লোমা শিক্ষার্থীদের উপবৃত্তি, ভর্তি সহায়তা এবং চিকিৎসা অনুদানের অনলাইন আবেদন পোর্টাল।',
    servicesEn: [
      'Online student stipend & tuition aid application',
      'Admission financial grant for meritorious students',
      'Emergency medical assistance for students',
    ],
    servicesBn: [
      'অনলাইনে শিক্ষার্থী উপবৃত্তি ও সহায়তা আবেদন',
      'ভর্তি সহায়তা ও আর্থিক অনুদান কার্যক্রম',
      'শিক্ষার্থীদের জরুরি চিকিৎসা অনুদান সেবা',
    ],
    hotlineEn: '02-41024053',
    hotlineBn: '০২-৪১০২৪০৫৩',
    url: 'https://pmeat.gov.bd/',
    domain: 'pmeat.gov.bd',
  },
  {
    id: 'bangladesh-national-portal',
    category: 'scholarship-citizen',
    forStreams: ['school', 'college', 'diploma'],
    titleEn: 'Bangladesh National Web Portal',
    titleBn: 'বাংলাদেশ জাতীয় তথ্য বাতায়ন',
    departmentEn: 'Government of the People’s Republic of Bangladesh',
    departmentBn: 'গণপ্রজাতন্ত্রী বাংলাদেশ সরকার',
    descriptionEn:
      'Unified directory connecting every ministry, division, district, upazila office, and citizen e-service across Bangladesh.',
    descriptionBn:
      'সকল মন্ত্রণালয়, অধিদপ্তর, জেলা ও উপজেলা প্রশাসনের সমন্বিত তথ্য, সরকারি ফরম ও নাগরিক সেবার জাতীয় বাতায়ন।',
    servicesEn: [
      'Directory of all ministries & education offices',
      'Downloadable official government forms',
      'District, upazila & public service updates',
    ],
    servicesBn: [
      'সকল মন্ত্রণালয় ও শিক্ষা অফিসের ওয়েবসাইট তালিকা',
      'প্রয়োজনীয় সরকারি আবেদন ফরম ডাউনলোড',
      'জেলা, উপজেলা ও নাগরিক সেবার সমন্বিত তথ্য',
    ],
    hotlineEn: '333',
    hotlineBn: '৩৩৩',
    url: 'https://bangladesh.gov.bd/',
    domain: 'bangladesh.gov.bd',
  },
  {
    id: 'bdris-birth-reg',
    category: 'scholarship-citizen',
    forStreams: ['school', 'college', 'diploma'],
    titleEn: 'Birth Registration Portal (BDRIS)',
    titleBn: 'জন্ম ও মৃত্যু নিবন্ধন বাতায়ন (বিডিআরআইএস)',
    departmentEn: 'Office of the Registrar General, Local Govt Division',
    departmentBn: 'রেজিস্ট্রার জেনারেলের কার্যালয়, স্থানীয় সরকার বিভাগ',
    descriptionEn:
      'Verify online birth certificates, apply for new registration, or submit corrections needed for board registration and stipends.',
    descriptionBn:
      'বোর্ড রেজিস্ট্রেশন ও উপবৃত্তির জন্য অনলাইন জন্ম নিবন্ধন যাচাই, নতুন আবেদন এবং তথ্য সংশোধনের সরকারি পোর্টাল।',
    servicesEn: [
      'Online birth certificate verification (17-digit)',
      'Name, date of birth & guardian info correction',
      'Track application status with application ID',
    ],
    servicesBn: [
      '১৭ ডিজিটের অনলাইন জন্ম নিবন্ধন যাচাই',
      'নাম, জন্ম তারিখ ও পিতা-মাতার তথ্য সংশোধন',
      'আবেদন নম্বর দিয়ে আবেদনের বর্তমান অবস্থা দেখা',
    ],
    hotlineEn: '333',
    hotlineBn: '৩৩৩',
    url: 'https://bdris.gov.bd/',
    domain: 'bdris.gov.bd',
  },
  {
    id: 'national-helpline',
    category: 'scholarship-citizen',
    forStreams: ['school', 'college', 'diploma'],
    titleEn: 'National Helpdesk & Citizen Support (333 / 999)',
    titleBn: 'জাতীয় হেল্পডেস্ক ও জরুরি সেবা (৩৩৩ / ৯৯৯)',
    departmentEn: 'National Emergency & Information Service',
    departmentBn: 'জাতীয় তথ্য ও জরুরি সেবা, বাংলাদেশ সরকার',
    descriptionEn:
      '24/7 government citizen information helpline (333), emergency police/fire/ambulance (999), and student digital safety guidance.',
    descriptionBn:
      '২৪ ঘন্টা সরকারি তথ্য সেবা (৩৩৩), জরুরি পুলিশ-ফায়ার-অ্যাম্বুলেন্স (৯৯৯) এবং শিক্ষার্থীদের অনলাইন নিরাপত্তা সহায়তা।',
    servicesEn: [
      '24/7 citizen & student info helpline (Dial 333)',
      'Emergency police, fire & ambulance (Dial 999)',
      'Cyber safety & social issue reporting portal',
    ],
    servicesBn: [
      '২৪ ঘন্টা সরকারি ও শিক্ষার্থী তথ্য সেবা (৩৩৩)',
      'জরুরি পুলিশ, ফায়ার সার্ভিস ও অ্যাম্বুলেন্স (৯৯৯)',
      'সাইবার নিরাপত্তা ও সামাজিক সমস্যা সমাধান সহায়তা',
    ],
    hotlineEn: '999 / 333',
    hotlineBn: '৯৯৯ / ৩৩৩',
    url: 'https://nhd.gov.bd/',
    domain: 'nhd.gov.bd',
  },
];

export function filterGovtPortals(
  portals: GovtPortalItem[],
  category: GovtPortalCategory,
  query: string
): GovtPortalItem[] {
  const normalized = query.trim().toLowerCase();
  return portals.filter((portal) => {
    const matchesCategory = category === 'all' || portal.category === category;
    if (!matchesCategory) return false;
    if (!normalized) return true;

    const haystack = [
      portal.titleEn,
      portal.titleBn,
      portal.departmentEn,
      portal.departmentBn,
      portal.descriptionEn,
      portal.descriptionBn,
      portal.domain,
      portal.hotlineEn,
      portal.hotlineBn,
      ...portal.servicesEn,
      ...portal.servicesBn,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalized);
  });
}
