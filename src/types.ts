export type AppTab = 'students' | 'reports' | 'lessons' | 'grammar';

export type StudentStatus = 'Excelling' | 'Progressing' | 'Needs Support';

export interface StudentRecord {
  id: string;
  name: string;
  gradeLevel: string;
  profileTag: string;
  status: StudentStatus;
  focusAreas: string[];
  roughNotes: string;
  parentMessage: string;
  fullReport: string;
  excelSummary: string;
  lastUpdated: string;
}

export interface LessonBlock {
  title: string;
  minutes: number;
  instructions: string[];
  teacherNotes: string[];
}

export interface LessonSession {
  sessionNumber: number;
  title: string;
  mainFocus: string;
  learningObjective: string;
  theme: string;
  blocks: LessonBlock[];
  worksheetTitle: string;
  worksheetPrompt: string;
  worksheetWordBank: string[];
  worksheetExercises: string[];
  answerKey: string[];
}

export interface AccommodationRow {
  area: string;
  approach: string;
}

export interface LessonProgram {
  id: string;
  studentId?: string;
  studentName: string;
  gradeLevel: string;
  sessionDurationMinutes: number;
  title: string;
  teachingApproach: string;
  revisedPriorities: string[];
  accommodations: AccommodationRow[];
  assessmentChecklist: string[];
  checkedItems: number[];
  sessions: LessonSession[];
  createdAt: string;
}

export interface GrammarPracticeItem {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface GrammarChapter {
  id: string;
  number: string;
  title: string;
  band: 'Elementary' | 'Middle School' | 'Elementary & Middle';
  summary: string;
  coreRule: string;
  formula?: string;
  examples: {
    good: string;
    note: string;
  }[];
  watchOut: string;
  practice: GrammarPracticeItem[];
  hasSentenceBuilder?: boolean;
  hasLetterCue?: boolean;
}

export interface StudioPreferences {
  teacherName: string;
  defaultTone: string;
  excelMaxChars: number;
  includeNextSteps: boolean;
  customReportInstructions: string;
  customObservationChips: string[];
  defaultSessionDuration: number;
  worksheetFontSize: 'standard' | 'large';
  showGettingStarted: boolean;
}
