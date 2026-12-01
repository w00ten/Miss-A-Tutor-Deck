import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import ExcelJS from 'exceljs';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '2mb' }));

// Server-side session signing secret (reads env or uses ephemeral 32-byte key in memory)
const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function hasEnvCredentials(): boolean {
  return Boolean(
    process.env.APP_LOGIN_USER?.trim() && process.env.APP_LOGIN_PASSWORD
  );
}

function constantTimeMatch(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function signSessionToken(username: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: username,
      exp: Date.now() + TOKEN_TTL_MS,
      nonce: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): { sub: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const bufA = Buffer.from(sig);
  const bufB = Buffer.from(expectedSig);
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed.sub !== 'string' || typeof parsed.exp !== 'number') {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    return { sub: parsed.sub };
  } catch {
    return null;
  }
}

function requireAuth(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const session = verifySessionToken(token);
  if (!session) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  (req as express.Request & { user?: string }).user = session.sub;
  next();
}

// Auth Routes
app.get('/api/auth/status', (_req, res) => {
  res.json({
    configured: hasEnvCredentials(),
  });
});

// Cloud State Persistence (Upstash Redis REST API — optional, zero extra dependencies)
function getUpstashConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim().replace(/\/+$/, '');
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;
  return { url, token };
}

function getUserStateKey(username: string): string {
  return `tutor_deck:state:${username.trim().toLowerCase()}`;
}

