import type { LessonProgram, StudentRecord } from '../types';

export function escapeCsvCell(value: string): string {
  const clean = value.replace(/\r?\n/g, ' ').trim();
  if (clean.includes(',') || clean.includes('"') || clean.includes('\n')) {
    return `"${clean.replace(/"/g, '""')}"`;
  }
  return clean;
}

export function downloadCsvFile(filename: string, rows: string[][]): void {
  const csvContent = '\uFEFF' + rows.map((row) => row.map(escapeCsvCell).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportStudentsSheetCsv(students: StudentRecord[]): void {
  const headers = [
    'Student Name',
    'Grade / Level',
    'Learning Profile',
    'Status',
    'Focus Areas',
    'Excel / Google Sheets Summary',
    'Parent Chat Update',
    'Last Updated',
  ];
  const rows = students.map((s) => [
    s.name,
    s.gradeLevel,
    s.profileTag,
    s.status,
    s.focusAreas.join('; '),
    s.excelSummary,
    s.parentMessage,
    s.lastUpdated,
  ]);
  downloadCsvFile('miss-audrey-tutor-deck-students.csv', [headers, ...rows]);
}

export function buildStudentsTsv(students: StudentRecord[]): string {
  const cleanCell = (v: string) => v.replace(/[\t\r\n]+/g, ' ').trim();
  const headers = [
    'Student Name',
    'Grade / Level',
    'Status',
    'Focus Areas',
    'Excel / Google Sheets Summary',
    'Last Updated',
  ];
  const rows = students.map((s) => [
    cleanCell(s.name),
    cleanCell(s.gradeLevel),
    cleanCell(s.status),
    cleanCell(s.focusAreas.join('; ')),
    cleanCell(s.excelSummary),
    cleanCell(s.lastUpdated),
  ]);
  return [headers, ...rows].map((row) => row.join('\t')).join('\n');
}

export function exportLessonProgramCsv(program: LessonProgram): void {
  const headers = [
    'Program',
    'Session',
    'Main Focus',
    'Activity Block',
    'Minutes',
    'Instructions',
    'Learning Objective',
  ];
  const rows: string[][] = [];
  for (const session of program.sessions) {
    for (const block of session.blocks) {
      rows.push([
        program.title,
        `Session ${session.sessionNumber}: ${session.title}`,
        session.mainFocus,
        block.title,
        String(block.minutes),
        block.instructions.join(' | '),
        session.learningObjective,
      ]);
    }
  }
  rows.push([]);
  rows.push(['Assessment Checklist Item', 'Assessed?', '', '', '', '', '']);
  program.assessmentChecklist.forEach((item, idx) => {
    rows.push([item, program.checkedItems.includes(idx) ? 'Yes' : 'Not yet', '', '', '', '', '']);
  });
  const slug = program.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40);
  downloadCsvFile(`${slug}-google-sheets.csv`, [headers, ...rows]);
}

async function triggerProtectedXlsxDownload(
  url: string,
  payload: unknown,
  filename: string,
  authToken: string
): Promise<void> {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    const err = new Error(errData.error || 'Failed to download Excel file.') as Error & {
      status?: number;
    };
    err.status = response.status;
    throw err;
  }
  const blob = await response.blob();
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(blobUrl);
}

export async function downloadStudentsXlsx(
  students: StudentRecord[],
  teacherName: string,
  authToken: string
): Promise<void> {
  await triggerProtectedXlsxDownload(
    '/api/export/students-xlsx',
    { students, teacherName },
    'miss-audrey-tutor-deck-progress.xlsx',
    authToken
  );
}

export async function downloadLessonXlsx(
  program: LessonProgram,
  teacherName: string,
  authToken: string
): Promise<void> {
  const slug = program.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40);
  await triggerProtectedXlsxDownload(
    '/api/export/lesson-xlsx',
    { program, teacherName },
    `${slug}-workbook.xlsx`,
    authToken
  );
}
