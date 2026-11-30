import type { LanguageCode, NavSection } from '../types/study';

export const TRANSLATIONS: Record<
  LanguageCode,
  {
    tagline: string;
    welcomeBack: string;
    createAccount: string;
    signIn: string;
    signUp: string;
    googleSignIn: string;
    forgotPassword: string;
    rememberMe: string;
    continueGuest: string;
    nav: Record<NavSection, string>;
    dashboard: {
      greeting: string;
      todayGoals: string;
      continueLearning: string;
      aiShortcut: string;
      recentNotes: string;
      upcomingExams: string;
      studyProgress: string;
      dailyChallenge: string;
      quickLaunch: string;
    };
    common: {
      save: string;
      cancel: string;
      delete: string;
      search: string;
      loading: string;
      empty: string;
      offline: string;
      language: string;
      theme: string;
      logout: string;
      editProfile: string;
    };
  }
> = {
  en: {
    tagline: 'Smart Study App for Class 6–12 & Diploma Students',
    welcomeBack: 'Welcome Back',
    createAccount: 'Create Your Study Account',
    signIn: 'Sign In',
    signUp: 'Create Account',
    googleSignIn: 'Continue with Google',
    forgotPassword: 'Forgot password?',
    rememberMe: 'Remember me',
    continueGuest: 'Use Offline Workspace',
    nav: {
      dashboard: 'Home',
      'govt-services': 'Govt Services',
      'ai-teacher': 'AI Teacher',
      notes: 'Smart Notes',
      flashcards: 'Flashcards',
      mindmap: 'Mind Maps',
      exams: 'Exams & Quiz',
      planner: 'Study Planner',
      focus: 'Focus Zone',
      library: 'Library',
      community: 'Community',
      career: 'Career Explorer',
      progress: 'Progress',
      settings: 'Profile & Settings',
      admin: 'Admin',
    },
    dashboard: {
      greeting: 'Ready to learn',
      todayGoals: "Today's Study Goal",
      continueLearning: 'Continue Learning',
      aiShortcut: 'Ask AI Teacher',
      recentNotes: 'Recent Notes',
      upcomingExams: 'Upcoming Study & Exams',
      studyProgress: 'Study Progress',
      dailyChallenge: 'Daily Study Challenge',
      quickLaunch: 'Quick Study Tools',
    },
    common: {
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      search: 'Search',
      loading: 'Loading...',
      empty: 'Nothing here yet',
      offline: 'Offline Ready',
      language: 'Language',
      theme: 'Appearance',
      logout: 'Log Out',
      editProfile: 'Edit Education Profile',
    },
  },
  bn: {
    tagline: '৬ষ্ঠ–১২শ শ্রেণি ও ডিপ্লোমা শিক্ষার্থীদের স্মার্ট পড়াশোনার অ্যাপ',
    welcomeBack: 'আবার স্বাগতম',
    createAccount: 'নতুন অ্যাকাউন্ট তৈরি করুন',
    signIn: 'লগইন করুন',
    signUp: 'অ্যাকাউন্ট খুলুন',
    googleSignIn: 'গুগল দিয়ে চালিয়ে যান',
    forgotPassword: 'পাসওয়ার্ড ভুলে গেছেন?',
    rememberMe: 'আমাকে মনে রাখুন',
    continueGuest: 'অফলাইনে ব্যবহার করুন',
    nav: {
      dashboard: 'হোম ড্যাশবোর্ড',
      'govt-services': 'সরকারি সেবা',
      'ai-teacher': 'এআই শিক্ষক',
      notes: 'স্মার্ট নোটস',
      flashcards: 'ফ্ল্যাশকার্ড',
      mindmap: 'মাইন্ড ম্যাপ',
      exams: 'পরীক্ষা ও কুইজ',
      planner: 'স্টাডি প্ল্যানার',
      focus: 'ফোকাস জোন',
      library: 'লাইব্রেরি',
      community: 'কমিউনিটি',
      career: 'ক্যারিয়ার গাইড',
      progress: 'অগ্রগতি',
      settings: 'প্রোফাইল ও সেটিংস',
      admin: 'অ্যাডমিন',
    },
    dashboard: {
      greeting: 'শেখার জন্য প্রস্তুত',
      todayGoals: 'আজকের পড়াশোনার লক্ষ্য',
      continueLearning: 'পড়াশোনা চালিয়ে যান',
      aiShortcut: 'এআই শিক্ষককে প্রশ্ন করুন',
      recentNotes: 'সাম্প্রতিক নোটস',
      upcomingExams: 'আসন্ন পরীক্ষা ও রুটিন',
      studyProgress: 'অগ্রগতির সারাংশ',
      dailyChallenge: 'দৈনিক চ্যালেঞ্জ',
      quickLaunch: 'প্রয়োজনীয় শিক্ষা টুলস',
    },
    common: {
      save: 'সংরক্ষণ করুন',
      cancel: 'বাতিল',
      delete: 'মুছুন',
      search: 'খুঁজুন',
      loading: 'লোড হচ্ছে...',
      empty: 'এখনো কোনো তথ্য নেই',
      offline: 'অফলাইন সংরক্ষিত',
      language: 'ভাষা',
      theme: 'থিম',
      logout: 'লগআউট',
      editProfile: 'শিক্ষা প্রোফাইল পরিবর্তন',
    },
  },
};

export const MOTIVATIONAL_QUOTES: Record<LanguageCode, string[]> = {
  en: [
    'Small, consistent 25-minute sessions build lasting mastery faster than last-minute cramming.',
    'Explain a concept in your own words—if you can teach it simply, you truly understand it.',
    'Every question you ask opens a bridge between curiosity and mastery.',
    'Protect your rest as carefully as your study time; memory consolidates during deep sleep.',
  ],
  bn: [
    'প্রতিদিন নিয়মিত ২৫ মিনিট মনোযোগ দিয়ে পড়া একসাথে অনেক ঘণ্টা মুখস্থ করার চেয়ে বেশি কার্যকর।',
    'যেকোনো বিষয় নিজের ভাষায় ব্যাখ্যা করতে পারলেই বুঝবেন আপনার ধারণা স্পষ্ট হয়েছে।',
    'প্রতিটি নতুন প্রশ্ন আপনার জানার দিগন্তকে আরও বড় করে তোলে।',
    'পড়াশোনার পাশাপাশি পর্যাপ্ত বিশ্রাম নিন—মস্তিষ্ক বিশ্রামের সময়ই স্মৃতি সংরক্ষণ করে।',
  ],
};
