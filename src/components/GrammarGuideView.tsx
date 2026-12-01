import { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  HelpCircle,
  Loader2,
  RotateCcw,
  Search,
  Wand2,
  XCircle,
} from 'lucide-react';
import { GRAMMAR_CHAPTERS } from '../data/initialData';
import type { GrammarPracticeItem } from '../types';

interface GrammarGuideViewProps {
  authToken: string;
  onSessionExpired: () => void;
  onNotify: (message: string) => void;
}

const SUBJECT_TILES = ['Ethan', 'Clarine', 'Kenneth', 'The Grade 9 student', 'My friend'];
const VERB_TILES = ['reads', 'writes', 'practices', 'builds', 'explores'];
const EXTRA_TILES = [
  'short sentences every morning.',
  'new vocabulary with a word bank.',
  'clear paragraphs in a quiet room.',
  'sight words at the desk.',
];

export function GrammarGuideView({
  authToken,
  onSessionExpired,
  onNotify,
}: GrammarGuideViewProps) {
  const [bandFilter, setBandFilter] = useState<
    'All' | 'Elementary' | 'Middle School'
  >('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChapterId, setSelectedChapterId] = useState(
    GRAMMAR_CHAPTERS[0].id
  );

  // Interactive Sentence Building Block Sandbox state
  const [subjectIdx, setSubjectIdx] = useState(2);
  const [verbIdx, setVerbIdx] = useState(1);
  const [extraIdx, setExtraIdx] = useState(0);

  // Quiz answers state: key = `${chapterId}-${qIdx}`
  const [answers, setAnswers] = useState<Record<string, number>>({});

  // Custom AI drill state
  const [aiDrills, setAiDrills] = useState<
    Record<string, { teachingTip: string; items: GrammarPracticeItem[] }>
  >({});
  const [loadingDrillFor, setLoadingDrillFor] = useState<string | null>(null);
  const [drillError, setDrillError] = useState<string | null>(null);
  const chapterPanelRef = useRef<HTMLDivElement>(null);

  const filteredChapters = useMemo(() => {
    return GRAMMAR_CHAPTERS.filter((ch) => {
      const matchesBand =
        bandFilter === 'All' ||
        ch.band === bandFilter ||
        ch.band === 'Elementary & Middle';
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        ch.title.toLowerCase().includes(q) ||
        ch.summary.toLowerCase().includes(q) ||
        ch.coreRule.toLowerCase().includes(q);
      return matchesBand && matchesQuery;
    });
  }, [bandFilter, searchQuery]);

  const activeChapter =
    filteredChapters.find((c) => c.id === selectedChapterId) ??
    filteredChapters[0] ??
    null;

  async function handleGenerateDrill(chapterId: string, title: string, band: string) {
    setLoadingDrillFor(chapterId);
    setDrillError(null);
    try {
      const response = await fetch('/api/generate-grammar-drill', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          topic: title,
          level: band,
          studentContext: 'Dyslexia-friendly clear scaffolding, short sentences',
        }),
      });
      if (response.status === 401) {
        onSessionExpired();
        return;
      }
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not generate practice drill.');
      }
      setAiDrills((prev) => ({
        ...prev,
        [chapterId]: {
          teachingTip: data.teachingTip ?? '',
          items: Array.isArray(data.items) ? data.items : [],
        },
      }));
      onNotify(`Generated 5 custom practice questions for ${title}`);
    } catch (err) {
      setDrillError(err instanceof Error ? err.message : 'Generation failed.');
    } finally {
      setLoadingDrillFor(null);
    }
  }

  return (
    <section className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 pb-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            Elementary &amp; Middle School Grammar Guide
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Clear, low-clutter grammar rules, visual letter cues, interactive sentence building blocks, and instant practice checks for Preschool–Grade 9.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 overflow-x-auto max-w-full shrink-0">
          {(['All', 'Elementary', 'Middle School'] as const).map((band) => (
            <button
              key={band}
              type="button"
              onClick={() => setBandFilter(band)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                bandFilter === band
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {band}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Chapter List Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search grammar topics (tenses, b/d, nouns)..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F4C81]"
            />
          </div>

          <div className="space-y-2">
            {filteredChapters.map((ch) => {
              const isSelected = activeChapter?.id === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    setSelectedChapterId(ch.id);
                    if (window.innerWidth < 1024) {
                      window.requestAnimationFrame(() => {
                        chapterPanelRef.current?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'start',
                        });
                      });
                    }
                  }}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-white border-[#0F4C81] ring-1 ring-[#0F4C81]/20'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-mono font-medium">
                      Chapter {ch.number}
                    </span>
                    <span>{ch.band}</span>
                  </div>
                  <h2 className="mt-1 font-display text-base font-semibold text-slate-900">
                    {ch.title}
                  </h2>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Chapter Content */}
        {activeChapter ? (
          <div
            ref={chapterPanelRef}
            className="lg:col-span-8 scroll-mt-16 bg-white border border-slate-200 rounded-xl p-5 sm:p-8 space-y-7"
          >
            <div className="border-b border-slate-200 pb-5 space-y-2">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-mono font-medium text-[#0F4C81]">
                  Chapter {activeChapter.number}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeChapter.band}</span>
              </div>
              <h2 className="font-display text-2xl font-semibold text-slate-900">
                {activeChapter.title}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {activeChapter.summary}
              </p>
            </div>

            {/* Core Rule & Formula */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-slate-500">
                Core Teaching Rule
              </h3>
              <p className="text-sm text-slate-800 leading-relaxed dyslexia-reading">
                {activeChapter.coreRule}
              </p>
              {activeChapter.formula && (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg font-mono text-xs sm:text-sm text-slate-900 leading-relaxed">
                  {activeChapter.formula}
                </div>
              )}
            </div>

            {/* Chapter 01 Custom SVG Letter Orientation Visual (b / d / j / k) */}
            {activeChapter.hasLetterCue && (
              <div className="p-5 bg-[#F4F7FA] border border-slate-200 rounded-xl space-y-4">
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Visual Letter Anchor: b vs. d and j vs. k
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    {
                      letter: 'b',
                      cue: 'Bat first, then ball ->',
                      color: '#0F4C81',
                      desc: 'Starts with tall downstroke',
                    },
                    {
                      letter: 'd',
                      cue: '<- Donut first, then stick',
                      color: '#059669',
                      desc: 'Starts with round C-curve',
                    },
                    {
                      letter: 'j',
                      cue: 'Drops below line, hooks left',
                      color: '#D97706',
                      desc: 'Descender + dot on top',
                    },
                    {
                      letter: 'k',
                      cue: 'Tall stick + right kick',
                      color: '#334155',
                      desc: 'Stays on the baseline',
                    },
                  ].map((item) => (
                    <div
                      key={item.letter}
                      className="bg-white border border-slate-200 rounded-lg p-3.5 text-center space-y-2"
                    >
                      <svg
                        viewBox="0 0 80 70"
                        className="w-16 h-14 mx-auto"
                        aria-hidden="true"
                      >
                        <line
                          x1="8"
                          y1="50"
                          x2="72"
                          y2="50"
                          stroke="#CBD5E1"
                          strokeWidth="1.5"
                          strokeDasharray="3 3"
                        />
                        <text
                          x="40"
                          y="48"
                          textAnchor="middle"
                          fontSize="42"
                          fontWeight="700"
                          fontFamily="Plus Jakarta Sans, sans-serif"
                          fill={item.color}
                        >
                          {item.letter}
                        </text>
                      </svg>
                      <p className="text-xs font-semibold text-slate-900">
                        {item.cue}
                      </p>
                      <p className="text-[11px] text-slate-500">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Chapter 02 Interactive Sentence Building Block Sandbox */}
            {activeChapter.hasSentenceBuilder && (
              <div className="p-5 bg-[#F4F7FA] border border-slate-200 rounded-xl space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Interactive Sentence Building Blocks
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setSubjectIdx(0);
                      setVerbIdx(0);
                      setExtraIdx(0);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset
                  </button>
                </div>

                {/* Live Assembled Sentence */}
                <div className="p-4 bg-white border border-slate-200 rounded-lg flex flex-wrap items-center gap-2 text-base font-medium">
                  <span className="px-2.5 py-1 rounded-md bg-[#0F4C81]/10 text-[#0F4C81]">
                    {SUBJECT_TILES[subjectIdx]}
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800">
                    {VERB_TILES[verbIdx]}
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-amber-50 text-amber-900">
                    {EXTRA_TILES[extraIdx]}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <span className="font-semibold text-[#0F4C81]">
                      1. Subject (Who)
                    </span>
                    <div className="space-y-1">
                      {SUBJECT_TILES.map((s, idx) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setSubjectIdx(idx)}
                          className={`w-full text-left px-2.5 py-1.5 rounded-md border transition-colors cursor-pointer ${
                            subjectIdx === idx
                              ? 'bg-[#0F4C81] text-white border-[#0F4C81]'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="font-semibold text-emerald-700">
                      2. Verb (Action)
                    </span>
                    <div className="space-y-1">
                      {VERB_TILES.map((v, idx) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setVerbIdx(idx)}
                          className={`w-full text-left px-2.5 py-1.5 rounded-md border transition-colors cursor-pointer ${
                            verbIdx === idx
                              ? 'bg-emerald-700 text-white border-emerald-700'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="font-semibold text-amber-800">
                      3. Extra Info (What / Where / When)
                    </span>
                    <div className="space-y-1">
                      {EXTRA_TILES.map((ex, idx) => (
                        <button
                          key={ex}
                          type="button"
                          onClick={() => setExtraIdx(idx)}
                          className={`w-full text-left px-2.5 py-1.5 rounded-md border transition-colors cursor-pointer ${
                            extraIdx === idx
                              ? 'bg-amber-700 text-white border-amber-700'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {ex}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Examples */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-slate-500">
                Guided Examples
              </h3>
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
                {activeChapter.examples.map((ex, idx) => (
                  <div key={idx} className="p-4 space-y-1 bg-white">
                    <p className="text-sm font-semibold text-slate-900">
                      {ex.good}
                    </p>
                    <p className="text-xs text-slate-600">{ex.note}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Teaching Tip / Watch Out */}
            <div className="p-4 bg-amber-50/60 border border-amber-200/80 rounded-lg space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Tutor Watch-Out</span>
              </div>
              <p className="text-sm text-amber-950 leading-relaxed">
                {activeChapter.watchOut}
              </p>
            </div>

            {/* Interactive Quick Check */}
            <div className="pt-4 border-t border-slate-200 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Quick Practice Check
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    handleGenerateDrill(
                      activeChapter.id,
                      activeChapter.title,
                      activeChapter.band
                    )
                  }
                  disabled={loadingDrillFor === activeChapter.id}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#0F4C81] bg-[#0F4C81]/8 border border-[#0F4C81]/25 rounded-lg hover:bg-[#0F4C81]/15 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
                >
                  {loadingDrillFor === activeChapter.id ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Creating 5 Items...
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-3.5 h-3.5" />
                      Generate 5 Fresh AI Questions
                    </>
                  )}
                </button>
              </div>

              {drillError && (
                <p className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                  {drillError}
                </p>
              )}

              {aiDrills[activeChapter.id]?.teachingTip && (
                <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3">
                  <span className="font-semibold text-slate-800">
                    Verbal intro tip:{' '}
                  </span>
                  {aiDrills[activeChapter.id].teachingTip}
                </p>
              )}

              <div className="space-y-4">
                {(aiDrills[activeChapter.id]?.items ?? activeChapter.practice).map(
                  (item, qIdx) => {
                    const key = `${activeChapter.id}-${
                      aiDrills[activeChapter.id] ? 'ai' : 'base'
                    }-${qIdx}`;
                    const picked = answers[key];
                    const isAnswered = typeof picked === 'number';
                    const isCorrect = picked === item.correctIndex;

                    return (
                      <div
                        key={key}
                        className="p-4 border border-slate-200 rounded-lg space-y-3"
                      >
                        <p className="text-sm font-medium text-slate-900">
                          {qIdx + 1}. {item.question}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {item.options.map((opt, oIdx) => {
                            const selected = picked === oIdx;
                            let btnStyle =
                              'bg-white border-slate-200 text-slate-700 hover:bg-slate-50';
                            if (isAnswered && oIdx === item.correctIndex) {
                              btnStyle =
                                'bg-emerald-50 border-emerald-400 text-emerald-900 font-medium';
                            } else if (selected && !isCorrect) {
                              btnStyle =
                                'bg-red-50 border-red-300 text-red-800';
                            }
                            return (
                              <button
                                key={oIdx}
                                type="button"
                                onClick={() =>
                                  setAnswers((prev) => ({
                                    ...prev,
                                    [key]: oIdx,
                                  }))
                                }
                                className={`text-left px-3 py-2 text-xs rounded-md border transition-colors cursor-pointer ${btnStyle}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {isAnswered && (
                          <div
                            className={`flex items-start gap-2 text-xs ${
                              isCorrect ? 'text-emerald-700' : 'text-red-700'
                            }`}
                          >
                            {isCorrect ? (
                              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                            ) : (
                              <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            )}
                            <span>{item.explanation}</span>
                          </div>
                        )}
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-500">
            No grammar chapters match your filter.
          </div>
        )}
      </div>
    </section>
  );
}
