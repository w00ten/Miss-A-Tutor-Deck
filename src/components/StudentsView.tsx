import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ClipboardCopy,
  Copy,
  Download,
  FileSpreadsheet,
  LayoutGrid,
  Loader2,
  PenLine,
  Search,
  SlidersHorizontal,
  Trash2,
  UserPen,
  X,
} from 'lucide-react';
import type { StudentRecord, StudentStatus } from '../types';
import {
  buildStudentsTsv,
  downloadStudentsXlsx,
  exportStudentsSheetCsv,
} from '../utils/exportUtils';

function formatUpdatedTimestamp(value: string): string {
  if (!value) return '—';
  if (value.includes('T')) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    }
  }
  return value;
}

interface StudentsViewProps {
  students: StudentRecord[];
  authToken: string;
  teacherName: string;
  showGettingStarted: boolean;
  onDismissGettingStarted: () => void;
  onOpenPreferences: () => void;
  onEditStudent: (student: StudentRecord) => void;
  onWriteReportForStudent: (studentId: string) => void;
  onOpenLessonForStudent: (studentId: string) => void;
  onDeleteStudent: (studentId: string) => void;
  onSessionExpired: () => void;
  onNotify: (message: string) => void;
}

const STATUS_STYLE: Record<StudentStatus, string> = {
  Excelling: 'text-emerald-700',
  Progressing: 'text-[#0F4C81]',
  'Needs Support': 'text-amber-700',
};

