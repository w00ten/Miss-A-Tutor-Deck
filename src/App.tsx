import { useEffect, useRef, useState } from 'react';
import { TopNav } from './components/TopNav';
import { MobileBottomNav } from './components/MobileBottomNav';
import { StudentsView } from './components/StudentsView';
import { ReportWriterView } from './components/ReportWriterView';
import { LessonStudioView } from './components/LessonStudioView';
import { GrammarGuideView } from './components/GrammarGuideView';
import { StudentFormModal } from './components/StudentFormModal';
import { PreferencesModal } from './components/PreferencesModal';
import { LoginView } from './components/LoginView';
import { INITIAL_LESSONS, INITIAL_STUDENTS } from './data/initialData';
import type {
  AppTab,
  LessonProgram,
  StudentRecord,
  StudentStatus,
  StudioPreferences,
} from './types';

const STUDENTS_STORAGE_KEY = 'miss_audrey_students_v1';
const LESSONS_STORAGE_KEY = 'miss_audrey_lessons_v1';
const PREFS_STORAGE_KEY = 'miss_audrey_prefs_v1';

const DEFAULT_PREFERENCES: StudioPreferences = {
  teacherName: 'Miss Audrey',
  defaultTone: 'Warm, encouraging, and parent-friendly',
  excelMaxChars: 220,
  includeNextSteps: true,
  customReportInstructions: '',
  customObservationChips: [
    'No tantrums and participates well in class',
    'Starts to blend sounds and read short sentences',
    'Still occasionally mixes up letters b, d, j, and k',
    'Needs practice with sentence structure and verb tenses',
    'Understands spoken English well; needs writing scaffolds',
    'Recognizes several sight words independently',
  ],
  defaultSessionDuration: 90,
  worksheetFontSize: 'standard',
  showGettingStarted: true,
};

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  // Auth session token held strictly in React state memory
  const [authSession, setAuthSession] = useState<{
    token: string;
    username: string;
  } | null>(null);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AppTab>('students');
  const [students, setStudents] = useState<StudentRecord[]>(() =>
    loadStored(STUDENTS_STORAGE_KEY, INITIAL_STUDENTS)
  );
  const [lessons, setLessons] = useState<LessonProgram[]>(() =>
    loadStored(LESSONS_STORAGE_KEY, INITIAL_LESSONS)
  );
  const [preferences, setPreferences] = useState<StudioPreferences>(() => ({
    ...DEFAULT_PREFERENCES,
    ...loadStored<Partial<StudioPreferences>>(PREFS_STORAGE_KEY, {}),
  }));

  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    students[0]?.id ?? 'ethan'
  );
  const [activeProgramId, setActiveProgramId] = useState<string>(
    lessons[0]?.id ?? 'grade9-dyslexia-4x90'
  );

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [studentModalState, setStudentModalState] = useState<{
    open: boolean;
    mode: 'add' | 'edit';
    student: StudentRecord | null;
  }>({ open: false, mode: 'add', student: null });
  const [showPreferencesModal, setShowPreferencesModal] = useState(false);
  const [cloudSyncReady, setCloudSyncReady] = useState(false);
  const skipNextCloudSaveRef = useRef(false);

  useEffect(() => {
    if (!authSession) {
      setCloudSyncReady(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/state', {
          headers: { Authorization: `Bearer ${authSession.token}` },
        });
        if (res.status === 401) {
          if (!cancelled) handleSessionExpired();
          return;
        }
        if (res.ok) {
          const body = await res.json();
          if (!cancelled && body?.configured && body?.data) {
            skipNextCloudSaveRef.current = true;
            if (Array.isArray(body.data.students)) {
              setStudents(body.data.students);
              if (body.data.students[0]?.id) {
                setSelectedStudentId(body.data.students[0].id);
              }
            }
            if (Array.isArray(body.data.lessons)) {
              setLessons(body.data.lessons);
              if (body.data.lessons[0]?.id) {
                setActiveProgramId(body.data.lessons[0].id);
              }
            }
            if (body.data.preferences && typeof body.data.preferences === 'object') {
              setPreferences({ ...DEFAULT_PREFERENCES, ...body.data.preferences });
            }
          }
        }
      } catch {
        // Fall back to localStorage if cloud load fails
      } finally {
        if (!cancelled) setCloudSyncReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authSession]);
  useEffect(() => {
    if (!authSession || !cloudSyncReady) return;
    if (skipNextCloudSaveRef.current) {
      skipNextCloudSaveRef.current = false;
      return;
    }
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch('/api/state', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authSession.token}`,
          },
          body: JSON.stringify({ students, lessons, preferences }),
        });
        if (res.status === 401) {
          handleSessionExpired();
        }
      } catch {
        // Ignore transient network errors; localStorage still holds the latest state
      }
    }, 800);
    return () => window.clearTimeout(timer);
  }, [authSession, cloudSyncReady, students, lessons, preferences]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STUDENTS_STORAGE_KEY, JSON.stringify(students));
    } catch {
      // Ignore storage quota issues
    }
  }, [students]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify(lessons));
    } catch {
      // Ignore storage quota issues
    }
  }, [lessons]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // Ignore storage quota issues
    }
  }, [preferences]);

  function showToast(message: string) {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 2600);
  }

  function handleSessionExpired() {
    setAuthSession(null);
    setSessionNotice('Your session expired. Please sign in again.');
  }

  function handleSignOut() {
    setAuthSession(null);
    setSessionNotice(null);
  }

  function handleSelectTab(tab: AppTab) {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (!authSession) {
    return (
      <LoginView
        sessionNotice={sessionNotice}
        onAuthenticated={(session) => {
          setAuthSession(session);
          setSessionNotice(null);
        }}
      />
    );
  }

  function handleSaveStudentReport(
    studentId: string,
    updates: {
      roughNotes: string;
      parentMessage: string;
      fullReport: string;
      excelSummary: string;
    }
  ) {
    const today = new Date().toISOString().slice(0, 10);
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              ...updates,
              lastUpdated: today,
            }
          : s
      )
    );
  }

  function handleDeleteStudent(studentId: string) {
    setStudents((prev) => {
      const next = prev.filter((s) => s.id !== studentId);
      if (selectedStudentId === studentId && next[0]) {
        setSelectedStudentId(next[0].id);
      }
      return next;
    });
    showToast('Removed student from deck');
  }

  function handleStudentFormSubmit(data: {
    name: string;
    gradeLevel: string;
    profileTag: string;
    status: StudentStatus;
    focusAreas: string[];
    roughNotes: string;
    excelSummary: string;
  }) {
    const today = new Date().toISOString().slice(0, 10);
    if (studentModalState.mode === 'edit' && studentModalState.student) {
      const targetId = studentModalState.student.id;
      setStudents((prev) =>
        prev.map((s) =>
          s.id === targetId
            ? {
                ...s,
                name: data.name,
                gradeLevel: data.gradeLevel,
                profileTag: data.profileTag,
                status: data.status,
                focusAreas: data.focusAreas,
                roughNotes: data.roughNotes,
                excelSummary: data.excelSummary || s.excelSummary,
                lastUpdated: today,
              }
            : s
        )
      );
      setStudentModalState({ open: false, mode: 'add', student: null });
      showToast(`Saved changes for ${data.name}`);
      return;
    }

    const id = `${data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
    const focusSummary = data.focusAreas.join(', ') || 'English skills';
    const record: StudentRecord = {
      id,
      name: data.name,
      gradeLevel: data.gradeLevel,
      profileTag: data.profileTag,
      status: data.status,
      focusAreas: data.focusAreas,
      roughNotes: data.roughNotes || data.profileTag,
      parentMessage: `${data.name} had a positive session today working on ${focusSummary}. — ${preferences.teacherName || 'Miss Audrey'}`,
      fullReport: `${data.name} is practicing ${focusSummary} at the ${data.gradeLevel} level.`,
      excelSummary:
        data.excelSummary ||
        `${data.name} (${data.gradeLevel}): working on ${focusSummary}.`,
      lastUpdated: today,
    };

    setStudents((prev) => [record, ...prev]);
    setSelectedStudentId(record.id);
    setStudentModalState({ open: false, mode: 'add', student: null });
    setActiveTab('reports');
    showToast(`Added ${record.name} — ready to draft their report`);
  }

  function handleToggleChecklistItem(programId: string, itemIndex: number) {
    setLessons((prev) =>
      prev.map((prog) => {
        if (prog.id !== programId) return prog;
        const exists = prog.checkedItems.includes(itemIndex);
        const nextChecked = exists
          ? prog.checkedItems.filter((i) => i !== itemIndex)
          : [...prog.checkedItems, itemIndex].sort((a, b) => a - b);
        return { ...prog, checkedItems: nextChecked };
      })
    );
  }

  function handleAddAccommodation(
    programId: string,
    area: string,
    approach: string
  ) {
    setLessons((prev) =>
      prev.map((prog) =>
        prog.id === programId
          ? {
              ...prog,
              accommodations: [...prog.accommodations, { area, approach }],
            }
          : prog
      )
    );
  }

  function handleAddProgram(program: LessonProgram) {
    setLessons((prev) => [program, ...prev]);
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onOpenNewStudent={() =>
          setStudentModalState({ open: true, mode: 'add', student: null })
        }
      />

      <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {activeTab === 'students' && (
          <StudentsView
            students={students}
            authToken={authSession.token}
            teacherName={preferences.teacherName}
            showGettingStarted={preferences.showGettingStarted}
            onDismissGettingStarted={() =>
              setPreferences((p) => ({ ...p, showGettingStarted: false }))
            }
            onOpenPreferences={() => setShowPreferencesModal(true)}
            onEditStudent={(student) =>
              setStudentModalState({ open: true, mode: 'edit', student })
            }
            onWriteReportForStudent={(id) => {
              setSelectedStudentId(id);
              setActiveTab('reports');
            }}
            onOpenLessonForStudent={(id) => {
              const matchingProgram = lessons.find((l) => l.studentId === id);
              if (matchingProgram) {
                setActiveProgramId(matchingProgram.id);
              }
              setActiveTab('lessons');
            }}
            onDeleteStudent={handleDeleteStudent}
            onSessionExpired={handleSessionExpired}
            onNotify={showToast}
          />
        )}

        {activeTab === 'reports' && (
          <ReportWriterView
            students={students}
            selectedStudentId={selectedStudentId}
            authToken={authSession.token}
            preferences={preferences}
            onSelectStudentId={setSelectedStudentId}
            onUpdatePreferences={setPreferences}
            onSaveStudentReport={handleSaveStudentReport}
            onSessionExpired={handleSessionExpired}
            onNotify={showToast}
          />
        )}

        {activeTab === 'lessons' && (
          <LessonStudioView
            programs={lessons}
            students={students}
            activeProgramId={activeProgramId}
            authToken={authSession.token}
            preferences={preferences}
            onSelectProgramId={setActiveProgramId}
            onToggleChecklistItem={handleToggleChecklistItem}
            onAddAccommodation={handleAddAccommodation}
            onAddProgram={handleAddProgram}
            onSessionExpired={handleSessionExpired}
            onNotify={showToast}
          />
        )}

        {activeTab === 'grammar' && (
          <GrammarGuideView
            authToken={authSession.token}
            onSessionExpired={handleSessionExpired}
            onNotify={showToast}
          />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white pb-20 md:pb-0">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            Miss Audrey Tutor Deck · Signed in as {authSession.username}
          </span>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setShowPreferencesModal(true)}
              className="text-slate-500 hover:text-slate-900 underline cursor-pointer"
            >
              Customize Parameters
            </button>
            <button
              type="button"
              onClick={() => {
                setStudents(INITIAL_STUDENTS);
                setLessons(INITIAL_LESSONS);
                setSelectedStudentId(INITIAL_STUDENTS[0].id);
                setActiveProgramId(INITIAL_LESSONS[0].id);
                showToast('Restored default sample roster and Grade 9 workbook');
              }}
              className="text-slate-500 hover:text-slate-900 underline cursor-pointer"
            >
              Reset Sample Data
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="text-slate-600 hover:text-slate-900 font-medium underline cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </footer>

      <MobileBottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />

      {studentModalState.open && (
        <StudentFormModal
          mode={studentModalState.mode}
          initialStudent={studentModalState.student}
          onClose={() =>
            setStudentModalState({ open: false, mode: 'add', student: null })
          }
          onSubmit={handleStudentFormSubmit}
        />
      )}

      {showPreferencesModal && (
        <PreferencesModal
          preferences={preferences}
          defaultPreferences={DEFAULT_PREFERENCES}
          onSave={(next) => {
            setPreferences(next);
            showToast('Saved Miss Audrey Tutor Deck preferences');
          }}
          onClose={() => setShowPreferencesModal(false)}
        />
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-20 md:bottom-5 left-4 right-4 sm:left-auto sm:right-5 z-50 px-4 py-2.5 bg-slate-900 text-white text-xs font-medium rounded-lg shadow-lg text-center sm:text-left"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
