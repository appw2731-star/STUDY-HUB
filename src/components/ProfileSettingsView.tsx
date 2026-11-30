import React, { useEffect, useRef, useState } from 'react';
import {
  Accessibility,
  Bell,
  BookOpen,
  Bot,
  Check,
  Database,
  Download,
  Globe,
  GraduationCap,
  HardDrive,
  HelpCircle,
  Info,
  KeyRound,
  Lock,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
  User as UserIcon,
} from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';
import { useServiceWorkerUpdate } from '../context/ServiceWorkerUpdateContext';
import { EDUCATION_TAXONOMIES } from '../utils/studyEngine';
import { formatBytes, validateBackupPayload } from '../utils/lightingThemes';
import { PWAInstallButton } from './PWAControls';
import { LightingThemeBar } from './LightingThemeBar';

export const ProfileSettingsView: React.FC = () => {
  const {
    profile,
    firebaseUser,
    isOfflineGuest,
    notes,
    flashcards,
    quizzes,
    downloadedResourceIds,
    updateUserProfile,
    setLanguage,
    setShowOnboarding,
    sendPasswordReset,
    clearOfflineCache,
    exportWorkspaceBackup,
    importWorkspaceBackup,
    logout,
  } = useStudyHub();

  const {
    state: swState,
    checkForUpdates,
    applyUpdate,
  } = useServiceWorkerUpdate();

  const lang = profile?.language ?? 'en';
  const taxonomy = EDUCATION_TAXONOMIES[profile?.educationCategory ?? 'university'];

  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(profile?.displayName ?? '');
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [storageInfo, setStorageInfo] = useState<{
    usage: number;
    quota: number;
    persisted: boolean;
  } | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const refreshStorageStats = async () => {
    try {
      if (navigator.storage) {
        const [estimate, persisted] = await Promise.all([
          typeof navigator.storage.estimate === 'function'
            ? navigator.storage.estimate()
            : Promise.resolve({ usage: 0, quota: 0 }),
          typeof navigator.storage.persisted === 'function'
            ? navigator.storage.persisted()
            : Promise.resolve(false),
        ]);
        setStorageInfo({
          usage: estimate.usage ?? 0,
          quota: estimate.quota ?? 0,
          persisted,
        });
      }
    } catch {
      // Ignore unsupported environments
    }
  };

  useEffect(() => {
    void refreshStorageStats();
  }, [notes.length, flashcards.length, downloadedResourceIds.length]);

  const handleRequestPersist = async () => {
    if (!navigator.storage || typeof navigator.storage.persist !== 'function') {
      showToast('error', 'Persistent storage API is unavailable in this browser.');
      return;
    }
    const granted = await navigator.storage.persist();
    await refreshStorageStats();
    showToast(
      granted ? 'success' : 'error',
      granted
        ? lang === 'bn'
          ? 'পার্সিস্টেন্ট স্টোরেজ সক্রিয় হয়েছে!'
          : 'Persistent storage enabled — your offline data is protected.'
        : lang === 'bn'
          ? 'ব্রাউজার এখনো পার্সিস্টেন্ট স্টোরেজ অনুমোদন করেনি।'
          : 'Browser deferred persistent storage (install the PWA to guarantee persistence).'
    );
  };

  const handleExportBackup = async () => {
    setBusyAction('export');
    try {
      const payload = await exportWorkspaceBackup();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `study-hub-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast(
        'success',
        lang === 'bn'
          ? 'ব্যাকআপ JSON ফাইল ডাউনলোড হয়েছে!'
          : 'Study Hub JSON backup exported successfully.'
      );
    } catch {
      showToast('error', 'Could not export backup.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleImportBackupFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusyAction('import');
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const validation = validateBackupPayload(parsed);
      if (!validation.valid || !validation.payload) {
        showToast('error', validation.error || 'Invalid Study Hub backup file.');
        return;
      }
      const { importedCount } = await importWorkspaceBackup(validation.payload);
      await refreshStorageStats();
      showToast(
        'success',
        lang === 'bn'
          ? `${importedCount}টি রেকর্ড ব্যাকআপ থেকে সফলভাবে রিস্টোর হয়েছে!`
          : `Restored ${importedCount} study records from JSON backup.`
      );
    } catch {
      showToast('error', 'Failed to parse JSON backup file.');
    } finally {
      setBusyAction(null);
    }
  };

  const showToast = (type: 'success' | 'error', text: string) => {
    setStatusMessage({ type, text });
    window.setTimeout(() => setStatusMessage(null), 4500);
  };

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    setBusyAction('name');
    try {
      await updateUserProfile({ displayName: trimmed });
      setEditingName(false);
      showToast('success', lang === 'bn' ? 'নাম সফলভাবে আপডেট হয়েছে।' : 'Display name updated.');
    } catch {
      showToast('error', 'Could not update display name.');
    } finally {
      setBusyAction(null);
    }
  };

  const handlePasswordReset = async () => {
    const email = firebaseUser?.email || profile?.email;
    if (!email || isOfflineGuest) {
      showToast(
        'error',
        lang === 'bn'
          ? 'পাসওয়ার্ড রিসেট করতে Firebase অ্যাকাউন্ট দিয়ে সাইন ইন করুন।'
          : 'Sign in with a Firebase email account to send a password reset email.'
      );
      return;
    }
    setBusyAction('password');
    try {
      await sendPasswordReset(email);
      showToast('success', `Password reset link sent to ${email}.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Unable to send password reset email.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleClearCache = async () => {
    setBusyAction('cache');
    try {
      await clearOfflineCache();
      showToast('success', lang === 'bn' ? 'অফলাইন ডাউনলোড ক্যাশ পরিষ্কার করা হয়েছে।' : 'Offline resource cache cleared.');
    } catch {
      showToast('error', 'Failed to clear offline cache.');
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="space-y-6">
      {statusMessage && (
        <div
          role="status"
          className={`rounded-2xl px-4 py-3 text-sm font-medium border flex items-center gap-2 ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
          }`}
        >
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Profile Hero Card */}
      <section className="card-3d rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-5">
            {profile?.photoURL ? (
              <img
                src={profile.photoURL}
                alt={profile.displayName}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shadow-md shrink-0"
              />
            ) : (
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-sky-500 text-white font-display text-2xl sm:text-3xl font-bold flex items-center justify-center shadow-md shrink-0">
                {(profile?.displayName ?? 'L').slice(0, 1).toUpperCase()}
              </div>
            )}

            <div className="space-y-1 min-w-0">
              {editingName ? (
                <form onSubmit={(e) => void handleSaveName(e)} className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    maxLength={100}
                    aria-label="Display name"
                    className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="submit"
                    disabled={busyAction === 'name'}
                    className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition cursor-pointer whitespace-nowrap"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingName(false);
                      setNameInput(profile?.displayName ?? '');
                    }}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer whitespace-nowrap"
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white truncate">
                    {profile?.displayName ?? 'Learner'}
                  </h1>
                  <button
                    type="button"
                    onClick={() => {
                      setNameInput(profile?.displayName ?? '');
                      setEditingName(true);
                    }}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer whitespace-nowrap"
                  >
                    {lang === 'bn' ? 'নাম বদলান' : 'Edit Name'}
                  </button>
                </div>
              )}

              <p className="text-sm text-slate-600 dark:text-slate-300">
                {lang === 'bn' ? taxonomy.labelBn : taxonomy.labelEn} · {profile?.level || 'General'} · {profile?.groupOrDepartment || 'Universal'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {profile?.email || 'Offline Workspace'} · {profile?.board || 'Flexible Curriculum'} · {profile?.semesterOrYear || 'Self-Paced'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowOnboarding(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 text-xs font-semibold shadow-sm transition cursor-pointer whitespace-nowrap"
            >
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
              {lang === 'bn' ? 'শিক্ষা প্রোফাইল পরিবর্তন' : 'Edit Education Profile'}
            </button>
            <PWAInstallButton />
          </div>
        </div>

        {/* Learning Statistics Strip */}
        <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center sm:text-left">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{lang === 'bn' ? 'মোট এক্সপি' : 'Total XP'}</p>
            <p className="font-display text-xl font-bold font-mono-num text-indigo-600 dark:text-indigo-400">
              {profile?.xp ?? 0}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{lang === 'bn' ? 'নোটস' : 'Smart Notes'}</p>
            <p className="font-display text-xl font-bold font-mono-num text-slate-900 dark:text-white">
              {notes.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{lang === 'bn' ? 'ফ্ল্যাশকার্ড' : 'Flashcards'}</p>
            <p className="font-display text-xl font-bold font-mono-num text-slate-900 dark:text-white">
              {flashcards.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{lang === 'bn' ? 'পরীক্ষা সম্পন্ন' : 'Exams Taken'}</p>
            <p className="font-display text-xl font-bold font-mono-num text-slate-900 dark:text-white">
              {quizzes.length}
            </p>
          </div>
        </div>
      </section>

      {/* Settings Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Appearance & Language */}
        <div className="card-3d rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 space-y-5">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Globe className="w-5 h-5 text-sky-500" aria-hidden="true" />
            {lang === 'bn' ? 'ভাষা ও থিম' : 'Language & Appearance'}
          </h2>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {lang === 'bn' ? 'ইন্টারফেসের ভাষা' : 'Interface Language'}
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => void setLanguage('en')}
                className={`py-2.5 px-3 rounded-xl border text-sm font-semibold transition cursor-pointer ${
                  lang === 'en'
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => void setLanguage('bn')}
                className={`py-2.5 px-3 rounded-xl border text-sm font-semibold transition cursor-pointer ${
                  lang === 'bn'
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                বাংলা (Bengali)
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {lang === 'bn' ? '৫টি লাইটিং থিম ও ব্যাটারি সেভার' : '5-Environment Lighting Themes & Battery Saver'}
            </label>
            <LightingThemeBar />
          </div>
        </div>

        {/* AI Teacher & Study Preferences */}
        <div className="card-3d rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 space-y-5">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Bot className="w-5 h-5 text-purple-600 dark:text-purple-400" aria-hidden="true" />
            {lang === 'bn' ? 'এআই টিউটর ও অ্যাক্সেসিবিলিটি' : 'AI Preferences & Accessibility'}
          </h2>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {lang === 'bn' ? 'এআই ব্যাখ্যার গভীরতা' : 'AI Explanation Depth'}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['concise', 'balanced', 'deep'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => void updateUserProfile({ aiDetailLevel: level })}
                  className={`py-2 px-2.5 rounded-xl border text-xs font-semibold capitalize transition cursor-pointer ${
                    (profile?.aiDetailLevel ?? 'balanced') === level
                      ? 'bg-purple-600 border-purple-600 text-white'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-1">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Accessibility className="w-4 h-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                {lang === 'bn' ? 'বড় ফন্ট সাইজ' : 'Larger Reading Text'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Increases typography scale across notes and library chapters
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={profile?.fontScale === 'large'}
              onClick={() =>
                void updateUserProfile({
                  fontScale: profile?.fontScale === 'large' ? 'normal' : 'large',
                })
              }
              className={`w-12 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                profile?.fontScale === 'large' ? 'bg-cyan-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  profile?.fontScale === 'large' ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {lang === 'bn' ? 'মোশন কমান' : 'Reduce Motion'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Calms floating 3D background animations
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={Boolean(profile?.reducedMotion)}
              onClick={() => void updateUserProfile({ reducedMotion: !profile?.reducedMotion })}
              className={`w-12 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                profile?.reducedMotion ? 'bg-cyan-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  profile?.reducedMotion ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Notifications & Privacy */}
        <div className="card-3d rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Bell className="w-5 h-5 text-emerald-500" aria-hidden="true" />
            {lang === 'bn' ? 'নোটিফিকেশন ও প্রাইভেসি' : 'Notifications & Privacy'}
          </h2>

          <div className="flex items-center justify-between gap-4 py-1">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {lang === 'bn' ? 'স্টাডি রিমাইন্ডার' : 'Study & Revision Reminders'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Gentle nudges for due flashcards and scheduled study blocks
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={Boolean(profile?.notificationsEnabled)}
              onClick={() =>
                void updateUserProfile({ notificationsEnabled: !profile?.notificationsEnabled })
              }
              className={`w-12 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                profile?.notificationsEnabled ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  profile?.notificationsEnabled ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 py-1">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                {lang === 'bn' ? 'কমিউনিটি প্রোফাইল দৃশ্যমানতা' : 'Show Name in Community Q&A'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Your email address always stays private and never appears publicly
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={Boolean(profile?.privacyPublicProfile)}
              onClick={() =>
                void updateUserProfile({ privacyPublicProfile: !profile?.privacyPublicProfile })
              }
              className={`w-12 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                profile?.privacyPublicProfile ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  profile?.privacyPublicProfile ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Account Security & Offline Downloads */}
        <div className="card-3d rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            {lang === 'bn' ? 'অ্যাকাউন্ট নিরাপত্তা ও অফলাইন ডেটা' : 'Security & Offline Storage'}
          </h2>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 p-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <UserIcon className="w-3.5 h-3.5 text-indigo-500" aria-hidden="true" />
                {isOfflineGuest
                  ? 'Offline Preview Session'
                  : firebaseUser?.emailVerified
                    ? 'Verified Firebase Account'
                    : 'Email Verification Pending'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {firebaseUser?.email || 'Local IndexedDB persistence active'}
              </p>
            </div>
            <button
              type="button"
              disabled={busyAction === 'password'}
              onClick={() => void handlePasswordReset()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Password
            </button>
          </div>

          {/* Persistent Storage Quota & JSON Backup / Restore */}
          <div
            data-testid="storage-quota-card"
            className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 p-3.5 space-y-3"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <HardDrive className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                  {lang === 'bn' ? 'স্টোরেজ কোটা ও JSON ব্যাকআপ' : 'Persistent Storage & JSON Backup'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-num mt-0.5">
                  {storageInfo
                    ? `${formatBytes(storageInfo.usage)} / ${formatBytes(storageInfo.quota)} · ${
                        storageInfo.persisted ? 'Persistent' : 'Standard'
                      }`
                    : 'Calculating IndexedDB usage…'}
                </p>
              </div>
              {!storageInfo?.persisted && (
                <button
                  type="button"
                  onClick={() => void handleRequestPersist()}
                  className="px-2.5 py-1.5 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 hover:brightness-105 transition whitespace-nowrap cursor-pointer"
                >
                  {lang === 'bn' ? 'পার্সিস্ট চালু' : 'Enable Persist'}
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="export-json-backup-btn"
                disabled={busyAction === 'export'}
                onClick={() => void handleExportBackup()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                {lang === 'bn' ? 'JSON ব্যাকআপ এক্সপোর্ট' : 'Export JSON Backup'}
              </button>
              <button
                type="button"
                data-testid="import-json-backup-btn"
                disabled={busyAction === 'import'}
                onClick={() => importInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                {lang === 'bn' ? 'JSON রিস্টোর করুন' : 'Import JSON Restore'}
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept="application/json,.json"
                onChange={(e) => void handleImportBackupFile(e)}
                className="sr-only"
              />
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 p-3.5 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-sky-500" aria-hidden="true" />
                {lang === 'bn' ? 'অফলাইন লাইব্রেরি সংরক্ষণ' : 'Offline Library Downloads'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-num mt-0.5">
                {downloadedResourceIds.length} resource(s) cached in IndexedDB
              </p>
            </div>
            <button
              type="button"
              disabled={busyAction === 'cache' || downloadedResourceIds.length === 0}
              onClick={() => void handleClearCache()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 disabled:opacity-50 transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              Clear Cache
            </button>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 p-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <RefreshCw
                  className={`w-3.5 h-3.5 text-indigo-500 ${
                    swState.status === 'checking' || swState.status === 'updating' ? 'animate-spin' : ''
                  }`}
                  aria-hidden="true"
                />
                {lang === 'bn' ? 'অ্যাপ আপডেট' : 'App Updates'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                {swState.needRefresh
                  ? lang === 'bn'
                    ? 'নতুন সংস্করণ ইনস্টল করার জন্য প্রস্তুত'
                    : 'New version ready to install'
                  : swState.status === 'checking'
                    ? lang === 'bn'
                      ? 'নতুন আপডেট খোঁজা হচ্ছে…'
                      : 'Checking for updates…'
                    : swState.status === 'up-to-date'
                      ? lang === 'bn'
                        ? 'STUDY HUB সর্বশেষ সংস্করণে রয়েছে'
                        : 'STUDY HUB is up to date'
                      : lang === 'bn'
                        ? 'সার্ভিস ওয়ার্কার স্বয়ংক্রিয় আপডেট সক্রিয়'
                        : 'Automatic Service Worker update checks active'}
              </p>
            </div>
            {swState.needRefresh ? (
              <button
                type="button"
                disabled={swState.status === 'updating'}
                onClick={() => void applyUpdate()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm disabled:opacity-60 transition whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${swState.status === 'updating' ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                {swState.status === 'updating'
                  ? lang === 'bn'
                    ? 'আপডেট হচ্ছে…'
                    : 'Updating…'
                  : lang === 'bn'
                    ? 'আপডেট ইনস্টল করুন'
                    : 'Install Update'}
              </button>
            ) : (
              <button
                type="button"
                disabled={swState.status === 'checking'}
                onClick={() =>
                  void checkForUpdates().then((hasUpdate) => {
                    if (!hasUpdate) {
                      showToast(
                        'success',
                        lang === 'bn'
                          ? 'আপনি ইতিমধ্যেই STUDY HUB-এর সর্বশেষ সংস্করণ ব্যবহার করছেন।'
                          : 'You are already running the latest version of STUDY HUB.'
                      );
                    }
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${swState.status === 'checking' ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                {lang === 'bn' ? 'আপডেট খুঁজুন' : 'Check for Updates'}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Help, About & Sign Out */}
      <section className="card-3d rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-4 text-sm font-bold text-slate-900 dark:text-white">
            <span className="inline-flex items-center gap-1.5">
              <Info className="w-4 h-4 text-indigo-500" aria-hidden="true" />
              About STUDY HUB
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-normal text-xs">
              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              Help &amp; Support
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            STUDY HUB — Learn Anything. Grow Everywhere. A universal educational workspace built for School, College, University, Madrasa, Diploma, and Independent learners worldwide. Need assistance? Post a question in Student Community or review your education stream anytime.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <BookOpen className="w-3.5 h-3.5 text-indigo-500" aria-hidden="true" />
            Subjects active: {(profile?.subjects ?? []).slice(0, 5).join(', ') || 'Universal'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void logout()}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-5 py-2.5 text-sm font-semibold shadow-sm transition cursor-pointer whitespace-nowrap shrink-0"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          {lang === 'bn' ? 'লগআউট করুন' : 'Log Out'}
        </button>
      </section>
    </div>
  );
};
