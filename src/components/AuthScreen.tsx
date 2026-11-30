import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';
import { FloatingStudyBackdrop } from './FloatingStudyBackdrop';
import { PWAInstallButton } from './PWAControls';
import { StudyHubLogo } from './StudyHubLogo';
import { TRANSLATIONS } from '../i18n/translations';
import type { LanguageCode } from '../types/study';

type AuthMode = 'login' | 'signup' | 'reset';

export const AuthScreen: React.FC = () => {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail, sendPasswordReset, enterOfflineWorkspace } =
    useStudyHub();
  const [mode, setMode] = useState<AuthMode>('login');
  const [lang, setLang] = useState<LanguageCode>('bn');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const t = TRANSLATIONS[lang];
  const brandName = lang === 'bn' ? 'স্টাডি হাব' : 'STUDY HUB';

  const formatFirebaseAuthError = (err: unknown): string => {
    const code = err instanceof Error ? err.message : String(err);
    if (code.includes('auth/operation-not-allowed')) {
      return lang === 'bn'
        ? 'ইমেইল/পাসওয়ার্ড সাইন-ইন এখনো চালু করা হয়নি। গুগল দিয়ে চালিয়ে যান অথবা অফলাইনে ব্যবহার করুন।'
        : 'Email/Password sign-in is not yet enabled. Use "Continue with Google" or the Offline Workspace.';
    }
    if (code.includes('auth/popup-closed-by-user')) {
      return lang === 'bn'
        ? 'গুগল লগইন সম্পন্ন হওয়ার আগেই পপআপ বন্ধ করা হয়েছে। আবার চেষ্টা করুন।'
        : 'Google sign-in popup was closed before finishing. Please try again.';
    }
    if (code.includes('auth/invalid-credential') || code.includes('auth/wrong-password')) {
      return lang === 'bn'
        ? 'ইমেইল বা পাসওয়ার্ড সঠিক নয়। আবার যাচাই করে চেষ্টা করুন।'
        : 'Invalid email or password. Please check your credentials and try again.';
    }
    if (code.includes('auth/email-already-in-use')) {
      return lang === 'bn'
        ? 'এই ইমেইল দিয়ে ইতিমধ্যেই অ্যাকাউন্ট রয়েছে। অনুগ্রহ করে লগইন করুন।'
        : 'An account with this email already exists. Switch to Sign In instead.';
    }
    if (code.includes('auth/weak-password')) {
      return lang === 'bn'
        ? 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।'
        : 'Password must be at least 6 characters long.';
    }
    if (code.includes('auth/invalid-email')) {
      return lang === 'bn'
        ? 'সঠিক ইমেইল ঠিকানা লিখুন।'
        : 'Please enter a valid email address.';
    }
    return code;
  };

  const handleGoogle = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email.trim()) {
      setErrorMsg(lang === 'bn' ? 'আপনার ইমেইল ঠিকানা লিখুন।' : 'Please enter your email address.');
      return;
    }

    if (mode === 'reset') {
      setLoading(true);
      try {
        await sendPasswordReset(email);
        setSuccessMsg(
          lang === 'bn'
            ? 'পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে! আপনার ইনবক্স দেখুন।'
            : 'Password reset link sent! Check your inbox and spam folder.'
        );
      } catch (err) {
        setErrorMsg(formatFirebaseAuthError(err));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (password.length < 6) {
      setErrorMsg(
        lang === 'bn'
          ? 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।'
          : 'Password must be at least 6 characters.'
      );
      return;
    }

    if (mode === 'signup') {
      if (!fullName.trim()) {
        setErrorMsg(lang === 'bn' ? 'আপনার পূর্ণ নাম লিখুন।' : 'Please enter your full name.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg(lang === 'bn' ? 'পাসওয়ার্ড দুটি মেলেনি।' : 'Passwords do not match.');
        return;
      }
      if (!acceptedTerms) {
        setErrorMsg(
          lang === 'bn'
            ? 'রেজিস্টার করতে শর্তাবলী ও গোপনীয়তা নীতিতে সম্মতি দিন।'
            : 'Please accept the Terms of Service and Privacy Policy to register.'
        );
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await signInWithEmail(email, password);
      } else {
        const res = await signUpWithEmail(fullName, email, password);
        if (res.verificationSent) {
          setSuccessMsg(
            lang === 'bn'
              ? 'অ্যাকাউন্ট তৈরি হয়েছে! আপনার ইমেইলে ভেরিফিকেশন লিংক পাঠানো হয়েছে।'
              : 'Account created! A verification link was sent to your email.'
          );
        }
      }
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between overflow-x-hidden">
      <FloatingStudyBackdrop density="subtle" />

      {/* Minimal Top Bar */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between gap-6">
        <div className="flex items-center gap-3 shrink-0">
          <StudyHubLogo size="md" />
          <span className="font-display text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-700 via-violet-700 to-sky-600 dark:from-cyan-300 dark:via-violet-300 dark:to-pink-300 bg-clip-text text-transparent whitespace-nowrap">
            {brandName}
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <PWAInstallButton compact langOverride={lang} />
          <div className="flex items-center p-1 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                lang === 'en'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang('bn')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                lang === 'bn'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              বাংলা
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Showcase & Auth Card */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left: Focused Class 6-12 & Diploma Showcase */}
        <section className="lg:col-span-6 space-y-6">
          <div className="space-y-3 rounded-2xl bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border border-white/75 dark:border-slate-800/80 p-5 sm:p-6 shadow-sm">
            <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
              {t.tagline}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              {lang === 'bn'
                ? '৬ষ্ঠ থেকে ১২শ শ্রেণি ও ডিপ্লোমা শিক্ষার্থীদের পূর্ণাঙ্গ পড়াশোনার সমাধান।'
                : 'One complete study workspace for Class 6–12 & Diploma students.'}
            </h1>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 max-w-xl leading-relaxed">
              {lang === 'bn'
                ? 'স্কুল, কলেজ ও পলিটেকনিক ডিপ্লোমা শিক্ষার্থীদের জন্য এআই শিক্ষক, সরকারি সেবা পোর্টাল, ডিজিটাল ঘড়ি ও অ্যালার্ম, স্মার্ট নোটস, ফ্ল্যাশকার্ড এবং অফলাইন লাইব্রেরি এক অ্যাপেই।'
                : 'Built specifically for Class 6–10 School, Class 11–12 College, and Polytechnic Diploma students with AI tutoring, Govt Services portals, digital clock & alarms, offline notes, and flashcards.'}
            </p>
          </div>

          <div className="relative rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800 shadow-2xl bg-slate-100 dark:bg-slate-900 aspect-[4/3]">
            <img
              src="/src/assets/images/auth_learning_cosmos_1795862809221.jpg"
              alt={
                lang === 'bn'
                  ? 'পাঠ্যবই, নোটবুক ও পড়াশোনার টেবিলের দৃশ্য'
                  : 'Study desk with textbooks, open notebook, ruler, and study tools'
              }
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-6 text-white">
              <p className="text-sm font-semibold">
                {lang === 'bn' ? 'সকল শিক্ষা স্তর এক সাথে' : 'Tailored Education Streams'}
              </p>
              <p className="mt-1 text-xs text-slate-200">
                {lang === 'bn'
                  ? '৬ষ্ঠ–১০ম শ্রেণি (স্কুল) · ১১শ–১২শ শ্রেণি (কলেজ) · ডিপ্লোমা ইন ইঞ্জিনিয়ারিং · সরকারি সেবা'
                  : 'School (Class 6–10) · College (Class 11–12) · Diploma in Engineering · Govt Services'}
              </p>
            </div>
          </div>
        </section>

        {/* Right: Authentication Card */}
        <section className="lg:col-span-6 w-full max-w-md mx-auto lg:ml-auto">
          <div className="card-3d rounded-3xl border border-slate-200/90 dark:border-slate-800 p-7 sm:p-8">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                  {mode === 'login'
                    ? t.welcomeBack
                    : mode === 'signup'
                      ? t.createAccount
                      : lang === 'bn'
                        ? 'পাসওয়ার্ড রিসেট'
                        : 'Reset Password'}
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {mode === 'login'
                    ? lang === 'bn'
                      ? 'আপনার নোট, ফ্ল্যাশকার্ড ও অগ্রগতি সিঙ্ক করতে লগইন করুন।'
                      : 'Sign in to sync your notes, flashcards, and progress.'
                    : mode === 'signup'
                      ? lang === 'bn'
                        ? 'কয়েক সেকেন্ডেই আপনার পড়াশোনার অ্যাকাউন্ট খুলুন।'
                        : 'Start your personalized learning path in seconds.'
                      : lang === 'bn'
                        ? 'আপনার ইমেইল দিন, আমরা রিসেট লিংক পাঠিয়ে দেব।'
                        : 'Enter your email and we will send a reset link.'}
                </p>
              </div>
            </div>

            {mode !== 'reset' && (
              <div className="grid grid-cols-2 gap-1 p-1 mb-6 rounded-xl bg-slate-100 dark:bg-slate-800/80">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className={`py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                    mode === 'login'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t.signIn}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className={`py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                    mode === 'signup'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t.signUp}
                </button>
              </div>
            )}

            {mode !== 'reset' && (
              <>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void handleGoogle()}
                  className="w-full flex items-center justify-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700/80 transition shadow-xs cursor-pointer disabled:opacity-60"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                    />
                    <path
                      fill="#34A853"
                      d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                    />
                  </svg>
                  {t.googleSignIn}
                </button>

                <div className="relative my-5 flex items-center">
                  <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
                  <span className="px-3 text-xs text-slate-400">
                    {lang === 'bn' ? 'অথবা ইমেইল দিয়ে' : 'or with email'}
                  </span>
                  <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
                </div>
              </>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-xs text-rose-700 dark:text-rose-300 leading-relaxed"
              >
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-xs text-emerald-700 dark:text-emerald-300"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label htmlFor="auth-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {lang === 'bn' ? 'পূর্ণ নাম' : 'Full Name'}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    <input
                      id="auth-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={lang === 'bn' ? 'যেমন: রফিকুল ইসলাম' : 'e.g., Rafiqul Islam'}
                      required
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {lang === 'bn' ? 'ইমেইল ঠিকানা' : 'Email Address'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={lang === 'bn' ? 'আপনার ইমেইল লিখুন' : 'student@example.com'}
                    required
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {mode !== 'reset' && (
                <div>
                  <label htmlFor="auth-password" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {lang === 'bn' ? 'পাসওয়ার্ড' : 'Password'}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={lang === 'bn' ? 'কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড' : 'At least 6 characters'}
                      required
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-10 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      aria-label={
                        showPassword
                          ? lang === 'bn'
                            ? 'পাসওয়ার্ড লুকান'
                            : 'Hide password'
                          : lang === 'bn'
                          ? 'পাসওয়ার্ড দেখুন'
                          : 'Show password'
                      }
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              {mode === 'signup' && (
                <div>
                  <label htmlFor="auth-confirm" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {lang === 'bn' ? 'পাসওয়ার্ড নিশ্চিত করুন' : 'Confirm Password'}
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    <input
                      id="auth-confirm"
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder={lang === 'bn' ? 'পুনরায় পাসওয়ার্ড লিখুন' : 'Re-enter password'}
                      required
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              )}

              {mode === 'login' && (
                <div className="flex items-center justify-between text-xs">
                  <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    {t.rememberMe}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('reset');
                      setErrorMsg(null);
                      setSuccessMsg(null);
                    }}
                    className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    {t.forgotPassword}
                  </button>
                </div>
              )}

              {mode === 'signup' && (
                <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>
                    {lang === 'bn'
                      ? 'আমি স্টাডি হাবের শর্তাবলী এবং গোপনীয়তা নীতিতে সম্মত আছি।'
                      : 'I agree to STUDY HUB’s Terms of Service and Privacy Policy for storing my study materials securely.'}
                  </span>
                </label>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-600 px-5 py-3 text-sm font-semibold text-white shadow-md hover:brightness-110 transition cursor-pointer disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <>
                    <span>
                      {mode === 'login'
                        ? t.signIn
                        : mode === 'signup'
                          ? t.signUp
                          : lang === 'bn'
                            ? 'রিসেট লিংক পাঠান'
                            : 'Send Reset Link'}
                    </span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </>
                )}
              </button>

              {mode === 'reset' && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className="w-full py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 cursor-pointer"
                >
                  {lang === 'bn' ? 'লগইন পেজে ফিরে যান' : 'Back to Sign In'}
                </button>
              )}
            </form>

            {/* Offline IndexedDB Preview Entry */}
            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                <span>{lang === 'bn' ? 'অফলাইন ডেটা সুরক্ষা সক্রিয়' : 'Secure Cloud & Offline Storage'}</span>
              </div>
              <button
                type="button"
                onClick={() => void enterOfflineWorkspace()}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap cursor-pointer"
              >
                {t.continueGuest}
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <span>
          {lang === 'bn'
            ? 'স্টাডি হাব · ৬ষ্ঠ–১২শ শ্রেণি ও ডিপ্লোমা শিক্ষার্থীদের জন্য'
            : 'STUDY HUB · Built for Class 6–12 & Diploma Students'}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Globe className="w-3.5 h-3.5" aria-hidden="true" />
          {lang === 'bn' ? 'বাংলা ও ইংরেজি · অফলাইন সাপোর্ট' : 'English & Bengali · Offline Ready'}
        </span>
      </footer>
    </div>
  );
};
