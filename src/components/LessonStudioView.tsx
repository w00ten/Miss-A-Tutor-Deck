import { useEffect, useState } from 'react';
import {
  CheckSquare,
  Download,
  Eye,
  FileText,
  Loader2,
  Plus,
  Printer,
  Square,
  Type as TypeIcon,
  X,
} from 'lucide-react';
import type { LessonProgram, StudentRecord, StudioPreferences } from '../types';
import { downloadLessonXlsx, exportLessonProgramCsv } from '../utils/exportUtils';

interface LessonStudioViewProps {
  programs: LessonProgram[];
  students: StudentRecord[];
  activeProgramId: string;
  authToken: string;
  preferences: StudioPreferences;
  onSelectProgramId: (id: string) => void;
  onToggleChecklistItem: (programId: string, itemIndex: number) => void;
  onAddAccommodation: (programId: string, area: string, approach: string) => void;
  onAddProgram: (program: LessonProgram) => void;
  onSessionExpired: () => void;
  onNotify: (message: string) => void;
}

export function LessonStudioView({
  programs,
  students,
  activeProgramId,
  authToken,
  preferences,
  onSelectProgramId,
  onToggleChecklistItem,
  onAddAccommodation,
  onAddProgram,
  onSessionExpired,
  onNotify,
}: LessonStudioViewProps) {
  const activeProgram =
    programs.find((p) => p.id === activeProgramId) ?? programs[0];

  const [sessionIndex, setSessionIndex] = useState(0);
  const [subView, setSubView] = useState<'plan' | 'worksheet' | 'answers'>('plan');
  const [dyslexiaMode, setDyslexiaMode] = useState(true);
  const [largeTextMode, setLargeTextMode] = useState(
    preferences.worksheetFontSize === 'large'
  );
  const [isExportingXlsx, setIsExportingXlsx] = useState(false);
  const [showGeneratorModal, setShowGeneratorModal] = useState(false);

  // Add custom accommodation inline
  const [newAccArea, setNewAccArea] = useState('');
  const [newAccApproach, setNewAccApproach] = useState('');

  // Generator modal state
  const [genStudentId, setGenStudentId] = useState(students[0]?.id ?? '');
  const [genGrade, setGenGrade] = useState('Grade 9 English');
  const [genProfile, setGenProfile] = useState(
    'Dyslexia & sensory sensitivity; understands spoken English well, needs S+V+O sentence building and reading scaffolding.'
  );
  const [genFocus, setGenFocus] = useState(
    'Sentence construction, grammar tenses, reading comprehension, paragraph writing'
  );
  const [genSessions, setGenSessions] = useState(4);
  const [genDuration, setGenDuration] = useState(
    preferences.defaultSessionDuration
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  useEffect(() => {
    setLargeTextMode(preferences.worksheetFontSize === 'large');
    setGenDuration(preferences.defaultSessionDuration);
  }, [preferences.worksheetFontSize, preferences.defaultSessionDuration]);

  if (!activeProgram) {
    return null;
  }

  const activeSession =
    activeProgram.sessions[sessionIndex] ?? activeProgram.sessions[0];
  const checkedCount = activeProgram.checkedItems.length;
  const totalChecklist = activeProgram.assessmentChecklist.length || 1;
  const checklistPct = Math.round((checkedCount / totalChecklist) * 100);

  async function handleGenerateProgram(e: React.FormEvent) {
    e.preventDefault();
    setIsGenerating(true);
    setGenError(null);
    const chosenStudent = students.find((s) => s.id === genStudentId);

    try {
      const response = await fetch('/api/generate-lesson', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          studentName: chosenStudent?.name ?? 'Student',
          gradeLevel: genGrade,
          learningProfile: genProfile,
          focusAreas: genFocus,
          sessionCount: genSessions,
          durationMinutes: genDuration,
        }),
      });
      if (response.status === 401) {
        onSessionExpired();
        return;
      }
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not generate lesson program.');
      }

      const newProgram: LessonProgram = {
        id: `program-${Date.now()}`,
        studentId: chosenStudent?.id,
        studentName: chosenStudent?.name ?? 'Student',
        gradeLevel: genGrade,
        sessionDurationMinutes: genDuration,
        title: data.title,
        teachingApproach: data.teachingApproach,
        revisedPriorities: data.revisedPriorities ?? [],
        accommodations: data.accommodations ?? [],
        assessmentChecklist: data.assessmentChecklist ?? [],
        checkedItems: [],
        sessions: data.sessions ?? [],
        createdAt: new Date().toISOString().slice(0, 10),
      };
      onAddProgram(newProgram);
      onSelectProgramId(newProgram.id);
      setSessionIndex(0);
      setShowGeneratorModal(false);
      onNotify(
        `Created ${newProgram.sessions.length}-session workbook for ${newProgram.studentName}`
      );
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Generation failed.');
    } finally {
      setIsGenerating(false);
    }
  }

  function handleSaveAccommodation(e: React.FormEvent) {
    e.preventDefault();
    if (!newAccArea.trim() || !newAccApproach.trim()) return;
    onAddAccommodation(activeProgram.id, newAccArea.trim(), newAccApproach.trim());
    setNewAccArea('');
    setNewAccApproach('');
    onNotify('Added custom classroom accommodation');
  }

  return (
    <section className="space-y-8">
      {/* Header */}
      <div className="no-print flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 pb-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            Dyslexia-Friendly Lesson &amp; Workbook Studio
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Structured multi-session tutoring plans, printable student worksheets, teacher answer keys, and live skill assessment tracking.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setDyslexiaMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
              dyslexiaMode
                ? 'bg-[#0F4C81]/10 text-[#0F4C81] border-[#0F4C81]/30'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Spacing: {dyslexiaMode ? 'Wide' : 'Standard'}
          </button>

          <button
            type="button"
            onClick={() => setLargeTextMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
              largeTextMode
                ? 'bg-[#0F4C81]/10 text-[#0F4C81] border-[#0F4C81]/30'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <TypeIcon className="w-3.5 h-3.5" />
            Text: {largeTextMode ? 'Large' : 'Standard'}
          </button>

          <button
            type="button"
            disabled={isExportingXlsx}
            onClick={async () => {
              setIsExportingXlsx(true);
              try {
                await downloadLessonXlsx(
                  activeProgram,
                  preferences.teacherName,
                  authToken
                );
                onNotify('Downloaded formatted Excel (.xlsx) lesson workbook with logo');
              } catch (err) {
                const e = err as Error & { status?: number };
                if (e.status === 401) {
                  onSessionExpired();
                  return;
                }
                onNotify(e.message || 'Could not export lesson workbook.');
              } finally {
                setIsExportingXlsx(false);
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5" />
            {isExportingXlsx ? 'Exporting...' : 'Formatted Excel (.xlsx)'}
          </button>

          <button
            type="button"
            onClick={() => {
              exportLessonProgramCsv(activeProgram);
              onNotify('Exported workbook as Google Sheets / Excel CSV');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            CSV
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print / Save PDF
          </button>

          <button
            type="button"
            onClick={() => setShowGeneratorModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F4C81] rounded-lg hover:bg-[#0B3B66] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New AI Plan
          </button>
        </div>
      </div>

      {/* Program Selector Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {programs.map((prog) => (
            <button
              key={prog.id}
              type="button"
              onClick={() => {
                onSelectProgramId(prog.id);
                setSessionIndex(0);
              }}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                prog.id === activeProgram.id
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              {prog.title}
            </button>
          ))}
        </div>
      </div>

      {/* Program Summary Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
        <div className="space-y-1">
          <span className="text-xs font-medium text-slate-500">Program</span>
          <p className="font-display text-lg font-semibold text-slate-900">
            {activeProgram.gradeLevel}
          </p>
          <p className="text-xs text-slate-600 tabular-nums">
            {activeProgram.sessions.length} sessions ×{' '}
            {activeProgram.sessionDurationMinutes} minutes
          </p>
        </div>

        <div className="md:col-span-2 space-y-1">
          <span className="text-xs font-medium text-slate-500">
            Teaching Approach
          </span>
          <p className="text-sm text-slate-700 leading-relaxed">
            {activeProgram.teachingApproach}
          </p>
        </div>
      </div>

      {/* Main 2-Zone Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6 print-full">
          {/* Session Tabs + SubView Segmented Control */}
          <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 overflow-x-auto">
              {activeProgram.sessions.map((s, idx) => (
                <button
                  key={s.sessionNumber}
                  type="button"
                  onClick={() => setSessionIndex(idx)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    idx === sessionIndex
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Session {s.sessionNumber}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 overflow-x-auto max-w-full shrink-0">
              {(
                [
                  { id: 'plan', label: 'Lesson Plan' },
                  { id: 'worksheet', label: 'Student Worksheet' },
                  { id: 'answers', label: 'Answer Key' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSubView(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    subView === tab.id
                      ? 'bg-white text-[#0F4C81] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {activeSession && (
            <div
              className={`border border-slate-200 rounded-xl p-4 sm:p-8 space-y-6 transition-colors ${
                dyslexiaMode && subView === 'worksheet'
                  ? 'bg-[#F4F7FA] dyslexia-reading'
                  : 'bg-white'
              }`}
            >
              <div className="border-b border-slate-200 pb-5 space-y-2">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                  <span className="font-semibold text-[#0F4C81]">
                    Session {activeSession.sessionNumber} of{' '}
                    {activeProgram.sessions.length}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeSession.mainFocus}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {activeProgram.sessionDurationMinutes} min
                  </span>
                </div>
                <h2 className="font-display text-2xl font-semibold text-slate-900">
                  {activeSession.title}
                </h2>
                <p
                  className={`text-slate-600 leading-relaxed ${
                    largeTextMode ? 'text-base' : 'text-sm'
                  }`}
                >
                  {activeSession.learningObjective}
                </p>
              </div>

              {subView === 'plan' && (
                <div className="space-y-6">
                  {activeSession.blocks.map((block, bIdx) => (
                    <div
                      key={bIdx}
                      className="print-break-inside-avoid pb-6 border-b border-slate-100 last:border-b-0 last:pb-0 space-y-3"
                    >
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="font-display text-base font-semibold text-slate-900">
                          {block.title}
                        </h3>
                        <span className="font-mono text-xs font-medium text-slate-600 tabular-nums shrink-0">
                          {block.minutes} min
                        </span>
                      </div>

                      <ol
                        className={`space-y-2 text-slate-700 list-decimal pl-5 ${
                          largeTextMode ? 'text-base' : 'text-sm'
                        } ${dyslexiaMode ? 'dyslexia-reading' : 'leading-relaxed'}`}
                      >
                        {block.instructions.map((step, sIdx) => (
                          <li key={sIdx}>{step}</li>
                        ))}
                      </ol>

                      {block.teacherNotes.length > 0 && (
                        <div className="pt-1 text-xs text-slate-500 space-y-1">
                          <span className="font-semibold text-slate-600">
                            Teacher observation cues:{' '}
                          </span>
                          {block.teacherNotes.join(' · ')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {subView === 'worksheet' && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                      <FileText className="w-4 h-4 text-[#0F4C81]" />
                      <span>Printable Student Worksheet</span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-slate-900">
                      {activeSession.worksheetTitle}
                    </h3>
                    <p
                      className={`text-slate-700 leading-relaxed ${
                        largeTextMode ? 'text-base' : 'text-sm'
                      }`}
                    >
                      {activeSession.worksheetPrompt}
                    </p>
                  </div>

                  <div className="p-4 bg-white border border-slate-200 rounded-lg space-y-2">
                    <span className="text-xs font-semibold text-slate-600">
                      Helpful Word Bank
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {activeSession.worksheetWordBank.map((word) => (
                        <span
                          key={word}
                          className={`px-3 py-1.5 font-medium bg-slate-50 border border-slate-200 rounded-md text-slate-800 ${
                            largeTextMode ? 'text-base' : 'text-sm'
                          }`}
                        >
                          {word}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-5">
                    {activeSession.worksheetExercises.map((ex, eIdx) => (
                      <div
                        key={eIdx}
                        className="p-5 bg-white border border-slate-200 rounded-lg space-y-4 print-break-inside-avoid"
                      >
                        <p
                          className={`font-medium text-slate-900 ${
                            largeTextMode ? 'text-lg' : 'text-base'
                          }`}
                        >
                          {ex}
                        </p>
                        <div className="h-8 border-b border-dashed border-slate-300" />
                        <div className="h-6 border-b border-dashed border-slate-300" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {subView === 'answers' && (
                <div className="space-y-4">
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    Teacher Answer Guidance — Session {activeSession.sessionNumber}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Accept alternative wording when the student demonstrates correct Subject + Verb structure and meaning.
                  </p>
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
                    {activeSession.answerKey.map((ans, aIdx) => (
                      <div
                        key={aIdx}
                        className={`p-4 bg-slate-50/50 text-slate-800 leading-relaxed ${
                          largeTextMode ? 'text-base' : 'text-sm'
                        }`}
                      >
                        {ans}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Accommodations Table + Custom Addition */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 print-break-inside-avoid">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Dyslexia &amp; Sensory Accommodations
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-2.5 pr-4 w-40">Area</th>
                    <th className="py-2.5">Classroom Adaptation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeProgram.accommodations.map((row, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 pr-4 font-semibold text-slate-900 whitespace-nowrap">
                        {row.area}
                      </td>
                      <td className="py-2.5 text-slate-700">{row.approach}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <form
              onSubmit={handleSaveAccommodation}
              className="no-print pt-3 border-t border-slate-100 flex flex-col sm:flex-row gap-2"
            >
              <input
                type="text"
                value={newAccArea}
                onChange={(e) => setNewAccArea(e.target.value)}
                placeholder="Area (e.g., Breaks)"
                className="sm:w-40 px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-[#0F4C81]"
              />
              <input
                type="text"
                value={newAccApproach}
                onChange={(e) => setNewAccApproach(e.target.value)}
                placeholder="Add custom classroom adaptation for this student..."
                className="flex-1 px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-[#0F4C81]"
              />
              <button
                type="submit"
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 whitespace-nowrap cursor-pointer"
              >
                Add Rule
              </button>
            </form>
          </div>
        </div>

        {/* Right: Interactive 10-Point Assessment Checklist & Priorities */}
        <aside className="lg:col-span-4 space-y-6 no-print">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Assessment Checklist
              </h3>
              <span className="font-mono text-xs font-semibold text-[#0F4C81] tabular-nums">
                {checkedCount}/{totalChecklist} assessed
              </span>
            </div>

            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 transition-all duration-200"
                style={{ width: `${checklistPct}%` }}
              />
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Tick each skill once observed during Session 1 to guide pacing for Sessions 2–4.
            </p>

            <div className="space-y-2 pt-1">
              {activeProgram.assessmentChecklist.map((item, idx) => {
                const isChecked = activeProgram.checkedItems.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onToggleChecklistItem(activeProgram.id, idx)}
                    className={`w-full flex items-start gap-3 text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                      isChecked
                        ? 'bg-emerald-50/50 border-emerald-200 text-slate-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {isChecked ? (
                      <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    )}
                    <span className="text-xs leading-relaxed">{item}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Skill Progression Order
            </h3>
            <ol className="space-y-2 text-xs text-slate-700 list-decimal pl-4 leading-relaxed">
              {activeProgram.revisedPriorities.map((p, idx) => (
                <li key={idx}>{p}</li>
              ))}
            </ol>
          </div>
        </aside>
      </div>

      {/* Generate Custom AI Lesson Plan Modal */}
      {showGeneratorModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-start sm:items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lesson-gen-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-5 sm:p-6 space-y-5 shadow-xl my-4 sm:my-8">
            <div className="flex items-center justify-between">
              <h2
                id="lesson-gen-title"
                className="font-display text-xl font-semibold text-slate-900"
              >
                Create Custom Lesson Plan &amp; Workbook
              </h2>
              <button
                type="button"
                onClick={() => setShowGeneratorModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleGenerateProgram} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Student
                  </label>
                  <select
                    value={genStudentId}
                    onChange={(e) => {
                      const id = e.target.value;
                      setGenStudentId(id);
                      const st = students.find((s) => s.id === id);
                      if (st) {
                        setGenGrade(st.gradeLevel);
                        setGenProfile(st.profileTag);
                        setGenFocus(st.focusAreas.join(', '));
                      }
                    }}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#0F4C81]"
                  >
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Grade / Level
                  </label>
                  <input
                    type="text"
                    value={genGrade}
                    list="lesson-preset-grades"
                    onChange={(e) => setGenGrade(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#0F4C81]"
                  />
                  <datalist id="lesson-preset-grades">
                    <option value="Preschool" />
                    <option value="Early Primary" />
                    <option value="Elementary / Upper Primary" />
                    <option value="Middle School (Grades 6–8)" />
                    <option value="Grade 9 English" />
                  </datalist>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Learning Profile &amp; Support Needs
                </label>
                <textarea
                  rows={2}
                  value={genProfile}
                  onChange={(e) => setGenProfile(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#0F4C81]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Focus Areas
                </label>
                <input
                  type="text"
                  value={genFocus}
                  onChange={(e) => setGenFocus(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#0F4C81]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Sessions
                  </label>
                  <select
                    value={genSessions}
                    onChange={(e) => setGenSessions(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
                  >
                    <option value={2}>2 Sessions</option>
                    <option value={4}>4 Sessions</option>
                    <option value={6}>6 Sessions</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Minutes / Session
                  </label>
                  <select
                    value={genDuration}
                    onChange={(e) => setGenDuration(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
                  >
                    <option value={45}>45 min</option>
                    <option value={60}>60 min</option>
                    <option value={90}>90 min (1.5 hr)</option>
                  </select>
                </div>
              </div>

              {genError && (
                <p className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                  {genError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowGeneratorModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isGenerating}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F4C81] rounded-lg hover:bg-[#0B3B66] disabled:opacity-60 cursor-pointer"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Building Workbook...
                    </>
                  ) : (
                    'Generate Lesson Plan'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
