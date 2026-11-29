import React, { useEffect, useMemo, useState } from 'react';
import {
  Flag,
  MessageSquare,
  Plus,
  Send,
  ThumbsUp,
  Users,
} from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';

const STUDY_GROUPS = [
  'All Groups',
  'Universal Study Circle',
  'STEM Problem Solvers',
  'Madrasa & Arabic Scholars',
  'Diploma & Engineering Lab',
  'Exam Prep & Focus',
];

export const CommunityView: React.FC = () => {
  const {
    communityPosts,
    commentsByPost,
    profile,
    createCommunityPost,
    upvoteCommunityPost,
    reportCommunityPost,
    addCommunityComment,
    loadCommentsForPost,
  } = useStudyHub();

  const [activeGroup, setActiveGroup] = useState('All Groups');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(communityPosts[0]?.id ?? null);
  const [showComposer, setShowComposer] = useState(false);

  // Composer state
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [subject, setSubject] = useState(profile?.subjects?.[0] ?? 'Mathematics');
  const [groupName, setGroupName] = useState('Universal Study Circle');
  const [commentText, setCommentText] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const visiblePosts = useMemo(() => {
    return communityPosts
      .filter((p) => p.status !== 'hidden')
      .filter((p) => activeGroup === 'All Groups' || p.groupName === activeGroup);
  }, [communityPosts, activeGroup]);

  const activePost = visiblePosts.find((p) => p.id === selectedPostId) ?? visiblePosts[0] ?? null;

  useEffect(() => {
    if (!activePost) return;
    return loadCommentsForPost(activePost.id);
  }, [activePost?.id, loadCommentsForPost]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3 || body.trim().length < 5) {
      setFeedback('Please enter a title (3+ chars) and question details (5+ chars).');
      return;
    }
    await createCommunityPost({ title, body, subject, groupName });
    setTitle('');
    setBody('');
    setShowComposer(false);
    setFeedback('Question published to the study board!');
    setTimeout(() => setFeedback(null), 2500);
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePost || !commentText.trim()) return;
    await addCommunityComment(activePost.id, commentText);
    setCommentText('');
  };

  const handleReport = async (postId: string) => {
    await reportCommunityPost(postId);
    setFeedback('Post flagged for moderator review. Thank you for keeping STUDY HUB respectful.');
    setTimeout(() => setFeedback(null), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold bg-gradient-to-r from-pink-600 via-rose-600 to-purple-600 dark:from-pink-300 dark:via-rose-300 dark:to-purple-300 bg-clip-text text-transparent">
            Student Community & Study Groups
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Ask doubts, share study strategies, join peer groups, and collaborate safely.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowComposer((s) => !s)}
          className="inline-flex items-center gap-2 rounded-xl bg-pink-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-pink-700 transition cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Ask a Question
        </button>
      </div>

      {feedback && (
        <div role="status" className="rounded-xl bg-pink-50 dark:bg-pink-950/40 border border-pink-200 dark:border-pink-900 px-4 py-2.5 text-xs font-semibold text-pink-800 dark:text-pink-200">
          {feedback}
        </div>
      )}

      {/* Post Composer */}
      {showComposer && (
        <form
          onSubmit={handleCreatePost}
          className="card-3d rounded-3xl border border-pink-200/80 dark:border-pink-900/50 p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Start a Study Discussion
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="comm-group" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Study Group
              </label>
              <select
                id="comm-group"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm"
              >
                {STUDY_GROUPS.filter((g) => g !== 'All Groups').map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="comm-subject" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Subject
              </label>
              <input
                id="comm-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="comm-title" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Question Title
            </label>
            <input
              id="comm-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="Write a clear question title..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="comm-body" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Details & What You Tried
            </label>
            <textarea
              id="comm-body"
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
              placeholder="Explain where you got stuck so classmates can help clearly..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3.5 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowComposer(false)}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-pink-600 px-5 py-2 text-xs font-semibold text-white hover:bg-pink-700 cursor-pointer"
            >
              Publish Question
            </button>
          </div>
        </form>
      )}

      {/* Group Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {STUDY_GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setActiveGroup(g)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
              activeGroup === g
                ? 'bg-pink-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            {g}
          </button>
        ))}
      </div>

      {/* Discussion Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-3">
          {visiblePosts.map((post) => {
            const selected = activePost?.id === post.id;
            return (
              <button
                key={post.id}
                type="button"
                onClick={() => setSelectedPostId(post.id)}
                className={`w-full text-left card-3d rounded-2xl border p-4 transition cursor-pointer ${
                  selected
                    ? 'border-pink-500 ring-2 ring-pink-500/20'
                    : 'border-slate-200/80 dark:border-slate-800'
                }`}
              >
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {post.groupName} · {post.subject}
                </p>
                <h3 className="mt-1 font-semibold text-sm text-slate-900 dark:text-white leading-snug">
                  {post.title}
                </h3>
                <div className="mt-2.5 flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <span>{post.authorName}</span>
                  <span className="font-mono-num">{post.upvotes} helpful</span>
                  <span className="font-mono-num">{post.commentCount} replies</span>
                </div>
              </button>
            );
          })}
          {visiblePosts.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500">
              No discussions in this group yet. Ask the first question!
            </div>
          )}
        </div>

        <div className="lg:col-span-7">
          {activePost ? (
            <div className="card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-5">
              <div className="space-y-2 pb-4 border-b border-slate-100 dark:border-slate-800">
                <p className="text-xs font-medium text-pink-600 dark:text-pink-400">
                  {activePost.groupName} · {activePost.subject} · {activePost.status}
                </p>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {activePost.title}
                </h2>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {activePost.body}
                </p>
                <div className="pt-3 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Posted by <strong className="text-slate-700 dark:text-slate-200">{activePost.authorName}</strong>
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void upvoteCommunityPost(activePost.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-pink-50 dark:hover:bg-pink-950/40 cursor-pointer"
                    >
                      <ThumbsUp className="w-3.5 h-3.5 text-pink-600" aria-hidden="true" />
                      Helpful ({activePost.upvotes})
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleReport(activePost.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-500 hover:text-rose-600 cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                      {activePost.reported ? 'Reported' : 'Report'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Answers / Comments */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-pink-600" aria-hidden="true" />
                  Peer Answers ({(commentsByPost[activePost.id] ?? []).length})
                </h3>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {(commentsByPost[activePost.id] ?? []).map((c) => (
                    <div
                      key={c.id}
                      className="rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800 p-4"
                    >
                      <p className="text-xs font-semibold text-slate-900 dark:text-white">
                        {c.authorName}
                      </p>
                      <p className="mt-1 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {c.body}
                      </p>
                    </div>
                  ))}
                  {(commentsByPost[activePost.id] ?? []).length === 0 && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      No answers yet. Share a helpful explanation below!
                    </p>
                  )}
                </div>

                <form onSubmit={handleAddComment} className="flex items-center gap-2 pt-2">
                  <label htmlFor="comm-reply" className="sr-only">
                    Write a helpful reply
                  </label>
                  <input
                    id="comm-reply"
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Share your explanation or study tip..."
                    className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={!commentText.trim()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-pink-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-pink-700 cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    Reply
                  </button>
                </form>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
