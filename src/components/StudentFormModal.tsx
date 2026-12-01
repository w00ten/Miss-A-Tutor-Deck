import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { StudentRecord, StudentStatus } from '../types';

interface StudentFormModalProps {
  mode: 'add' | 'edit';
  initialStudent?: StudentRecord | null;
  onClose: () => void;
  onSubmit: (data: {
    name: string;
    gradeLevel: string;
    profileTag: string;
    status: StudentStatus;
    focusAreas: string[];
    roughNotes: string;
    excelSummary: string;
  }) => void;
}

const PRESET_GRADES = [
  'Preschool',
  'Early Primary',
  'Lower Primary (Phonics)',
  'Elementary / Upper Primary',
  'Middle School (Grades 6–8)',
  'Grade 9 English',
];

const QUICK_FOCUS_TAGS = [
  'Phonics Blending',
  'Letter Discrimination (b/d/j/k)',
  'Sight Words',
  'Sentence Structure (S+V+O)',
  'Verb Tenses',
  'Reading Comprehension',
  'Paragraph Writing',
  'Dyslexia Support',
  'Sensory Support',
  'Class Confidence',
];

export function StudentFormModal({
  mode,
  initialStudent,
  onClose,
  onSubmit,
}: StudentFormModalProps) {
  const [name, setName] = useState('');
  const [gradeLevel, setGradeLevel] = useState('Elementary / Upper Primary');
  const [profileTag, setProfileTag] = useState('');
  const [status, setStatus] = useState<StudentStatus>('Progressing');
  const [focusAreas, setFocusAreas] = useState<string[]>([
    'Sentence Structure (S+V+O)',
  ]);
  const [customFocusInput, setCustomFocusInput] = useState('');
  const [roughNotes, setRoughNotes] = useState('');
  const [excelSummary, setExcelSummary] = useState('');

  useEffect(() => {
    if (mode === 'edit' && initialStudent) {
      setName(initialStudent.name);
      setGradeLevel(initialStudent.gradeLevel);
      setProfileTag(initialStudent.profileTag);
      setStatus(initialStudent.status);
      setFocusAreas(initialStudent.focusAreas);
      setRoughNotes(initialStudent.roughNotes);
      setExcelSummary(initialStudent.excelSummary);
    } else {
      setName('');
      setGradeLevel('Elementary / Upper Primary');
      setProfileTag('');
      setStatus('Progressing');
      setFocusAreas(['Sentence Structure (S+V+O)']);
      setRoughNotes('');
      setExcelSummary('');
    }
  }, [mode, initialStudent]);

  function toggleFocusTag(tag: string) {
    setFocusAreas((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  function handleAddCustomFocus() {
    const clean = customFocusInput.trim();
    if (!clean) return;
    if (!focusAreas.includes(clean)) {
      setFocusAreas((prev) => [...prev, clean]);
    }
    setCustomFocusInput('');
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const finalFocus =
      focusAreas.length > 0 ? focusAreas : ['Reading & Writing'];
    onSubmit({
      name: name.trim(),
      gradeLevel: gradeLevel.trim() || 'Elementary',
      profileTag: profileTag.trim() || 'General English Tutoring',
      status,
      focusAreas: finalFocus,
      roughNotes: roughNotes.trim(),
      excelSummary: excelSummary.trim(),
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-start sm:items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-xl w-full p-5 sm:p-6 space-y-5 shadow-xl my-4 sm:my-8">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <h2
              id="student-modal-title"
              className="font-display text-xl font-semibold text-slate-900"
            >
              {mode === 'edit' ? `Edit ${initialStudent?.name ?? 'Student'}` : 'Add Student to Deck'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Tap focus tags or type custom notes — everything updates your sheet automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="student-name-input"
                className="block text-xs font-semibold text-slate-700"
              >
                Student Name
              </label>
              <input
                id="student-name-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Clarine, Kenneth, Ethan"
                required
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#0F4C81]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="student-status-select"
                className="block text-xs font-semibold text-slate-700"
              >
                Current Status
              </label>
              <select
                id="student-status-select"
                value={status}
                onChange={(e) => setStatus(e.target.value as StudentStatus)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#0F4C81]"
              >
                <option value="Excelling">Excelling</option>
                <option value="Progressing">Progressing</option>
                <option value="Needs Support">Needs Support</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="student-grade-input"
                className="block text-xs font-semibold text-slate-700"
              >
                Grade / Level
              </label>
              <input
                id="student-grade-input"
                list="preset-grade-options"
                type="text"
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value)}
                placeholder="Select or type level"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#0F4C81]"
              />
              <datalist id="preset-grade-options">
                {PRESET_GRADES.map((g) => (
                  <option key={g} value={g} />
                ))}
              </datalist>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="student-profile-input"
                className="block text-xs font-semibold text-slate-700"
              >
                Learning Profile Subtitle
              </label>
              <input
                id="student-profile-input"
                type="text"
                value={profileTag}
                onChange={(e) => setProfileTag(e.target.value)}
                placeholder="e.g., Phonics & b/d/j/k letters"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#0F4C81]"
              />
            </div>
          </div>

          {/* Easy Click-to-Toggle Focus Areas */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-700">
              Focus Areas (tap to select or add custom)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_FOCUS_TAGS.map((tag) => {
                const active = focusAreas.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleFocusTag(tag)}
                    className={`px-2.5 py-1.5 text-xs rounded-md border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0F4C81] text-white border-[#0F4C81]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
              {focusAreas
                .filter((t) => !QUICK_FOCUS_TAGS.includes(t))
                .map((customTag) => (
                  <button
                    key={customTag}
                    type="button"
                    onClick={() => toggleFocusTag(customTag)}
                    className="px-2.5 py-1.5 text-xs rounded-md border bg-[#0F4C81] text-white border-[#0F4C81] cursor-pointer"
                  >
                    {customTag} ×
                  </button>
                ))}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={customFocusInput}
                onChange={(e) => setCustomFocusInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomFocus();
                  }
                }}
                placeholder="Add custom focus area..."
                className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#0F4C81]"
              />
              <button
                type="button"
                onClick={handleAddCustomFocus}
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 cursor-pointer"
              >
                Add Tag
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="student-notes-input"
              className="block text-xs font-semibold text-slate-700"
            >
              Classroom Notes / Observations
            </label>
            <textarea
              id="student-notes-input"
              rows={3}
              value={roughNotes}
              onChange={(e) => setRoughNotes(e.target.value)}
              placeholder="Write quick observations or sensory/learning notes..."
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#0F4C81]"
            />
          </div>

          {mode === 'edit' && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="student-excel-input"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Excel / Google Sheets Summary
                </label>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {excelSummary.length} chars
                </span>
              </div>
              <textarea
                id="student-excel-input"
                rows={2}
                value={excelSummary}
                onChange={(e) => setExcelSummary(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-[#0F4C81]"
              />
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold text-white bg-[#0F4C81] rounded-lg hover:bg-[#0B3B66] cursor-pointer"
            >
              {mode === 'edit' ? 'Save Changes' : 'Add Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
