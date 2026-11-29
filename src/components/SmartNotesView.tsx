import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Eraser,
  Folder,
  PenTool,
  Pin,
  Plus,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';
import type { NoteColor, SmartNote } from '../types/study';

const NOTE_COLORS: Array<{ id: NoteColor; swatch: string; ring: string; bg: string }> = [
  { id: 'purple', swatch: 'bg-purple-500', ring: 'ring-purple-500', bg: 'bg-purple-50/70 dark:bg-purple-950/30' },
  { id: 'blue', swatch: 'bg-sky-500', ring: 'ring-sky-500', bg: 'bg-sky-50/70 dark:bg-sky-950/30' },
  { id: 'emerald', swatch: 'bg-emerald-500', ring: 'ring-emerald-500', bg: 'bg-emerald-50/70 dark:bg-emerald-950/30' },
  { id: 'orange', swatch: 'bg-orange-500', ring: 'ring-orange-500', bg: 'bg-orange-50/70 dark:bg-orange-950/30' },
  { id: 'cyan', swatch: 'bg-cyan-500', ring: 'ring-cyan-500', bg: 'bg-cyan-50/70 dark:bg-cyan-950/30' },
  { id: 'pink', swatch: 'bg-pink-500', ring: 'ring-pink-500', bg: 'bg-pink-50/70 dark:bg-pink-950/30' },
  { id: 'amber', swatch: 'bg-amber-500', ring: 'ring-amber-500', bg: 'bg-amber-50/70 dark:bg-amber-950/30' },
];

