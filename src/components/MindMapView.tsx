import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Download,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';
import { buildRadialMindMapLayout } from '../utils/studyEngine';
import type { MindMap, MindMapEdge, MindMapNode } from '../types/study';

const BRANCH_COLORS = ['#7C3AED', '#0284C7', '#059669', '#EA580C', '#DB2777', '#0891B2'];

export const MindMapView: React.FC = () => {
  const { mindMaps, profile, saveMindMap, deleteMindMap } = useStudyHub();
  const initialMap = mindMaps[0];

  const [activeId, setActiveId] = useState<string | null>(initialMap?.id ?? null);
  const [title, setTitle] = useState(initialMap?.title ?? 'Universal Study System');
  const [subject, setSubject] = useState(initialMap?.subject ?? (profile?.subjects?.[0] ?? 'General'));
  const [nodes, setNodes] = useState<MindMapNode[]>(
    initialMap?.nodes ?? [
      { id: 'root', label: 'Core Topic', x: 440, y: 240, color: '#4F46E5', isRoot: true },
    ]
  );
  const [edges, setEdges] = useState<MindMapEdge[]>(initialMap?.edges ?? []);
  const [selectedNodeId, setSelectedNodeId] = useState<string>('root');
  const [childLabel, setChildLabel] = useState('');
  const [aiTopic, setAiTopic] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragNodeRef = useRef<string | null>(null);

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) ?? nodes[0],
    [nodes, selectedNodeId]
  );

  const loadMap = (m: MindMap) => {
    setActiveId(m.id);
    setTitle(m.title);
    setSubject(m.subject);
    setNodes(m.nodes);
    setEdges(m.edges);
    setSelectedNodeId(m.nodes[0]?.id ?? 'root');
  };

  const addChildNode = (e: React.FormEvent) => {
    e.preventDefault();
    const label = childLabel.trim();
    if (!label || !selectedNode) return;
    const angle = Math.random() * Math.PI * 2;
    const nx = Math.max(85, Math.min(795, Math.round(selectedNode.x + Math.cos(angle) * 145)));
    const ny = Math.max(45, Math.min(455, Math.round(selectedNode.y + Math.sin(angle) * 105)));
    const id = `n_${Date.now()}`;
    const color = selectedNode.isRoot
      ? BRANCH_COLORS[nodes.length % BRANCH_COLORS.length]
      : selectedNode.color;
    setNodes((prev) => [...prev, { id, label: label.slice(0, 48), x: nx, y: ny, color }]);
    setEdges((prev) => [...prev, { id: `e_${selectedNode.id}_${id}`, from: selectedNode.id, to: id }]);
    setChildLabel('');
    setSelectedNodeId(id);
  };

  const updateSelectedLabel = (newLabel: string) => {
    if (!selectedNode) return;
    setNodes((prev) =>
      prev.map((n) => (n.id === selectedNode.id ? { ...n, label: newLabel.slice(0, 60) } : n))
    );
  };

  const removeSelectedNode = () => {
    if (!selectedNode || selectedNode.isRoot) return;
    setNodes((prev) => prev.filter((n) => n.id !== selectedNode.id));
    setEdges((prev) => prev.filter((e) => e.from !== selectedNode.id && e.to !== selectedNode.id));
    setSelectedNodeId('root');
  };

  const handleSave = async () => {
    const saved = await saveMindMap({
      id: activeId ?? undefined,
      title: title.trim() || 'Untitled Mind Map',
      subject: subject.trim() || 'General',
      nodes,
      edges,
    });
    setActiveId(saved.id);
    setSavedMsg('Mind map saved!');
    setTimeout(() => setSavedMsg(null), 2200);
  };

  const handleAIGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiTopic.trim() || aiLoading) return;
    setAiError(null);
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai/mindmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: aiTopic.trim(),
          subject,
          language: profile?.language ?? 'en',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not generate mind map.');
      const layout = buildRadialMindMapLayout(data.title || aiTopic.trim(), data.branches || []);
      setActiveId(null);
      setTitle(data.title || aiTopic.trim());
      setNodes(layout.nodes);
      setEdges(layout.edges);
      setSelectedNodeId('root');
      setAiTopic('');
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Mind map generation failed.');
    } finally {
      setAiLoading(false);
    }
  };

  const exportSVG = () => {
    if (!svgRef.current) return;
    const blob = new Blob([svgRef.current.outerHTML], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title.replace(/\s+/g, '_').toLowerCase() || 'mindmap'}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragNodeRef.current || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = Math.max(70, Math.min(810, ((e.clientX - rect.left) / rect.width) * 880));
    const y = Math.max(40, Math.min(480, ((e.clientY - rect.top) / rect.height) * 520));
    const targetId = dragNodeRef.current;
    setNodes((prev) => prev.map((n) => (n.id === targetId ? { ...n, x: Math.round(x), y: Math.round(y) } : n)));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold bg-gradient-to-r from-teal-700 via-emerald-600 to-sky-600 dark:from-teal-300 dark:via-emerald-300 dark:to-sky-300 bg-clip-text text-transparent">
            Visual Mind Map Maker
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Drag nodes, add connected branches, generate topic maps with AI, and export as SVG.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={exportSVG}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Export SVG
          </button>
          <button
            type="button"
            onClick={() => void handleSave()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            {savedMsg || 'Save Map'}
          </button>
        </div>
      </div>

      {/* AI Generator Bar */}
      <form
        onSubmit={handleAIGenerate}
        className="card-3d rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
      >
        <label htmlFor="mm-ai-topic" className="sr-only">
          Topic for AI Mind Map
        </label>
        <input
          id="mm-ai-topic"
          type="text"
          value={aiTopic}
          onChange={(e) => setAiTopic(e.target.value)}
          placeholder="Generate an AI mind map for any topic (e.g., Cell Biology, World War II, OSI Model)..."
          className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm"
        />
        <button
          type="submit"
          disabled={aiLoading || !aiTopic.trim()}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110 transition cursor-pointer disabled:opacity-50 whitespace-nowrap"
        >
          {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {aiLoading ? 'Mapping...' : 'Generate AI Mind Map'}
        </button>
      </form>

      {aiError && (
        <div role="alert" className="flex items-center gap-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{aiError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive SVG Canvas */}
        <div className="lg:col-span-8 card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-4 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 px-1">
            <input
              aria-label="Mind map title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="font-display font-bold text-base bg-transparent text-slate-900 dark:text-white focus:outline-none border-b border-transparent focus:border-teal-500"
            />
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Click a node to edit · Drag to reposition
            </span>
          </div>

          <svg
            ref={svgRef}
            data-testid="mindmap-canvas"
            viewBox="0 0 880 520"
            onPointerMove={handleSvgPointerMove}
            onPointerUp={() => {
              dragNodeRef.current = null;
            }}
            onPointerLeave={() => {
              dragNodeRef.current = null;
            }}
            className="w-full h-[420px] rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/70 dark:border-slate-800 select-none touch-none"
          >
            {/* Curved Bezier Connections */}
            {edges.map((edge) => {
              const from = nodes.find((n) => n.id === edge.from);
              const to = nodes.find((n) => n.id === edge.to);
              if (!from || !to) return null;
              const mx = (from.x + to.x) / 2;
              return (
                <path
                  key={edge.id}
                  d={`M ${from.x} ${from.y} C ${mx} ${from.y}, ${mx} ${to.y}, ${to.x} ${to.y}`}
                  fill="none"
                  stroke={to.color}
                  strokeWidth={2.5}
                  strokeOpacity={0.65}
                />
              );
            })}

            {/* Nodes */}
            {nodes.map((node) => {
              const isSelected = node.id === selectedNodeId;
              const width = Math.max(110, Math.min(180, node.label.length * 7.8 + 28));
              const height = node.isRoot ? 44 : 36;
              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onPointerDown={() => {
                    setSelectedNodeId(node.id);
                    dragNodeRef.current = node.id;
                  }}
                  className="cursor-grab active:cursor-grabbing"
                >
                  <rect
                    x={-width / 2}
                    y={-height / 2}
                    width={width}
                    height={height}
                    rx={node.isRoot ? 16 : 12}
                    fill={node.color}
                    stroke={isSelected ? '#FDE047' : '#FFFFFF'}
                    strokeWidth={isSelected ? 3 : 1.5}
                  />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#FFFFFF"
                    fontSize={node.isRoot ? 13 : 11.5}
                    fontWeight={600}
                  >
                    {node.label.length > 22 ? `${node.label.slice(0, 20)}…` : node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Right Controls & Saved Maps */}
        <div className="lg:col-span-4 space-y-5">
          {selectedNode && (
            <div className="card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Edit Selected Node
                </h2>
                {!selectedNode.isRoot && (
                  <button
                    type="button"
                    onClick={removeSelectedNode}
                    aria-label="Delete selected node"
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div>
                <label htmlFor="mm-node-label" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Node Text
                </label>
                <input
                  id="mm-node-label"
                  type="text"
                  value={selectedNode.label}
                  onChange={(e) => updateSelectedLabel(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm"
                />
              </div>

              <form onSubmit={addChildNode} className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                <label htmlFor="mm-child-input" className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Add Connected Branch to "{selectedNode.label}"
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="mm-child-input"
                    type="text"
                    value={childLabel}
                    onChange={(e) => setChildLabel(e.target.value)}
                    placeholder="New sub-concept..."
                    className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    Add
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Saved Mind Maps */}
          <div className="card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Saved Mind Maps ({mindMaps.length})
            </h2>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {mindMaps.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 dark:border-slate-800 px-3 py-2 bg-white dark:bg-slate-900"
                >
                  <button
                    type="button"
                    onClick={() => loadMap(m)}
                    className="text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{m.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {m.nodes.length} nodes · {m.subject}
                    </p>
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete mind map ${m.title}`}
                    onClick={() => void deleteMindMap(m.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
