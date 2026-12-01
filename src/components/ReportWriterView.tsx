import { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Loader2,
  Save,
  SlidersHorizontal,
  Wand2,
} from 'lucide-react';
import type { StudentRecord, StudioPreferences } from '../types';

interface ReportWriterViewProps {
  students: StudentRecord[];
  selectedStudentId: string;
  authToken: string;
  preferences: StudioPreferences;
  onSelectStudentId: (id: string) => void;
  onUpdatePreferences: (next: StudioPreferences) => void;
  onSaveStudentReport: (
    studentId: string,
    updates: {
      roughNotes: string;
      parentMessage: string;
      fullReport: string;
      excelSummary: string;
    }
  ) => void;
  onSessionExpired: () => void;
  onNotify: (message: string) => void;
}

const TONES = [
  'Warm, encouraging, and parent-friendly',
  'Concise and balanced academic summary',
  'Gentle and reassuring (sensitive / emotional context)',
];

export function ReportWriterView({
  students,
  selectedStudentId,
  authToken,
  preferences,
  onSelectStudentId,
  onUpdatePreferences,
  onSaveStudentReport,
  onSessionExpired,
  onNotify,
}: ReportWriterViewProps) {
  const activeStudent =
    students.find((s) => s.id === selectedStudentId) ?? students[0];

  const [roughNotes, setRoughNotes] = useState(activeStudent?.roughNotes ?? '');
  const [tone, setTone] = useState(preferences.defaultTone);
  const [excelMaxChars, setExcelMaxChars] = useState(preferences.excelMaxChars);
  const [useSignOff, setUseSignOff] = useState(Boolean(preferences.teacherName));
  const [includeNextSteps, setIncludeNextSteps] = useState(
    preferences.includeNextSteps
  );
  const [customInstructions, setCustomInstructions] = useState(
    preferences.customReportInstructions
  );
  const [showParamDrawer, setShowParamDrawer] = useState(false);

  const [parentMessage, setParentMessage] = useState(
    activeStudent?.parentMessage ?? ''
  );
  const [fullReport, setFullReport] = useState(activeStudent?.fullReport ?? '');
  const [excelSummary, setExcelSummary] = useState(
    activeStudent?.excelSummary ?? ''
  );
  const [nextSteps, setNextSteps] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [newQuickPhrase, setNewQuickPhrase] = useState('');

  useEffect(() => {
    if (!activeStudent) return;
    setRoughNotes(activeStudent.roughNotes);
    setParentMessage(activeStudent.parentMessage);
    setFullReport(activeStudent.fullReport);
    setExcelSummary(activeStudent.excelSummary);
    setNextSteps([]);
    setErrorMsg(null);
  }, [activeStudent?.id]);

  useEffect(() => {
    setTone(preferences.defaultTone);
    setExcelMaxChars(preferences.excelMaxChars);
    setIncludeNextSteps(preferences.includeNextSteps);
    setCustomInstructions(preferences.customReportInstructions);
  }, [preferences]);

  function appendObservationChip(text: string) {
    setRoughNotes((prev) => (prev.trim() ? `${prev.trim()}. ${text}` : text));
  }

  function handleAddQuickChip() {
    const clean = newQuickPhrase.trim();
    if (!clean) return;
    if (!preferences.customObservationChips.includes(clean)) {
      onUpdatePreferences({
        ...preferences,
        customObservationChips: [...preferences.customObservationChips, clean],
      });
    }
    appendObservationChip(clean);
    setNewQuickPhrase('');
    onNotify('Added phrase to your quick-insert library');
  }

  async function handleGenerate() {
    if (!activeStudent) return;
    if (!roughNotes.trim()) {
      setErrorMsg('Please enter rough classroom notes before generating.');
      return;
    }
    setIsGenerating(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/generate-report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          studentName: activeStudent.name,
          level: activeStudent.gradeLevel,
          focusAreas: activeStudent.focusAreas,
          roughNotes,
          tone,
          excelMaxChars,
          teacherSignOff: useSignOff ? preferences.teacherName : '',
          includeNextSteps,
          customInstructions,
        }),
      });
      if (response.status === 401) {
        onSessionExpired();
        return;
      }
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate progress report.');
      }
      setParentMessage(data.parentMessage ?? '');
      setFullReport(data.fullReport ?? '');
      setExcelSummary(data.excelSummary ?? '');
      setNextSteps(
        Array.isArray(data.suggestedNextSteps) ? data.suggestedNextSteps : []
      );
      onNotify(`Generated 3 report formats for ${activeStudent.name}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Generation failed.';
      setErrorMsg(msg);
    } finally {
      setIsGenerating(false);
    }
  }

  async function copyValue(field: string, value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      onNotify(`Copied ${label}`);
      setTimeout(() => setCopiedField((p) => (p === field ? null : p)), 1800);
    } catch {
      onNotify('Copy failed — please copy directly from the text box.');
    }
  }

  function handleSaveToRecord() {
    if (!activeStudent) return;
    onSaveStudentReport(activeStudent.id, {
      roughNotes,
      parentMessage,
      fullReport,
      excelSummary,
    });
    onNotify(`Saved updated reports to ${activeStudent.name}'s sheet`);
  }

  return (
    <section className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            Progress Report &amp; Parent Update Writer
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Paste rough classroom notes on the left and generate a compact Excel cell summary, a warm WhatsApp/parent message, and a formal report on the right.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveToRecord}
          disabled={!activeStudent}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
        >
          <Save className="w-3.5 h-3.5" />
          Save to Student Sheet
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Input Column */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-5">
          <div className="space-y-2">
            <label
              htmlFor="report-student-select"
              className="block text-xs font-semibold text-slate-700"
            >
              1. Choose Student
            </label>
            <select
              id="report-student-select"
              value={activeStudent?.id ?? ''}
              onChange={(e) => onSelectStudentId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#0F4C81]"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} — {s.gradeLevel}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="rough-notes-input"
              className="block text-xs font-semibold text-slate-700"
            >
              2. Type or Paste Quick Classroom Notes
            </label>
            <textarea
              id="rough-notes-input"
              rows={5}
              value={roughNotes}
              onChange={(e) => setRoughNotes(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                  e.preventDefault();
                  handleGenerate();
                }
              }}
              placeholder="e.g., Clarine starts to blend and read on her own, just at times still mixes up b, d, j, k..."
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-lg text-slate-900 leading-relaxed placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#0F4C81]"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-500">
              Tap to Add Common Classroom Notes
            </span>
            <div className="flex flex-wrap gap-1.5">
              {preferences.customObservationChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => appendObservationChip(chip)}
                  className="text-left px-2.5 py-1.5 text-xs text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-md transition-colors cursor-pointer"
                >
                  + {chip}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={newQuickPhrase}
                onChange={(e) => setNewQuickPhrase(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddQuickChip();
                  }
                }}
                placeholder="Save a new quick phrase..."
                className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#0F4C81]"
              />
              <button
                type="button"
                onClick={handleAddQuickChip}
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 cursor-pointer whitespace-nowrap"
              >
                Save Phrase
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="tone-select"
              className="block text-xs font-semibold text-slate-700"
            >
              3. Writing Tone
            </label>
            <select
              id="tone-select"
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#0F4C81]"
            >
              {TONES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Customizable Report Parameters Drawer */}
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => setShowParamDrawer((v) => !v)}
              className="w-full flex items-center justify-between px-3.5 py-2.5 bg-slate-50 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#0F4C81]" />
                Customize Output Parameters
              </span>
              {showParamDrawer ? (
                <ChevronUp className="w-4 h-4 text-slate-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500" />
              )}
            </button>

            {showParamDrawer && (
              <div className="p-3.5 space-y-3 bg-white border-t border-slate-200 text-xs">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">
                    Excel / Sheet Summary Max Length
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[160, 220, 280].map((len) => (
                      <button
                        key={len}
                        type="button"
                        onClick={() => setExcelMaxChars(len)}
                        className={`py-1.5 rounded-md border font-mono tabular-nums cursor-pointer ${
                          excelMaxChars === len
                            ? 'bg-[#0F4C81] text-white border-[#0F4C81]'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {len} chars
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                  <input
                    type="checkbox"
                    checked={useSignOff}
                    onChange={(e) => setUseSignOff(e.target.checked)}
                    className="rounded border-slate-300 text-[#0F4C81]"
                  />
                  <span>
                    Sign parent message as &ldquo;{preferences.teacherName || 'Miss Audrey'}&rdquo;
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                  <input
                    type="checkbox"
                    checked={includeNextSteps}
                    onChange={(e) => setIncludeNextSteps(e.target.checked)}
                    className="rounded border-slate-300 text-[#0F4C81]"
                  />
                  <span>Include 3 next-lesson teaching steps</span>
                </label>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">
                    Extra Writing Rule (optional)
                  </label>
                  <input
                    type="text"
                    value={customInstructions}
                    onChange={(e) => setCustomInstructions(e.target.value)}
                    placeholder="e.g., Keep sentences simple and celebrate small wins"
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:bg-white focus:border-[#0F4C81]"
                  />
                </div>
              </div>
            )}
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
              {errorMsg}
            </div>
          )}

          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0F4C81] rounded-lg hover:bg-[#0B3B66] transition-colors cursor-pointer disabled:opacity-60"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Drafting 3 Formats...
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4" />
                Generate All 3 Formats
              </>
            )}
          </button>
        </div>

        {/* Outputs Column */}
        <div className="lg:col-span-7 space-y-5">
          {/* Output 1: Excel / Google Sheets Column */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  1. Excel / Google Sheets Column Summary
                </h2>
                <p className="text-xs text-slate-500">
                  Compact single-cell format (target ≤ {excelMaxChars} chars)
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span
                  className={`font-mono text-xs tabular-nums ${
                    excelSummary.length > excelMaxChars
                      ? 'text-amber-700 font-semibold'
                      : 'text-slate-500'
                  }`}
                >
                  {excelSummary.length}/{excelMaxChars}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    copyValue('excel', excelSummary, 'Excel column summary')
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  {copiedField === 'excel' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Excel Cell
                    </>
                  )}
                </button>
              </div>
            </div>
            <textarea
              rows={3}
              value={excelSummary}
              onChange={(e) => setExcelSummary(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg text-slate-800 leading-relaxed focus:outline-none focus:bg-white focus:border-[#0F4C81]"
            />
          </div>

          {/* Output 2: Parent Chat Message */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  2. Parent Chat Message
                </h2>
                <p className="text-xs text-slate-500">
                  Warm, direct update for WhatsApp, SMS, or parent portal
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  copyValue('parent', parentMessage, 'parent chat message')
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 shrink-0 cursor-pointer"
              >
                {copiedField === 'parent' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy for WhatsApp
                  </>
                )}
              </button>
            </div>
            <textarea
              rows={4}
              value={parentMessage}
              onChange={(e) => setParentMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-800 leading-relaxed focus:outline-none focus:bg-white focus:border-[#0F4C81]"
            />
          </div>

          {/* Output 3: Formal Learning Progress Report */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  3. Learning Progress Report
                </h2>
                <p className="text-xs text-slate-500">
                  Structured report highlighting strengths, goals, and encouragement
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  copyValue('full', fullReport, 'full progress report')
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 shrink-0 cursor-pointer"
              >
                {copiedField === 'full' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Report
                  </>
                )}
              </button>
            </div>
            <textarea
              rows={6}
              value={fullReport}
              onChange={(e) => setFullReport(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-800 leading-relaxed focus:outline-none focus:bg-white focus:border-[#0F4C81]"
            />

            {nextSteps.length > 0 && (
              <div className="pt-3 border-t border-slate-200 space-y-2">
                <h3 className="text-xs font-semibold text-slate-600">
                  Suggested Next-Lesson Practice
                </h3>
                <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                  {nextSteps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