export function StudentsView({
  students,
  authToken,
  teacherName,
  showGettingStarted,
  onDismissGettingStarted,
  onOpenPreferences,
  onEditStudent,
  onWriteReportForStudent,
  onOpenLessonForStudent,
  onDeleteStudent,
  onSessionExpired,
  onNotify,
}: StudentsViewProps) {
  const [viewMode, setViewMode] = useState<'cards' | 'sheet'>('cards');
  const [isExportingXlsx, setIsExportingXlsx] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | StudentStatus>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    students[0]?.id ?? ''
  );
  const searchInputRef = useRef<HTMLInputElement>(null);
  const detailPanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';
      if (e.key === '/' && !isTyping) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.gradeLevel.toLowerCase().includes(q) ||
        s.profileTag.toLowerCase().includes(q) ||
        s.focusAreas.some((f) => f.toLowerCase().includes(q)) ||
        s.excelSummary.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [students, searchQuery, statusFilter]);

  const selectedStudent =
    filteredStudents.find((s) => s.id === selectedStudentId) ??
    filteredStudents[0] ??
    null;

  async function handleCopyText(id: string, text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      onNotify(`Copied ${label} to clipboard`);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      onNotify('Unable to copy automatically — please select and copy text manually.');
    }
  }

  async function handleExportXlsx() {
    setIsExportingXlsx(true);
    try {
      await downloadStudentsXlsx(filteredStudents, teacherName, authToken);
      onNotify('Downloaded formatted Excel (.xlsx) report with logo & header');
    } catch (err) {
      const e = err as Error & { status?: number };
      if (e.status === 401) {
        onSessionExpired();
        return;
      }
      onNotify(e.message || 'Could not export Excel workbook.');
    } finally {
      setIsExportingXlsx(false);
    }
  }

  return (
    <section className="space-y-7">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 pb-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            Student Roster &amp; Progress Sheet
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Manage student profiles, copy one-line Google Sheets column updates, and export formatted Excel workbooks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Profiles
            </button>
            <button
              type="button"
              onClick={() => setViewMode('sheet')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'sheet'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Excel / Sheet View
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportXlsx}
            disabled={isExportingXlsx || filteredStudents.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0F4C81] rounded-lg hover:bg-[#0B3B66] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {isExportingXlsx ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                Formatted Excel (.xlsx)
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              handleCopyText(
                'tsv-all',
                buildStudentsTsv(filteredStudents),
                'all rows for Google Sheets / Excel'
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ClipboardCopy className="w-3.5 h-3.5" />
            Copy Table for Sheets
          </button>

          <button
            type="button"
            onClick={() => {
              exportStudentsSheetCsv(filteredStudents);
              onNotify('Exported student progress sheet as CSV');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            CSV
          </button>

          <button
            type="button"
            onClick={onOpenPreferences}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Customize
          </button>
        </div>
      </div>

      {/* Gentle 3-Step Quick Start Banner (Helpful for non-tech-savvy teachers, dismissible) */}
      {showGettingStarted && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1 text-xs">
            <div className="space-y-0.5">
              <span className="font-semibold text-[#0F4C81]">
                1. Pick or Edit a Student
              </span>
              <p className="text-slate-600">
                Select a student below or click Edit Profile to update their level and focus areas.
              </p>
            </div>
            <div className="space-y-0.5">
              <span className="font-semibold text-[#0F4C81]">
                2. Turn Rough Notes into Reports
              </span>
              <p className="text-slate-600">
                Click Write Report to turn quick notes into a WhatsApp update, full report, and Excel cell.
              </p>
            </div>
            <div className="space-y-0.5">
              <span className="font-semibold text-[#0F4C81]">
                3. Print Lessons &amp; Export Sheets
              </span>
              <p className="text-slate-600">
                Use Lesson Studio for dyslexia-friendly worksheets or Copy Table for Google Sheets.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismissGettingStarted}
            className="inline-flex items-center gap-1 self-start md:self-center text-xs font-medium text-slate-500 hover:text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            Hide guide
          </button>
        </div>
      )}

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search student, b/d/j/k, tenses, grade... (press /)"
            className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F4C81]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 overflow-x-auto">
          {(['All', 'Excelling', 'Progressing', 'Needs Support'] as const).map(
            (status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === status
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {status}
              </button>
            )
          )}
        </div>
      </div>

      {filteredStudents.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
          <p className="text-base font-medium text-slate-900">
            No matching students found
          </p>
          <p className="text-sm text-slate-500">
            Try clearing your search filter or add a new student profile.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('All');
            }}
            className="mt-2 px-4 py-2 text-xs font-semibold text-[#0F4C81] border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'sheet' ? (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 whitespace-nowrap">Student</th>
                  <th className="py-3 px-4 whitespace-nowrap">Level</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3 px-4 min-w-[340px]">
                    Excel / Google Sheets Column Summary
                  </th>
                  <th className="py-3 px-4 whitespace-nowrap text-right">
                    Chars
                  </th>
                  <th className="py-3 px-4 whitespace-nowrap text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredStudents.map((student) => (
                  <tr
                    key={student.id}
                    className="hover:bg-slate-50/70 transition-colors align-top"
                  >
                    <td className="py-3.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                      {student.name}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {student.gradeLevel}
                    </td>
                    <td
                      className={`py-3.5 px-4 font-medium whitespace-nowrap ${STATUS_STYLE[student.status]}`}
                    >
                      {student.status}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 leading-relaxed">
                      {student.excelSummary}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {student.excelSummary.length}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText(
                              `sheet-${student.id}`,
                              student.excelSummary,
                              `${student.name}'s Excel summary`
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer"
                        >
                          {copiedId === `sheet-${student.id}` ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copy Cell
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditStudent(student)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer"
                        >
                          <UserPen className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onWriteReportForStudent(student.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#0F4C81] bg-slate-50 border border-slate-200 rounded-md hover:bg-slate-100 cursor-pointer"
                        >
                          <PenLine className="w-3.5 h-3.5" />
                          Report
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Student List Column */}
          <div className="lg:col-span-5 space-y-3">
            {filteredStudents.map((student) => {
              const isSelected = selectedStudent?.id === student.id;
              return (
                <button
                  key={student.id}
                  type="button"
                  onClick={() => {
                    setSelectedStudentId(student.id);
                    if (window.innerWidth < 1024) {
                      window.requestAnimationFrame(() => {
                        detailPanelRef.current?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'start',
                        });
                      });
                    }
                  }}
                  className={`w-full text-left p-4 sm:p-5 rounded-xl border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-white border-[#0F4C81] ring-1 ring-[#0F4C81]/20'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="font-display text-lg font-semibold text-slate-900">
                      {student.name}
                    </h2>
                    <span
                      className={`text-xs font-semibold whitespace-nowrap ${STATUS_STYLE[student.status]}`}
                    >
                      {student.status}
                    </span>
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                    <span>{student.gradeLevel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{student.focusAreas.slice(0, 3).join(' / ')}</span>
                  </div>

                  <p className="mt-3 text-sm text-slate-600 line-clamp-2 leading-relaxed">
                    {student.excelSummary}
                  </p>
                  <div className="mt-2.5 text-[11px] font-mono tabular-nums text-slate-400">
                    Updated {formatUpdatedTimestamp(student.lastUpdated)}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Student Detail Workspace */}
          {selectedStudent && (
            <div
              ref={detailPanelRef}
              className="lg:col-span-7 scroll-mt-16 bg-white border border-slate-200 rounded-xl p-5 sm:p-8 space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>{selectedStudent.gradeLevel}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-semibold ${STATUS_STYLE[selectedStudent.status]}`}
                    >
                      {selectedStudent.status}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Updated {formatUpdatedTimestamp(selectedStudent.lastUpdated)}
                    </span>
                  </div>
                  <h2 className="font-display text-2xl font-semibold text-slate-900">
                    {selectedStudent.name}
                  </h2>
                  <p className="text-sm text-slate-600">
                    {selectedStudent.profileTag}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEditStudent(selectedStudent)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <UserPen className="w-3.5 h-3.5" />
                    Edit Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => onWriteReportForStudent(selectedStudent.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0F4C81] rounded-lg hover:bg-[#0B3B66] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <PenLine className="w-3.5 h-3.5" />
                    Write Report
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenLessonForStudent(selectedStudent.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Lesson Plan
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-500">
                    Excel / Google Sheets Column Summary
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText(
                        `detail-excel-${selectedStudent.id}`,
                        selectedStudent.excelSummary,
                        'Excel summary'
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#0F4C81] hover:underline cursor-pointer"
                  >
                    {copiedId === `detail-excel-${selectedStudent.id}` ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy for Excel
                      </>
                    )}
                  </button>
                </div>
                <p className="p-4 bg-slate-50 rounded-lg text-sm text-slate-800 leading-relaxed font-mono">
                  {selectedStudent.excelSummary}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-500">
                    Parent Chat Message
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText(
                        `detail-parent-${selectedStudent.id}`,
                        selectedStudent.parentMessage,
                        'parent message'
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#0F4C81] hover:underline cursor-pointer"
                  >
                    {copiedId === `detail-parent-${selectedStudent.id}` ? (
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
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {selectedStudent.parentMessage}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-500">
                    Learning Progress Report
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText(
                        `detail-report-${selectedStudent.id}`,
                        selectedStudent.fullReport,
                        'full progress report'
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#0F4C81] hover:underline cursor-pointer"
                  >
                    {copiedId === `detail-report-${selectedStudent.id}` ? (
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
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {selectedStudent.fullReport}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  Focus areas: {selectedStudent.focusAreas.join(' · ')}
                </span>
                {students.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeleteStudent(selectedStudent.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