async function upstashCommand(
  config: { url: string; token: string },
  command: unknown[]
): Promise<unknown> {
  const response = await fetch(config.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Upstash error (${response.status}): ${text}`);
  }
  const json = (await response.json()) as { result?: unknown; error?: string };
  if (json.error) {
    throw new Error(json.error);
  }
  return json.result ?? null;
}

app.get('/api/state', requireAuth, async (req, res) => {
  const config = getUpstashConfig();
  if (!config) {
    res.json({ configured: false, data: null });
    return;
  }
  const username = (req as express.Request & { user?: string }).user || 'default';
  try {
    const raw = await upstashCommand(config, ['GET', getUserStateKey(username)]);
    if (typeof raw !== 'string' || !raw) {
      res.json({ configured: true, data: null });
      return;
    }
    res.json({ configured: true, data: JSON.parse(raw) });
  } catch (err) {
    console.error('[GET /api/state]', err);
    res.status(500).json({ error: 'Failed to load saved workspace from cloud.' });
  }
});

app.put('/api/state', requireAuth, async (req, res) => {
  const config = getUpstashConfig();
  if (!config) {
    res.json({ configured: false, saved: false });
    return;
  }
  const { students, lessons, preferences } = req.body ?? {};
  if (!Array.isArray(students) || !Array.isArray(lessons) || !preferences || typeof preferences !== 'object') {
    res.status(400).json({ error: 'Invalid workspace payload.' });
    return;
  }
  const username = (req as express.Request & { user?: string }).user || 'default';
  try {
    const payload = JSON.stringify({
      students,
      lessons,
      preferences,
      updatedAt: new Date().toISOString(),
    });
    await upstashCommand(config, ['SET', getUserStateKey(username), payload]);
    res.json({ configured: true, saved: true });
  } catch (err) {
    console.error('[PUT /api/state]', err);
    res.status(500).json({ error: 'Failed to save workspace to cloud.' });
  }
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body ?? {};
  if (typeof username !== 'string' || typeof password !== 'string') {
    res.status(400).json({ error: 'Username and password are required.' });
    return;
  }

  if (!hasEnvCredentials()) {
    res.status(503).json({
      error:
        'Login user is not configured yet. Add APP_LOGIN_USER and APP_LOGIN_PASSWORD in Settings > Secrets.',
    });
    return;
  }

  const cleanUser = username.trim();
  const envUser = process.env.APP_LOGIN_USER!.trim();
  const envPass = process.env.APP_LOGIN_PASSWORD!;
  const userOk = constantTimeMatch(cleanUser, envUser);
  const passOk = constantTimeMatch(password, envPass);
  if (!userOk || !passOk) {
    res.status(401).json({ error: 'Invalid username or password.' });
    return;
  }

  const token = signSessionToken(envUser);
  res.json({ token, username: envUser });
});

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const GEMINI_MODELS = [
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-4-neon',
  'gemini-4-argon',
] as const;

function isRetryableGeminiError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('503') ||
    msg.includes('429') ||
    msg.includes('404') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('NOT_FOUND') ||
    msg.toLowerCase().includes('high demand') ||
    msg.toLowerCase().includes('overloaded')
  );
}

async function generateContentWithFallback(
  ai: GoogleGenAI,
  contents: string,
  config: Record<string, unknown>
): Promise<{ text?: string }> {
  const upstash = getUpstashConfig();
  const promptHash = crypto
    .createHash('sha256')
    .update(
      JSON.stringify({
        contents,
        systemInstruction: config.systemInstruction ?? '',
        responseSchema: config.responseSchema ?? null,
      })
    )
    .digest('hex');
  const cacheKey = `tutor_deck:prompt_cache:${promptHash}`;

  if (upstash) {
    try {
      const cached = await upstashCommand(upstash, ['GET', cacheKey]);
      if (typeof cached === 'string' && cached.length > 0) {
        return { text: cached };
      }
    } catch (cacheErr) {
      console.warn('[prompt-cache] GET failed, continuing to Gemini:', cacheErr);
    }
  }

  let lastErr: unknown;
  for (let i = 0; i < GEMINI_MODELS.length; i++) {
    const model = GEMINI_MODELS[i];
    const modelConfig = { ...config };
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: modelConfig,
      });
      if (upstash && response.text) {
        try {
          await upstashCommand(upstash, ['SET', cacheKey, response.text, 'EX', 604800]);
        } catch (cacheErr) {
          console.warn('[prompt-cache] SET failed:', cacheErr);
        }
      }
      return response;
    } catch (err) {
      lastErr = err;
      if (!isRetryableGeminiError(err)) {
        throw err;
      }
      console.warn(`[gemini] ${model} failed (503/429/404), falling back...`);
    }
  }
  throw lastErr;
}

function handleApiError(res: express.Response, err: unknown, context: string) {
  console.error(`[${context}]`, err);
  const message =
    err instanceof Error ? err.message : 'Unexpected server error while contacting Gemini.';
  const status = message.includes('GEMINI_API_KEY') ? 500 : 502;
  res.status(status).json({ error: message });
}

app.post('/api/generate-report', requireAuth, async (req, res) => {
  try {
    const {
      studentName,
      level,
      roughNotes,
      focusAreas,
      tone,
      excelMaxChars,
      teacherSignOff,
      includeNextSteps,
      customInstructions,
    } = req.body ?? {};
    if (!studentName || !roughNotes) {
      res.status(400).json({ error: 'Student name and rough teacher notes are required.' });
      return;
    }

    const ai = getAiClient();
    const areasList = Array.isArray(focusAreas) && focusAreas.length > 0
      ? focusAreas.join(', ')
      : 'General English & Literacy';
    const maxChars = Math.min(Math.max(Number(excelMaxChars) || 220, 100), 350);
    const signOffLine = teacherSignOff
      ? `Sign off the parentMessage warmly as "${String(teacherSignOff).trim()}".`
      : 'Do not include a signature at the end of parentMessage.';
    const nextStepsInstruction =
      includeNextSteps === false
        ? '4. suggestedNextSteps: Return an empty array [].'
        : '4. suggestedNextSteps: 3 concrete, practical next-lesson practice steps for the teacher.';
    const extraGuidance = customInstructions
      ? `\nAdditional Teacher Preferences: ${String(customInstructions).trim()}`
      : '';

    const prompt = `Transform these rough teacher observation notes into three tailored communication outputs for an English tutor/teacher.

Student Name: ${String(studentName).trim()}
Grade / Level: ${String(level || 'Primary / Elementary').trim()}
Focus Areas: ${areasList}
Desired Tone: ${String(tone || 'Warm, encouraging, and clear').trim()}${extraGuidance}

Rough Teacher Notes:
"""
${String(roughNotes).trim()}
"""

Requirements:
1. parentMessage: A warm, natural, chat-ready message to send directly to a parent (e.g., WhatsApp/SMS/email). Reassuring, clear, no jargon, honoring any emotional or behavioral context mentioned. ${signOffLine}
2. fullReport: A structured formal learning progress report (2-3 short paragraphs) highlighting strengths first, specific skills in progress (e.g., phonics, letter confusion, sentence structure, tenses), and an encouraging closing line.
3. excelSummary: A concise 1-2 sentence summary (strictly under ${maxChars} characters) engineered to fit neatly inside a single Google Sheets or Excel spreadsheet column cell.
${nextStepsInstruction}`;

    const response = await generateContentWithFallback(ai, prompt, {
        systemInstruction:
          'You are an experienced English literacy specialist and special-needs tutor assistant. Produce warm, accurate, parent-friendly and classroom-practical writing without robotic filler.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            parentMessage: { type: Type.STRING },
            fullReport: { type: Type.STRING },
            excelSummary: { type: Type.STRING },
            suggestedNextSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['parentMessage', 'fullReport', 'excelSummary', 'suggestedNextSteps'],
        },
    });

    const raw = (response.text ?? '{}').trim();
    const parsed = JSON.parse(raw);
    res.json(parsed);
  } catch (err) {
    handleApiError(res, err, 'generate-report');
  }
});

app.post('/api/generate-lesson', requireAuth, async (req, res) => {
  try {
    const {
      studentName,
      gradeLevel,
      learningProfile,
      focusAreas,
      sessionCount,
      durationMinutes,
    } = req.body ?? {};

    if (!gradeLevel || !learningProfile) {
      res.status(400).json({ error: 'Grade level and learning profile are required.' });
      return;
    }

    const ai = getAiClient();
    const count = Math.min(Math.max(Number(sessionCount) || 4, 1), 6);
    const duration = Math.min(Math.max(Number(durationMinutes) || 90, 30), 120);

    const prompt = `Create a structured, dyslexia-friendly English tutoring curriculum with ${count} sessions (${duration} minutes each).

Student: ${String(studentName || 'Student').trim()}
Grade Level: ${String(gradeLevel).trim()}
Learning Profile & Needs: ${String(learningProfile).trim()}
Priority Focus Areas: ${Array.isArray(focusAreas) ? focusAreas.join(', ') : String(focusAreas || 'Sentence structure, grammar, reading comprehension, writing')}

For each session include:
- sessionNumber (1 to ${count})
- title (clear title)
- mainFocus (short focus phrase)
- learningObjective (1 clear sentence)
- theme (engaging theme)
- blocks: 4 timed lesson blocks summing to ${duration} minutes (each with title, minutes, instructions array, and teacherObservationNotes array)
- worksheetTitle, worksheetPrompt, worksheetWordBank (5-8 helpful words), worksheetExercises (4 concrete exercises with prompt and space/scaffold), and answerKey (4 matching concise answers).

Also include:
- teachingApproach: 1 concise summary sentence
- revisedPriorities: 5 ordered skill progression steps
- accommodations: 6 pairs of { area, approach } tailored to this learner
- assessmentChecklist: 8 observable skill statements to track after Session 1.`;

    const response = await generateContentWithFallback(ai, prompt, {
        systemInstruction:
          'You are a structured-literacy and dyslexia specialist designing confidence-building, step-by-step English lesson plans and printable student worksheets. Keep instructions short, numbered, and clear.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            teachingApproach: { type: Type.STRING },
            revisedPriorities: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            accommodations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  area: { type: Type.STRING },
                  approach: { type: Type.STRING },
                },
                required: ['area', 'approach'],
              },
            },
            assessmentChecklist: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            sessions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  sessionNumber: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  mainFocus: { type: Type.STRING },
                  learningObjective: { type: Type.STRING },
                  theme: { type: Type.STRING },
                  blocks: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        minutes: { type: Type.INTEGER },
                        instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
                        teacherNotes: { type: Type.ARRAY, items: { type: Type.STRING } },
                      },
                      required: ['title', 'minutes', 'instructions', 'teacherNotes'],
                    },
                  },
                  worksheetTitle: { type: Type.STRING },
                  worksheetPrompt: { type: Type.STRING },
                  worksheetWordBank: { type: Type.ARRAY, items: { type: Type.STRING } },
                  worksheetExercises: { type: Type.ARRAY, items: { type: Type.STRING } },
                  answerKey: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: [
                  'sessionNumber',
                  'title',
                  'mainFocus',
                  'learningObjective',
                  'theme',
                  'blocks',
                  'worksheetTitle',
                  'worksheetPrompt',
                  'worksheetWordBank',
                  'worksheetExercises',
                  'answerKey',
                ],
              },
            },
          },
          required: [
            'title',
            'teachingApproach',
            'revisedPriorities',
            'accommodations',
            'assessmentChecklist',
            'sessions',
          ],
        },
    });

    const raw = (response.text ?? '{}').trim();
    const parsed = JSON.parse(raw);
    res.json(parsed);
  } catch (err) {
    handleApiError(res, err, 'generate-lesson');
  }
});

app.post('/api/generate-grammar-drill', requireAuth, async (req, res) => {
  try {
    const { topic, level, studentContext } = req.body ?? {};
    if (!topic) {
      res.status(400).json({ error: 'Grammar topic is required.' });
      return;
    }

    const ai = getAiClient();
    const prompt = `Create a short, dyslexia-friendly grammar micro-drill for an English tutor.

Grammar Topic: ${String(topic).trim()}
Target Level: ${String(level || 'Elementary & Middle School').trim()}
Student Context: ${String(studentContext || 'Needs clear, step-by-step scaffolding').trim()}

Return:
- teachingTip: 1 crisp sentence explaining how to introduce this rule verbally first
- items: 5 short practice questions (fill-in-the-blank, sentence building, or quick correction) with 3 multiple-choice options each, the correct answer index (0-2), and a brief 1-sentence explanation.`;

    const response = await generateContentWithFallback(ai, prompt, {
        systemInstruction:
          'You create crystal-clear, low-clutter elementary and middle school English grammar practice questions suitable for dyslexic and neurodivergent learners.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            teachingTip: { type: Type.STRING },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                },
                required: ['question', 'options', 'correctIndex', 'explanation'],
              },
            },
          },
          required: ['teachingTip', 'items'],
        },
    });

    const raw = (response.text ?? '{}').trim();
    const parsed = JSON.parse(raw);
    res.json(parsed);
  } catch (err) {
    handleApiError(res, err, 'generate-grammar-drill');
  }
});

// Helper to embed logo into ExcelJS worksheet header
function addLogoAndBanner(
  workbook: ExcelJS.Workbook,
  sheet: ExcelJS.Worksheet,
  title: string,
  subtitle: string,
  endColLetter: string
) {
  const logoCandidates = [
    path.resolve(__dirname, 'public', 'logo.jpg'),
    path.resolve(__dirname, 'public', 'favicon.ico'),
  ];
  const logoPath = logoCandidates.find((p) => fs.existsSync(p));

  // Header area rows 1-4
  for (let r = 1; r <= 4; r++) {
    sheet.getRow(r).height = 22;
  }

  sheet.mergeCells(`B1:${endColLetter}2`);
  sheet.mergeCells(`B3:${endColLetter}4`);

  const titleCell = sheet.getCell('B1');
  titleCell.value = title;
  titleCell.font = {
    name: 'Calibri',
    size: 16,
    bold: true,
    color: { argb: 'FF0F4C81' },
  };
  titleCell.alignment = { vertical: 'bottom', horizontal: 'left', indent: 1 };

  const subCell = sheet.getCell('B3');
  subCell.value = subtitle;
  subCell.font = {
    name: 'Calibri',
    size: 10,
    color: { argb: 'FF475569' },
  };
  subCell.alignment = { vertical: 'top', horizontal: 'left', indent: 1 };

  // Subtle bottom rule under header block
  sheet.getRow(5).height = 8;
  for (let c = 1; c <= sheet.columnCount; c++) {
    const cell = sheet.getRow(4).getCell(c);
    cell.border = {
      bottom: { style: 'medium', color: { argb: 'FF0F4C81' } },
    };
  }

  if (logoPath) {
    const imageId = workbook.addImage({
      filename: logoPath,
      extension: 'jpeg',
    });
    sheet.addImage(imageId, {
      tl: { col: 0.15, row: 0.15 },
      ext: { width: 82, height: 82 },
    });
  }
}

app.post('/api/export/students-xlsx', requireAuth, async (req, res) => {
  try {
    const { students, teacherName } = req.body ?? {};
    if (!Array.isArray(students)) {
      res.status(400).json({ error: 'Students array is required.' });
      return;
    }

    const workbook = new ExcelJS.Workbook();
    workbook.creator = String(teacherName || 'Miss Audrey').trim();
    workbook.created = new Date();

    const sheet = workbook.addWorksheet('Student Progress Report', {
      views: [{ state: 'frozen', ySplit: 6 }],
      pageSetup: {
        orientation: 'landscape',
        fitToPage: true,
        fitToWidth: 1,
        fitToHeight: 0,
      },
    });

    sheet.columns = [
      { key: 'name', width: 18 },
      { key: 'gradeLevel', width: 24 },
      { key: 'status', width: 15 },
      { key: 'focusAreas', width: 28 },
      { key: 'excelSummary', width: 48 },
      { key: 'parentMessage', width: 52 },
      { key: 'lastUpdated', width: 14 },
    ];

    const todayStr = new Date().toISOString().slice(0, 10);
    addLogoAndBanner(
      workbook,
      sheet,
      'Miss Audrey Tutor Deck — Student Progress Report',
      `Prepared by ${String(teacherName || 'Miss Audrey').trim()}  |  Exported ${todayStr}  |  Total Students: ${students.length}`,
      'G'
    );

    const headers = [
      'Student Name',
      'Grade / Level',
      'Status',
      'Focus Areas',
      'Excel / Google Sheets Summary',
      'Parent Chat Update',
      'Last Updated',
    ];
    const headerRow = sheet.getRow(6);
    headerRow.height = 26;
    headers.forEach((h, idx) => {
      const cell = headerRow.getCell(idx + 1);
      cell.value = h;
      cell.font = {
        name: 'Calibri',
        size: 11,
        bold: true,
        color: { argb: 'FFFFFFFF' },
      };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF0F4C81' },
      };
      cell.alignment = {
        vertical: 'middle',
        horizontal: idx === 6 || idx === 2 ? 'center' : 'left',
        wrapText: true,
      };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FF0F4C81' } },
        bottom: { style: 'thin', color: { argb: 'FF0F4C81' } },
        left: { style: 'thin', color: { argb: 'FF1E649E' } },
        right: { style: 'thin', color: { argb: 'FF1E649E' } },
      };
    });

    students.forEach((student, idx) => {
      const rowNumber = 7 + idx;
      const row = sheet.getRow(rowNumber);
      const focusStr = Array.isArray(student.focusAreas)
        ? student.focusAreas.join(', ')
        : '';
      const excelStr = String(student.excelSummary ?? '');
      const parentStr = String(student.parentMessage ?? '');
      const statusStr = String(student.status ?? 'Progressing');

      row.values = [
        String(student.name ?? ''),
        String(student.gradeLevel ?? ''),
        statusStr,
        focusStr,
        excelStr,
        parentStr,
        String(student.lastUpdated ?? todayStr),
      ];

      const maxLines = Math.max(
        2,
        Math.ceil(excelStr.length / 44),
        Math.ceil(parentStr.length / 48),
        Math.ceil(focusStr.length / 26)
      );
      row.height = Math.min(Math.max(maxLines * 16 + 10, 32), 180);

      const bgArgb = idx % 2 === 0 ? 'FFFFFFFF' : 'FFF8FAFC';

      for (let col = 1; col <= 7; col++) {
        const cell = row.getCell(col);
        cell.font = {
          name: 'Calibri',
          size: 10,
          bold: col === 1 || col === 3,
          color: { argb: 'FF1E293B' },
        };
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: bgArgb },
        };
        cell.alignment = {
          vertical: 'top',
          horizontal: col === 3 || col === 7 ? 'center' : 'left',
          wrapText: true,
        };
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        };
      }

      // Status cell badge shading
      const statusCell = row.getCell(3);
      if (statusStr === 'Excelling') {
        statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFECFDF5' } };
        statusCell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF047857' } };
      } else if (statusStr === 'Needs Support') {
        statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFBEB' } };
        statusCell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFB45309' } };
      } else {
        statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEFF6FF' } };
        statusCell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF0F4C81' } };
      }
    });

    const buffer = await workbook.xlsx.writeBuffer();
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="miss-audrey-tutor-deck-progress.xlsx"'
    );
    res.send(Buffer.from(buffer));
  } catch (err) {
    console.error('[export/students-xlsx]', err);
    res.status(500).json({ error: 'Failed to generate formatted Excel workbook.' });
  }
});

app.post('/api/export/lesson-xlsx', requireAuth, async (req, res) => {
  try {
    const { program, teacherName } = req.body ?? {};
    if (!program || !Array.isArray(program.sessions)) {
      res.status(400).json({ error: 'Valid lesson program is required.' });
      return;
    }

    const workbook = new ExcelJS.Workbook();
    workbook.creator = String(teacherName || 'Miss Audrey').trim();
    workbook.created = new Date();

    // Sheet 1: Lesson Plan Schedule
    const planSheet = workbook.addWorksheet('Lesson Plan', {
      views: [{ state: 'frozen', ySplit: 6 }],
      pageSetup: {
        orientation: 'landscape',
        fitToPage: true,
        fitToWidth: 1,
        fitToHeight: 0,
      },
    });

    planSheet.columns = [
      { key: 'session', width: 22 },
      { key: 'focus', width: 26 },
      { key: 'block', width: 28 },
      { key: 'minutes', width: 12 },
      { key: 'instructions', width: 54 },
      { key: 'objective', width: 38 },
    ];

    addLogoAndBanner(
      workbook,
      planSheet,
      String(program.title || 'Lesson Plan Workbook'),
      `Student: ${String(program.studentName || '')}  |  ${String(program.gradeLevel || '')}  |  Prepared by ${String(teacherName || 'Miss Audrey').trim()}`,
      'F'
    );

    const planHeaders = [
      'Session',
      'Main Focus',
      'Activity Block',
      'Minutes',
      'Step-by-Step Instructions',
      'Learning Objective',
    ];
    const headerRow = planSheet.getRow(6);
    headerRow.height = 26;
    planHeaders.forEach((h, idx) => {
      const cell = headerRow.getCell(idx + 1);
      cell.value = h;
      cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F4C81' } };
      cell.alignment = {
        vertical: 'middle',
        horizontal: idx === 3 ? 'center' : 'left',
      };
    });

    let rIdx = 7;
    for (const session of program.sessions) {
      const blocks = Array.isArray(session.blocks) ? session.blocks : [];
      for (const block of blocks) {
        const row = planSheet.getRow(rIdx);
        const instrStr = Array.isArray(block.instructions)
          ? block.instructions.map((step: string, i: number) => `${i + 1}. ${step}`).join('\n')
          : '';
        row.values = [
          `Session ${session.sessionNumber}: ${session.title}`,
          String(session.mainFocus ?? ''),
          String(block.title ?? ''),
          Number(block.minutes) || 0,
          instrStr,
          String(session.learningObjective ?? ''),
        ];
        const lines = Math.max(2, instrStr.split('\n').length + 1);
        row.height = Math.min(Math.max(lines * 16 + 8, 32), 160);
        const bgArgb = (rIdx - 7) % 2 === 0 ? 'FFFFFFFF' : 'FFF8FAFC';

        for (let col = 1; col <= 6; col++) {
          const cell = row.getCell(col);
          cell.font = { name: 'Calibri', size: 10, bold: col === 1, color: { argb: 'FF1E293B' } };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgArgb } };
          cell.alignment = {
            vertical: 'top',
            horizontal: col === 4 ? 'center' : 'left',
            wrapText: true,
          };
          cell.border = {
            top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
            bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
            left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
            right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          };
        }
        rIdx++;
      }
    }

    // Sheet 2: Assessment Checklist & Accommodations
    const checkSheet = workbook.addWorksheet('Assessment & Accommodations', {
      views: [{ state: 'frozen', ySplit: 6 }],
    });
    checkSheet.columns = [
      { key: 'colA', width: 24 },
      { key: 'colB', width: 58 },
      { key: 'colC', width: 18 },
    ];

    addLogoAndBanner(
      workbook,
      checkSheet,
      'Student Assessment Checklist & Accommodations',
      `${String(program.studentName || '')}  |  ${String(program.gradeLevel || '')}`,
      'C'
    );

    const chkHdr = checkSheet.getRow(6);
    chkHdr.height = 24;
    ['Category', 'Skill / Accommodation', 'Status'].forEach((h, idx) => {
      const cell = chkHdr.getCell(idx + 1);
      cell.value = h;
      cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F4C81' } };
      cell.alignment = { vertical: 'middle', horizontal: idx === 2 ? 'center' : 'left' };
    });

    let cRow = 7;
    const checklist = Array.isArray(program.assessmentChecklist)
      ? program.assessmentChecklist
      : [];
    const checkedItems = Array.isArray(program.checkedItems)
      ? program.checkedItems
      : [];

    checklist.forEach((item: string, idx: number) => {
      const row = checkSheet.getRow(cRow++);
      const done = checkedItems.includes(idx);
      row.values = ['Assessment Skill', item, done ? 'Assessed' : 'Pending'];
      row.height = 24;
      for (let c = 1; c <= 3; c++) {
        const cell = row.getCell(c);
        cell.font = { name: 'Calibri', size: 10, color: { argb: 'FF1E293B' } };
        cell.alignment = { vertical: 'middle', horizontal: c === 3 ? 'center' : 'left', wrapText: true };
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        };
      }
    });

    const accList = Array.isArray(program.accommodations)
      ? program.accommodations
      : [];
    accList.forEach((acc: { area: string; approach: string }) => {
      const row = checkSheet.getRow(cRow++);
      row.values = [`Accommodation: ${acc.area}`, acc.approach, 'Active'];
      row.height = 24;
      for (let c = 1; c <= 3; c++) {
        const cell = row.getCell(c);
        cell.font = { name: 'Calibri', size: 10, color: { argb: 'FF1E293B' } };
        cell.alignment = { vertical: 'middle', horizontal: c === 3 ? 'center' : 'left', wrapText: true };
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        };
      }
    });

    const buffer = await workbook.xlsx.writeBuffer();
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="miss-audrey-lesson-workbook.xlsx"'
    );
    res.send(Buffer.from(buffer));
  } catch (err) {
    console.error('[export/lesson-xlsx]', err);
    res.status(500).json({ error: 'Failed to generate formatted Excel lesson workbook.' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Miss Audrey Tutor Deck server running on http://0.0.0.0:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
}

export default app;
