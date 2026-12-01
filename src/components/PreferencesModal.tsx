import { useState } from 'react';
import { Plus, RotateCcw, Trash2, X } from 'lucide-react';
import type { StudioPreferences } from '../types';

interface PreferencesModalProps {
  preferences: StudioPreferences;
  defaultPreferences: StudioPreferences;
  onSave: (next: StudioPreferences) => void;
  onClose: () => void;
}

const TONE_OPTIONS = [
  'Warm, encouraging, and parent-friendly',
  'Concise and balanced academic summary',
  'Gentle and reassuring (sensitive / emotional context)',
];

export function PreferencesModal({
  preferences,
  defaultPreferences,
  onSave,
  onClose,
}: PreferencesModalProps) {
  const [draft, setDraft] = useState<StudioPreferences>(preferences);
  const [newChip, setNewChip] = useState('');

  function handleAddChip() {
    const clean = newChip.trim();
    if (!clean) return;
    if (!draft.customObservationChips.includes(clean)) {
      setDraft((prev) => ({
        ...prev,
        customObservationChips: [...prev.customObservationChips, clean],
      }));
    }
    setNewChip('');
  }

  function handleRemoveChip(chip: string) {
    setDraft((prev) => ({
      ...prev,
      customObservationChips: prev.customObservationChips.filter(
        (c) => c !== chip
      ),
    }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSave(draft);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-start sm:items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="prefs-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-xl w-full p-5 sm:p-6 space-y-5 shadow-xl my-4 sm:my-8">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <h2
              id="prefs-modal-title"
              className="font-display text-xl font-semibold text-slate-900"
            >
              Customize Miss Audrey Tutor Deck
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Personalize report lengths, parent sign-off, worksheet sizing, and reusable note phrases.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
            aria-label="Close preferences"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Teacher Sign-off Name
              </label>
              <input
                type="text"
                value={draft.teacherName}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, teacherName: e.target.value }))
                }
                placeholder="Miss Audrey"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#0F4C81]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Excel Column Limit (chars)
              </label>
              <select
                value={draft.excelMaxChars}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    excelMaxChars: Number(e.target.value),
                  }))
                }
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
              >
                <option value={160}>160 chars (Ultra-compact)</option>
                <option value={220}>220 chars (Standard Excel cell)</option>
                <option value={280}>280 chars (Detailed sheet cell)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Default Report Tone
              </label>
              <select
                value={draft.defaultTone}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, defaultTone: e.target.value }))
                }
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
              >
                {TONE_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Lesson Length
                </label>
                <select
                  value={draft.defaultSessionDuration}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      defaultSessionDuration: Number(e.target.value),
                    }))
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
                >
                  <option value={45}>45 min</option>
                  <option value={60}>60 min</option>
                  <option value={90}>90 min</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Worksheet Text
                </label>
                <select
                  value={draft.worksheetFontSize}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      worksheetFontSize: e.target.value as 'standard' | 'large',
                    }))
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900"
                >
                  <option value="standard">Standard</option>
                  <option value="large">Large</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Custom Writing Rule for Reports
            </label>
            <input
              type="text"
              value={draft.customReportInstructions}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  customReportInstructions: e.target.value,
                }))
              }
              placeholder="e.g., Always mention 1 strength first and use simple everyday English."
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#0F4C81]"
            />
          </div>

          {/* Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-center gap-2.5 p-3 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer">
              <input
                type="checkbox"
                checked={draft.includeNextSteps}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, includeNextSteps: e.target.checked }))
                }
                className="rounded border-slate-300 text-[#0F4C81]"
              />
              <span className="text-xs font-medium text-slate-800">
                Suggest 3 next-lesson steps
              </span>
            </label>

            <label className="flex items-center gap-2.5 p-3 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer">
              <input
                type="checkbox"
                checked={draft.showGettingStarted}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    showGettingStarted: e.target.checked,
                  }))
                }
                className="rounded border-slate-300 text-[#0F4C81]"
              />
              <span className="text-xs font-medium text-slate-800">
                Show 3-step quick guide banner
              </span>
            </label>
          </div>

          {/* Custom Quick Observation Phrases */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-700">
              Quick-Insert Observation Phrases (used in Report Writer)
            </span>
            <div className="flex gap-2">
              <input
                type="text"
                value={newChip}
                onChange={(e) => setNewChip(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddChip();
                  }
                }}
                placeholder="Add a phrase you type often..."
                className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#0F4C81]"
              />
              <button
                type="button"
                onClick={handleAddChip}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#0F4C81] rounded-lg hover:bg-[#0B3B66] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>
            <div className="max-h-36 overflow-y-auto space-y-1.5 pt-1">
              {draft.customObservationChips.map((chip) => (
                <div
                  key={chip}
                  className="flex items-center justify-between gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs text-slate-700"
                >
                  <span className="truncate">{chip}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveChip(chip)}
                    className="text-slate-400 hover:text-red-600 shrink-0 cursor-pointer"
                    aria-label={`Remove ${chip}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setDraft(defaultPreferences)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restore Defaults
            </button>

            <div className="flex items-center gap-3">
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
                Save Preferences
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