export const SmartNotesView: React.FC = () => {
  const { notes, profile, saveNote, deleteNote, selectedNoteId, clearSelectedNoteId } = useStudyHub();
  const [search, setSearch] = useState('');
  const [activeFolder, setActiveFolder] = useState<string>('All');
  const [selectedId, setSelectedId] = useState<string | null>(selectedNoteId ?? notes[0]?.id ?? null);

  // Editor State
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState(profile?.subjects?.[0] ?? 'Mathematics');
  const [folder, setFolder] = useState('Lecture Notes');
  const [color, setColor] = useState<NoteColor>('blue');
  const [content, setContent] = useState('');
  const [pinned, setPinned] = useState(false);
  const [sketchDataUrl, setSketchDataUrl] = useState('');
  const [showSketchPad, setShowSketchPad] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Handwriting Canvas
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [penColor, setPenColor] = useState('#4F46E5');

  const folders = useMemo(() => {
    const set = new Set<string>(['All', 'Lecture Notes', 'Exam Prep', 'Study Skills']);
    notes.forEach((n) => set.add(n.folder));
    return Array.from(set);
  }, [notes]);

  const filteredNotes = useMemo(() => {
    return notes
      .filter((n) => activeFolder === 'All' || n.folder === activeFolder)
      .filter(
        (n) =>
          !search.trim() ||
          n.title.toLowerCase().includes(search.toLowerCase()) ||
          n.content.toLowerCase().includes(search.toLowerCase()) ||
          n.subject.toLowerCase().includes(search.toLowerCase())
      )
      .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [notes, activeFolder, search]);

  const loadNoteIntoEditor = (note: SmartNote) => {
    setSelectedId(note.id);
    setTitle(note.title);
    setSubject(note.subject);
    setFolder(note.folder);
    setColor(note.color);
    setContent(note.content);
    setPinned(Boolean(note.pinned));
    setSketchDataUrl(note.sketchDataUrl ?? '');
    setFormError(null);
  };

  useEffect(() => {
    if (selectedNoteId) {
      const target = notes.find((n) => n.id === selectedNoteId);
      if (target) {
        setActiveFolder('All');
        setSearch('');
        loadNoteIntoEditor(target);
      }
      clearSelectedNoteId();
      return;
    }
    if (selectedId) {
      const found = notes.find((n) => n.id === selectedId);
      if (found) loadNoteIntoEditor(found);
    }
  }, [selectedNoteId, clearSelectedNoteId]);

  const startNewNote = () => {
    setSelectedId(null);
    setTitle('');
    setSubject(profile?.subjects?.[0] ?? 'General');
    setFolder(activeFolder === 'All' ? 'Lecture Notes' : activeFolder);
    setColor('purple');
    setContent('');
    setPinned(false);
    setSketchDataUrl('');
    setFormError(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!title.trim()) {
      setFormError('Please enter a note title before saving.');
      return;
    }
    const saved = await saveNote({
      id: selectedId ?? undefined,
      title: title.trim(),
      subject: subject.trim() || 'General',
      folder: folder.trim() || 'General',
      color,
      content,
      pinned,
      sketchDataUrl,
    });
    setSelectedId(saved.id);
    setSavedNotice('Note saved & synced offline');
    setTimeout(() => setSavedNotice(null), 2200);
  };

  const handleDelete = async (id: string) => {
    await deleteNote(id);
    if (selectedId === id) {
      startNewNote();
    }
  };

  // Handwriting Canvas pointer handlers
  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    drawingRef.current = true;
    const pt = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const onPointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (canvasRef.current) {
      setSketchDataUrl(canvasRef.current.toDataURL('image/png'));
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    setSketchDataUrl('');
  };

  const activeColorMeta = NOTE_COLORS.find((c) => c.id === color) ?? NOTE_COLORS[1];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-700 via-indigo-600 to-purple-600 dark:from-blue-300 dark:via-indigo-300 dark:to-purple-300 bg-clip-text text-transparent">
            Smart Notes & Handwriting Notebook
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Organize subject folders, sketch formulas or diagrams, and search everything offline.
          </p>
        </div>

        <button
          type="button"
          onClick={startNewNote}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          New Note
        </button>
      </div>

      {/* Folder Filter Bar & Search */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {folders.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setActiveFolder(f)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                activeFolder === f
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Folder className="w-3.5 h-3.5" aria-hidden="true" />
              {f}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <label htmlFor="notes-search" className="sr-only">
            Search notes
          </label>
          <input
            id="notes-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes or subjects..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-4 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-4 space-y-3">
          {filteredNotes.map((note) => {
            const cMeta = NOTE_COLORS.find((c) => c.id === note.color) ?? NOTE_COLORS[1];
            const active = selectedId === note.id;
            return (
              <div
                key={note.id}
                className={`card-3d rounded-2xl border p-4 transition ${
                  active
                    ? 'border-blue-500 ring-2 ring-blue-500/20'
                    : 'border-slate-200/80 dark:border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => loadNoteIntoEditor(note)}
                    className="text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className={`w-2.5 h-2.5 rounded-full ${cMeta.swatch}`} />
                      <span className="truncate">{note.subject}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{note.folder}</span>
                    </div>
                    <h3 className="mt-1.5 font-semibold text-sm text-slate-900 dark:text-white truncate">
                      {note.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {note.content || 'Empty note'}
                    </p>
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete note ${note.title}`}
                    onClick={() => void handleDelete(note.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}

          {filteredNotes.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
              No matching notes. Click "New Note" to create one.
            </div>
          )}
        </div>

        {/* Right Notebook Editor */}
        <form
          onSubmit={handleSave}
          className={`lg:col-span-8 card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4 ${activeColorMeta.bg}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {NOTE_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-label={`Set notebook color ${c.id}`}
                  onClick={() => setColor(c.id)}
                  className={`w-6 h-6 rounded-full ${c.swatch} cursor-pointer transition ${
                    color === c.id ? `ring-2 ring-offset-2 ${c.ring} dark:ring-offset-slate-900` : 'opacity-70 hover:opacity-100'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPinned((p) => !p)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold border cursor-pointer ${
                  pinned
                    ? 'bg-amber-100 dark:bg-amber-950/60 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-200'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Pin className="w-3.5 h-3.5" aria-hidden="true" />
                {pinned ? 'Pinned' : 'Pin'}
              </button>
              <button
                type="button"
                onClick={() => setShowSketchPad((s) => !s)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold border cursor-pointer ${
                  showSketchPad
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                <PenTool className="w-3.5 h-3.5" aria-hidden="true" />
                Handwriting Sketch
              </button>
            </div>
          </div>

          {formError && (
            <p role="alert" className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              {formError}
            </p>
          )}

          <div>
            <label htmlFor="note-title" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Note Title
            </label>
            <input
              id="note-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Thermodynamics First Law Summary"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-base font-semibold text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="note-subject" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Subject
              </label>
              <input
                id="note-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Physics, Arabic, Economics..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="note-folder" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Folder
              </label>
              <input
                id="note-folder"
                type="text"
                value={folder}
                onChange={(e) => setFolder(e.target.value)}
                placeholder="Lecture Notes, Exam Prep..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="note-body" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Notes & Formulas
            </label>
            <textarea
              id="note-body"
              rows={9}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write lecture notes, key definitions, Bengali/English summaries, or derivations..."
              className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 text-sm leading-relaxed text-slate-900 dark:text-white resize-y"
            />
          </div>

          {/* Optional Handwriting / Diagram Canvas */}
          {showSketchPad && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700">
                  Draw equations or diagrams (touch, stylus, or mouse)
                </span>
                <div className="flex items-center gap-2">
                  {['#4F46E5', '#0F172A', '#059669', '#DC2626'].map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      aria-label={`Select ink ${hex}`}
                      onClick={() => setPenColor(hex)}
                      className={`w-5 h-5 rounded-full cursor-pointer ${penColor === hex ? 'ring-2 ring-offset-1 ring-slate-900' : ''}`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                  <button
                    type="button"
                    onClick={clearCanvas}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
                  >
                    <Eraser className="w-3.5 h-3.5" aria-hidden="true" />
                    Clear
                  </button>
                </div>
              </div>
              <canvas
                ref={canvasRef}
                width={720}
                height={220}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerLeave={onPointerUp}
                className="w-full h-48 rounded-xl border border-slate-200 touch-none cursor-crosshair bg-slate-50/50"
              />
            </div>
          )}

          {sketchDataUrl && !showSketchPad && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white p-3">
              <p className="text-xs font-semibold text-slate-500 mb-2">Attached Handwriting Sketch</p>
              <img src={sketchDataUrl} alt="Saved handwritten diagram" className="max-h-40 object-contain" />
            </div>
          )}

          <div className="flex items-center justify-between gap-4 pt-2">
            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              {savedNotice || ''}
            </span>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition cursor-pointer"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              Save Note
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
