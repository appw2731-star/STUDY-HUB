import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  BookPlus,
  CheckCircle2,
  EyeOff,
  Flag,
  Lock,
  MessageSquareWarning,
  RotateCcw,
  Save,
  Settings2,
  Shield,
  Trash2,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useStudyHub } from '../context/StudyHubContext';
import type { EducationCategory } from '../types/study';
import { EDUCATION_TAXONOMIES } from '../utils/studyEngine';

type AdminTab = 'analytics' | 'users' | 'library' | 'moderation' | 'settings';

export const AdminDashboardView: React.FC = () => {
  const {
    isAdmin,
    profile,
    adminUsers,
    libraryResources,
    communityPosts,
    adminConfig,
    publishLibraryResource,
    moderateCommunityPost,
    updateAdminConfig,
  } = useStudyHub();

  const [tab, setTab] = useState<AdminTab>('analytics');
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Library publishing state
  const [libTitle, setLibTitle] = useState('');
  const [libAuthor, setLibAuthor] = useState('STUDY HUB Editorial');
  const [libSubject, setLibSubject] = useState('Mathematics');
  const [libCategory, setLibCategory] = useState<EducationCategory>('school');
  const [libLevel, setLibLevel] = useState('All Levels');
  const [libType, setLibType] = useState<'book' | 'notes' | 'pdf-guide'>('notes');
  const [libLang, setLibLang] = useState<'en' | 'bn' | 'bilingual'>('bilingual');
  const [libDesc, setLibDesc] = useState('');
  const [chapterTitle, setChapterTitle] = useState('Chapter 1: Core Foundations');
  const [chapterSummary, setChapterSummary] = useState('');
  const [chapterContent, setChapterContent] = useState('');

  // Moderation filter
  const [modFilter, setModFilter] = useState<'all' | 'reported'>('all');

  // Platform settings draft
  const [aiLimit, setAiLimit] = useState(adminConfig.aiDailyLimitPerUser);
  const [aiModel, setAiModel] = useState(adminConfig.aiModelName);
  const [announcement, setAnnouncement] = useState(adminConfig.announcement);
  const [subjectsText, setSubjectsText] = useState(adminConfig.customSubjects.join(', '));
  const [maintenanceMode, setMaintenanceMode] = useState(adminConfig.maintenanceMode);

  const flashNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 4000);
  };

  const displayUsers = useMemo(() => {
    if (adminUsers.length > 0) return adminUsers;
    return profile ? [profile] : [];
  }, [adminUsers, profile]);

  const reportedPostsCount = useMemo(
    () => communityPosts.filter((p) => p.reported).length,
    [communityPosts]
  );

  const filteredPosts = useMemo(() => {
    if (modFilter === 'reported') return communityPosts.filter((p) => p.reported);
    return communityPosts;
  }, [communityPosts, modFilter]);

  const categoryChartData = useMemo(() => {
    const counts: Record<EducationCategory, number> = {
      school: 0,
      college: 0,
      university: 0,
      madrasa: 0,
      diploma: 0,
      other: 0,
    };
    libraryResources.forEach((r) => {
      counts[r.educationCategory] = (counts[r.educationCategory] ?? 0) + 1;
    });
    return (Object.keys(counts) as EducationCategory[]).map((cat) => ({
      name: EDUCATION_TAXONOMIES[cat].labelEn.split(' ')[0],
      resources: counts[cat],
    }));
  }, [libraryResources]);

  if (!isAdmin) {
    return (
      <div className="card-3d rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center max-w-lg mx-auto my-8">
        <div className="w-14 h-14 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4">
          <Lock className="w-7 h-7" aria-hidden="true" />
        </div>
        <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Admin Access Required
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          This area is protected by role-based Firestore security rules. Sign in with an authorized administrator account to manage library resources, community moderation, and platform configuration.
        </p>
      </div>
    );
  }

  const handlePublishResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!libTitle.trim() || !chapterContent.trim()) {
      flashNotice('Please enter a resource title and real chapter content before publishing.');
      return;
    }
    setSaving(true);
    try {
      await publishLibraryResource({
        title: libTitle.trim(),
        author: libAuthor.trim() || 'STUDY HUB Editorial',
        subject: libSubject.trim() || 'General',
        educationCategory: libCategory,
        level: libLevel.trim() || 'All Levels',
        resourceType: libType,
        language: libLang,
        description: libDesc.trim() || 'Published educational guide in STUDY HUB Universal Library.',
        chapters: [
          {
            title: chapterTitle.trim() || 'Chapter 1',
            summary: chapterSummary.trim() || 'Core concepts and practice guidance.',
            content: chapterContent.trim(),
          },
        ],
        published: true,
      });
      setLibTitle('');
      setLibDesc('');
      setChapterSummary('');
      setChapterContent('');
      flashNotice('Resource published to the Universal Library.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const parsedSubjects = subjectsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 30);
      await updateAdminConfig({
        aiDailyLimitPerUser: Math.max(5, Math.min(1000, Number(aiLimit) || 100)),
        aiModelName: aiModel.trim() || 'gemini-4-hydrogen',
        announcement: announcement.trim(),
        customSubjects: parsedSubjects,
        maintenanceMode,
      });
      flashNotice('Platform configuration updated.');
    } finally {
      setSaving(false);
    }
  };

  const isDark = profile?.theme === 'dark';

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="card-3d rounded-3xl bg-white dark:bg-slate-900 border border-indigo-200/80 dark:border-indigo-900/60 p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5" aria-hidden="true" />
            Role-Verified Control Panel
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            STUDY HUB Admin Console
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Manage universal categories, library books &amp; notes, community safety, and AI provider limits.
          </p>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'analytics', label: 'Analytics', icon: BarChart3 },
              { id: 'users', label: 'Users', icon: Users },
              { id: 'library', label: 'Library CMS', icon: BookPlus },
              { id: 'moderation', label: `Moderation (${reportedPostsCount})`, icon: MessageSquareWarning },
              { id: 'settings', label: 'AI & System', icon: Settings2 },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      {notice && (
        <div
          role="status"
          className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-4 py-3 text-sm font-medium text-emerald-800 dark:text-emerald-200 flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {/* TAB: ANALYTICS */}
      {tab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card-3d rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Active Learners</p>
              <p className="mt-1 font-display text-2xl font-bold font-mono-num text-slate-900 dark:text-white">
                {displayUsers.length}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Across 6 education streams</p>
            </div>
            <div className="card-3d rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Published Library</p>
              <p className="mt-1 font-display text-2xl font-bold font-mono-num text-sky-600 dark:text-sky-400">
                {libraryResources.length}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Verified readable texts</p>
            </div>
            <div className="card-3d rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Community Threads</p>
              <p className="mt-1 font-display text-2xl font-bold font-mono-num text-pink-600 dark:text-pink-400">
                {communityPosts.length}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{reportedPostsCount} flagged for review</p>
            </div>
            <div className="card-3d rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Daily AI Quota</p>
              <p className="mt-1 font-display text-2xl font-bold font-mono-num text-purple-600 dark:text-purple-400">
                {adminConfig.aiDailyLimitPerUser}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">{adminConfig.aiModelName}</p>
            </div>
          </div>

          <div className="card-3d rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-1">
              Library Coverage by Education Stream
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Published resources distributed across School, College, University, Madrasa, Diploma, and Independent streams
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryChartData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1E293B' : '#E2E8F0'} vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                      borderColor: isDark ? '#334155' : '#E2E8F0',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="resources" name="Resources" fill="#4F46E5" radius={[8, 8, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* TAB: USERS */}
      {tab === 'users' && (
        <div className="card-3d rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Registered Learners ({displayUsers.length})
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Primary admin verified
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs uppercase text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3 font-semibold">Learner</th>
                  <th className="px-6 py-3 font-semibold">Education Stream</th>
                  <th className="px-6 py-3 font-semibold">Level / Dept</th>
                  <th className="px-6 py-3 font-semibold text-right">XP</th>
                  <th className="px-6 py-3 font-semibold text-right">Streak</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {displayUsers.map((u) => (
                  <tr key={u.uid} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-6 py-3.5">
                      <p className="font-semibold text-slate-900 dark:text-white">{u.displayName}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{u.email}</p>
                    </td>
                    <td className="px-6 py-3.5 capitalize text-slate-700 dark:text-slate-300">
                      {EDUCATION_TAXONOMIES[u.educationCategory]?.labelEn ?? u.educationCategory}
                    </td>
                    <td className="px-6 py-3.5 text-slate-600 dark:text-slate-300">
                      {u.level} · {u.groupOrDepartment}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono-num font-semibold text-indigo-600 dark:text-indigo-400">
                      {u.xp}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono-num text-slate-700 dark:text-slate-300">
                      {u.streakDays}d
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: LIBRARY CMS */}
      {tab === 'library' && (
        <form
          onSubmit={(e) => void handlePublishResource(e)}
          className="card-3d rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 space-y-5"
        >
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Publish Library Book, Notes, or PDF Study Guide
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Every resource published here includes real readable chapter content visible immediately in the Universal Library.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Resource Title</span>
              <input
                type="text"
                required
                value={libTitle}
                onChange={(e) => setLibTitle(e.target.value)}
                placeholder="e.g., Organic Chemistry Reaction Mechanisms"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Author / Department</span>
              <input
                type="text"
                value={libAuthor}
                onChange={(e) => setLibAuthor(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Education Category</span>
              <select
                value={libCategory}
                onChange={(e) => setLibCategory(e.target.value as EducationCategory)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              >
                {(Object.keys(EDUCATION_TAXONOMIES) as EducationCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {EDUCATION_TAXONOMIES[cat].labelEn}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Subject</span>
              <input
                type="text"
                value={libSubject}
                onChange={(e) => setLibSubject(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Level / Semester</span>
              <input
                type="text"
                value={libLevel}
                onChange={(e) => setLibLevel(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Format</span>
                <select
                  value={libType}
                  onChange={(e) => setLibType(e.target.value as 'book' | 'notes' | 'pdf-guide')}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm text-slate-900 dark:text-white"
                >
                  <option value="book">Book</option>
                  <option value="notes">Chapter Notes</option>
                  <option value="pdf-guide">PDF Guide</option>
                </select>
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Language</span>
                <select
                  value={libLang}
                  onChange={(e) => setLibLang(e.target.value as 'en' | 'bn' | 'bilingual')}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm text-slate-900 dark:text-white"
                >
                  <option value="en">English</option>
                  <option value="bn">Bengali</option>
                  <option value="bilingual">Bilingual</option>
                </select>
              </label>
            </div>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Short Description</span>
            <input
              type="text"
              value={libDesc}
              onChange={(e) => setLibDesc(e.target.value)}
              placeholder="Overview of what students will master in this resource"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            />
          </label>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Chapter 1 Content
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                value={chapterTitle}
                onChange={(e) => setChapterTitle(e.target.value)}
                placeholder="Chapter title"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={chapterSummary}
                onChange={(e) => setChapterSummary(e.target.value)}
                placeholder="Chapter key takeaway summary"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <textarea
              rows={5}
              required
              value={chapterContent}
              onChange={(e) => setChapterContent(e.target.value)}
              placeholder="Write the full study text, worked examples, and key formulas for learners..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white leading-relaxed"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 text-sm font-semibold shadow-sm transition cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            <BookPlus className="w-4 h-4" aria-hidden="true" />
            {saving ? 'Publishing...' : 'Publish to Library'}
          </button>
        </form>
      )}

      {/* TAB: COMMUNITY MODERATION */}
      {tab === 'moderation' && (
        <div className="card-3d rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Community Moderation Queue
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Review reported discussions, mark answers resolved, hide spam, or restore posts.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setModFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  modFilter === 'all'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                All ({communityPosts.length})
              </button>
              <button
                type="button"
                onClick={() => setModFilter('reported')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  modFilter === 'reported'
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                Reported ({reportedPostsCount})
              </button>
            </div>
          </div>

          {filteredPosts.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
              No discussions match this filter.
            </p>
          ) : (
            <div className="space-y-3">
              {filteredPosts.map((post) => (
                <div
                  key={post.id}
                  className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {post.authorName}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-500 dark:text-slate-400">{post.subject}</span>
                      <span className="text-slate-400">·</span>
                      <span className="capitalize font-semibold text-indigo-600 dark:text-indigo-400">
                        {post.status}
                      </span>
                      {post.reported && (
                        <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-semibold">
                          <Flag className="w-3 h-3" aria-hidden="true" />
                          Flagged
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{post.title}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{post.body}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        void moderateCommunityPost(post.id, 'resolve');
                        flashNotice('Post marked as resolved.');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer whitespace-nowrap"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Resolve
                    </button>
                    {post.status === 'hidden' ? (
                      <button
                        type="button"
                        onClick={() => {
                          void moderateCommunityPost(post.id, 'restore');
                          flashNotice('Post restored.');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-semibold hover:bg-sky-700 cursor-pointer whitespace-nowrap"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        Restore
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          void moderateCommunityPost(post.id, 'hide');
                          flashNotice('Post hidden from public feed.');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 cursor-pointer whitespace-nowrap"
                      >
                        <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                        Hide
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        void moderateCommunityPost(post.id, 'delete');
                        flashNotice('Post permanently removed.');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: AI & SYSTEM SETTINGS */}
      {tab === 'settings' && (
        <form
          onSubmit={(e) => void handleSaveConfig(e)}
          className="card-3d rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 space-y-5"
        >
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              AI Limits, Subjects &amp; Global Announcements
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Changes persist to Firestore adminConfig/platform and update the live learner workspace.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Daily AI Requests Per Learner
              </span>
              <input
                type="number"
                min={5}
                max={1000}
                value={aiLimit}
                onChange={(e) => setAiLimit(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm font-mono-num text-slate-900 dark:text-white"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Active Gemini Model Alias
              </span>
              <input
                type="text"
                value={aiModel}
                onChange={(e) => setAiModel(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm font-mono-num text-slate-900 dark:text-white"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Dashboard Announcement Banner
            </span>
            <input
              type="text"
              value={announcement}
              onChange={(e) => setAnnouncement(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Featured Universal Subjects (comma-separated)
            </span>
            <textarea
              rows={2}
              value={subjectsText}
              onChange={(e) => setSubjectsText(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            />
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={maintenanceMode}
              onChange={(e) => setMaintenanceMode(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
            />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Enable Maintenance Notice Mode
            </span>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 text-sm font-semibold shadow-sm transition cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            {saving ? 'Saving...' : 'Save Platform Settings'}
          </button>
        </form>
      )}
    </div>
  );
};
