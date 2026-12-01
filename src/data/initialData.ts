import type { GrammarChapter, LessonProgram, StudentRecord } from '../types';

export const INITIAL_STUDENTS: StudentRecord[] = [
  {
    id: 'ethan',
    name: 'Ethan',
    gradeLevel: 'Early Primary',
    profileTag: 'Classroom Confidence & Emotional Check-in',
    status: 'Excelling',
    focusAreas: ['Class Engagement', 'Emotional Regulation', 'Verbal Expression'],
    roughNotes:
      'Ethan has no trouble or tantrums in class and is actually excelling, and he told a story that he is afraid lately cause he is told to sleep on his own, so he is upset with his sister.',
    parentMessage:
      'Ethan has been doing very well in class. He has no issues with tantrums or difficulties following activities; in fact, he is excelling! He did share a little story about feeling scared lately because he has been asked to sleep on his own, which seems to be upsetting him a bit. Other than that, he is happy and doing very well in class.',
    fullReport:
      'Ethan continues to thrive in the classroom. He participates smoothly in all activities without any behavioral difficulties or tantrums, and his academic engagement is strong.\n\nDuring conversation time, he shared that he has been feeling nervous about sleeping independently at home, which left him feeling a little upset. Supporting his confidence around bedtime routines at home will complement the positive progress he shows every day in class.',
    excelSummary:
      'Ethan is excelling in class with zero tantrums and smooth participation; shared mild bedtime nervousness about sleeping alone.',
    lastUpdated: '2026-11-30',
  },
  {
    id: 'clarine',
    name: 'Clarine',
    gradeLevel: 'Lower Primary (Phonics)',
    profileTag: 'Phonics Blending & Letter Discrimination (b, d, j, k)',
    status: 'Progressing',
    focusAreas: ['Phonics Blending', 'Sight Words', 'Letter Discrimination (b/d/j/k)'],
    roughNotes:
      'Clarine starts to blend and read on her own just at times still writes and mixes up letters b, d, j & k. overall she has shown great progress starts to read short sentences and recognizes several sight words on her own. Keep up the great work Clarine',
    parentMessage:
      'Clarine has shown wonderful progress in her phonics and reading! She is now starting to blend sounds, recognize sight words, and read short sentences on her own. We are continuing gentle practice with writing and telling apart b, d, j, and k. Keep up the great work, Clarine!',
    fullReport:
      'Clarine has shown wonderful progress in her phonics and reading skills! She is now beginning to blend sounds and read words independently. She has also started reading short sentences and can recognize several sight words on her own.\n\nShe is still working on distinguishing and writing some letters, particularly b, d, j, and k, which she occasionally mixes up. With continued practice and guidance, she will become more confident and consistent.\n\nOverall, Clarine has made great progress. Keep up the great work, Clarine! We are so proud of you!',
    excelSummary:
      'Clarine has shown great progress! She can now blend sounds, read independently, and recognize sight words and short sentences. Still practicing b, d, j, and k.',
    lastUpdated: '2026-11-30',
  },
  {
    id: 'kenneth',
    name: 'Kenneth',
    gradeLevel: 'Elementary / Upper Primary',
    profileTag: 'Sentence Structure & Verb Tenses',
    status: 'Progressing',
    focusAreas: ['Sentence Structure', 'Verb Tenses', 'Written Expression'],
    roughNotes:
      'doing great just need more practice in writing sentences understanding the structure and also several tenses but overall has shown great progress',
    parentMessage:
      'Hi! Kenneth is doing great in class and has shown strong overall progress. Next, we are focusing on extra practice with building complete sentences, understanding sentence structure, and using different verb tenses accurately. Keep up the great work, Kenneth!',
    fullReport:
      'Kenneth has shown great progress overall! He participates enthusiastically and grasps lesson concepts well.\n\nHe would benefit from more guided practice in writing complete sentences, understanding sentence structure, and applying different tenses consistently. With regular sentence-building exercises, his written confidence will continue to grow. Keep up the great work, Kenneth!',
    excelSummary:
      'Kenneth has shown great progress overall! Doing very well and needs more practice writing sentences, sentence structure, and using different tenses.',
    lastUpdated: '2026-11-30',
  },
  {
    id: 'grade9-student',
    name: 'Grade 9 Student',
    gradeLevel: 'Grade 9 English',
    profileTag: 'Dyslexia & Sensory Support · Spoken Strong / Writing Scaffolded',
    status: 'Needs Support',
    focusAreas: [
      'Sentence Construction (S+V+O)',
      'Grammar & Tenses',
      'Reading Comprehension',
      'Paragraph Scaffolding',
    ],
    roughNotes:
      'Grade 9 student with childhood dyslexia and possible sensory needs. Understands spoken English well, struggles to organize sentences grammatically on paper, needs help with grammar, vocabulary, reading comprehension, and essay writing.',
    parentMessage:
      'Today we completed a gentle, confidence-building first Grade 9 English session. Because he understands spoken English well, our focus is on using clear building blocks (Subject + Verb + Extra Information) so he can turn his strong ideas into structured sentences without feeling overwhelmed.',
    fullReport:
      'He understands spoken English well and brings thoughtful ideas to discussion, though childhood dyslexia and sensory overload make translating ideas into grammatically structured writing challenging.\n\nOur 4-session program prioritizes sentence construction first (Subject + Verb + Object), followed by parts of speech, subject-verb agreement, core tenses, and scaffolded paragraph writing using dyslexia-friendly word banks and short numbered instructions.',
    excelSummary:
      'Understands spoken English well; beginning 4x90m dyslexia-friendly Grade 9 plan focused on S+V+O sentence construction, core tenses, and guided reading.',
    lastUpdated: '2026-11-30',
  },
];

export const INITIAL_LESSONS: LessonProgram[] = [
  {
    id: 'grade9-dyslexia-4x90',
    studentId: 'grade9-student',
    studentName: 'Grade 9 Student',
    gradeLevel: 'Grade 9 English (Dyslexia-Adapted)',
    sessionDurationMinutes: 90,
    title: 'Grade 9 English – 4-Session Dyslexia-Friendly Workbook',
    teachingApproach:
      'Structured English using sentence building blocks, short timed activities, visual word banks, verbal brainstorming before writing, and flexible sensory breaks.',
    revisedPriorities: [
      'Sentence structure (Subject + Verb + Object / Extra Information)',
      'Parts of speech and their practical functions',
      'Subject–verb agreement in everyday writing',
      'Simple present, past, and future tenses',
      'Joining sentences using conjunctions (and, but, because, so)',
      'Guided paragraph construction (Topic + 2 Details + Closing)',
      'Short essay planning and light editing (ideas first, spelling last)',
    ],
    accommodations: [
      { area: 'Essay writing', approach: 'Verbal brainstorming and keyword mapping before writing' },
      { area: 'Grammar', approach: 'Teach one grammar rule at a time with color-coded examples' },
      { area: 'Reading', approach: 'Short 120–150 word passages with generous line spacing' },
      { area: 'Vocabulary', approach: 'Visible word banks and repeated exposure in context' },
      { area: 'Spelling', approach: 'Teach word patterns separately; never penalize ideas for spelling' },
      { area: 'Comprehension', approach: 'Short, numbered questions presented one at a time' },
      { area: 'Instructions', approach: 'Simple, numbered steps with a worked example first' },
      { area: 'Sensory needs', approach: 'Quiet low-clutter workspace and short movement/water breaks' },
    ],
    assessmentChecklist: [
      'Can read simple paragraphs independently',
      'Understands the main idea of a passage',
      'Can answer comprehension questions verbally or in writing',
      'Recognizes basic everyday vocabulary',
      'Understands simple present and past tense',
      'Uses subject-verb agreement correctly',
      'Can construct a complete sentence (S + V + Extra Info)',
      'Can organize ideas into a short paragraph',
      'Uses capitalization and end punctuation',
      'Can identify and correct basic grammar mistakes',
    ],
    checkedItems: [0, 1, 3],
    createdAt: '2026-11-30',
    sessions: [
      {
        sessionNumber: 1,
        title: 'Sentence Building & Gentle Initial Assessment',
        mainFocus: 'Subject + Verb + Extra Information',
        learningObjective:
          'Discover current English strengths without test anxiety and master building complete simple sentences.',
        theme: 'Getting to Know Your English Skills',
        blocks: [
          {
            title: 'Part 1 – Warm-Up & Verbal Interest Chat',
            minutes: 10,
            instructions: [
              'Ask verbally: What do you enjoy doing in your free time?',
              'Ask: What kind of games, videos, or stories do you like?',
              'Ask: Which part of English feels trickiest—reading, grammar, or writing?',
              'Let the student answer verbally only—no writing pressure yet.',
            ],
            teacherNotes: [
              'Observe spoken vocabulary range and natural sentence flow.',
              'Notice whether spoken English is stronger than written output.',
            ],
          },
          {
            title: 'Part 2 – Short Reading Comprehension (120–150 words)',
            minutes: 25,
            instructions: [
              'Offer choice: read silently or read aloud together.',
              'Identify the main idea in one spoken sentence.',
              'Highlight 5 unfamiliar or interesting words together.',
              'Answer 4 short comprehension questions verbally first, then jot brief answers.',
            ],
            teacherNotes: [
              'Track decoding fluency vs. comprehension accuracy.',
              'Keep questions one at a time so the page never feels crowded.',
            ],
          },
          {
            title: 'Part 3 – Sentence Building Blocks (S + V + Extra Info)',
            minutes: 30,
            instructions: [
              'Introduce the 3-part frame: WHO (Subject) + ACTION (Verb) + EXTRA INFO (Object / Place / Time).',
              'Build 4 sentences together using movable word cards or color highlights.',
              'Practice turning 3 broken fragments into complete sentences.',
            ],
            teacherNotes: [
              'Confirm understanding of who does the action and what the action is.',
              'Praise clear ideas before adjusting grammar.',
            ],
          },
          {
            title: 'Part 4 – Guided Personal Writing & Sensory Break',
            minutes: 25,
            instructions: [
              'Take a 3-minute stretch/water break before writing.',
              'Topic: "My Favourite Hobby or Something I Enjoy Doing".',
              'Brainstorm 4 keywords together first, then write 4–5 S+V+O sentences.',
              'Review only 2–3 high-impact fixes together; ignore minor spelling slips today.',
            ],
            teacherNotes: [
              'Tick off the 10-point assessment checklist right after the session.',
            ],
          },
        ],
        worksheetTitle: 'Session 1 Worksheet: Building Complete Sentences',
        worksheetPrompt:
          'Use the 3-step sentence frame: [Subject] + [Verb] + [Extra Information]. Speak your sentence aloud first before writing it down.',
        worksheetWordBank: [
          'plays',
          'enjoys',
          'practices',
          'every weekend',
          'with friends',
          'at home',
          'basketball',
          'music',
        ],
        worksheetExercises: [
          '1. Complete the sentence: My brother ________ (plays / play) ________ in the afternoon.',
          '2. Fix the fragment: "Playing games after school." -> Write a full Subject + Verb + Extra Info sentence.',
          '3. Build 2 original sentences about your favourite hobby using at least two words from the word bank.',
          '4. Circle the Subject and underline the Verb in: "The quiet student reads short stories before bed."',
        ],
        answerKey: [
          '1. My brother plays basketball in the afternoon.',
          '2. Sample: He enjoys playing games after school. (Any complete Subject + Verb + Extra Info sentence.)',
          '3. Sample: I practice music at home every weekend.',
          '4. Subject: The quiet student | Verb: reads',
        ],
      },
      {
        sessionNumber: 2,
        title: 'Grammar Foundations: Parts of Speech & Core Tenses',
        mainFocus: 'Nouns, Verbs, Agreement & Present/Past/Future',
        learningObjective:
          'Identify nouns, verbs, and adjectives in context and choose the matching simple tense and subject-verb agreement.',
        theme: 'How Words Work Together',
        blocks: [
          {
            title: 'Part 1 – 5-Minute Review & Sensory Warm-Up',
            minutes: 10,
            instructions: [
              'Recall the S + V + Extra Info formula from Session 1.',
              'Say 2 spoken sentences about yesterday and 2 about tomorrow.',
            ],
            teacherNotes: ['Listen for natural past-tense usage in speech vs. writing.'],
          },
          {
            title: 'Part 2 – Parts of Speech Sorting',
            minutes: 25,
            instructions: [
              'Sort 12 everyday words into Person/Thing (Noun), Action (Verb), and Describing (Adjective).',
              'Color-code one short paragraph using 3 highlighter colors.',
            ],
            teacherNotes: ['Focus on function ("what job does the word do?") rather than memorizing definitions.'],
          },
          {
            title: 'Part 3 – Subject-Verb Agreement & Tenses',
            minutes: 35,
            instructions: [
              'Practice the golden rule: One person (he/she/it) takes -s in simple present (He walks; They walk).',
              'Compare Time Clues: "every day" (Present), "yesterday" (Past), "tomorrow" (Future).',
              'Complete 6 guided fill-in-the-blank sentences using the tense time-clue chart.',
            ],
            teacherNotes: ['Keep only one rule visible per exercise block.'],
          },
          {
            title: 'Part 4 – Mini-Editing & Confidence Wrap-Up',
            minutes: 20,
            instructions: [
              'Spot and fix 4 single-error sentences (agreement or tense mismatch).',
              'Write 3 sentences describing your morning routine.',
            ],
            teacherNotes: ['Celebrate self-corrections.'],
          },
        ],
        worksheetTitle: 'Session 2 Worksheet: Tense Time Clues & Agreement',
        worksheetPrompt:
          'Look for the time clue word first (yesterday, every day, tomorrow), then pick the verb that matches.',
        worksheetWordBank: [
          'walks / walked',
          'studies / studied',
          'will visit',
          'yesterday',
          'every morning',
          'next week',
        ],
        worksheetExercises: [
          '1. Every morning, Sarah ________ (walk / walks) to the bus stop.',
          '2. Yesterday, we ________ (finish / finished) our reading passage early.',
          '3. Next week, the class ________ (visit / will visit) the science museum.',
          '4. Fix the agreement mistake: "The players runs onto the field."',
        ],
        answerKey: [
          '1. walks (singular subject + present routine)',
          '2. finished (time clue: yesterday)',
          '3. will visit (time clue: next week)',
          '4. The players run onto the field.',
        ],
      },
      {
        sessionNumber: 3,
        title: 'Reading Comprehension & Vocabulary Word Banks',
        mainFocus: 'Main Idea, Context Clues & Conjunctions',
        learningObjective:
          'Extract key details from a short Grade 9 interest passage and join simple sentences using conjunctions.',
        theme: 'Finding Meaning Without Overwhelm',
        blocks: [
          {
            title: 'Part 1 – Word Bank Preview',
            minutes: 15,
            instructions: [
              'Preview 6 key words from today’s reading before seeing the full text.',
              'Match each word to a plain-English synonym or quick sketch.',
            ],
            teacherNotes: ['Pre-teaching vocabulary removes decoding friction during reading.'],
          },
          {
            title: 'Part 2 – Chunked Reading & Main Idea',
            minutes: 30,
            instructions: [
              'Read the 3-paragraph passage one chunk at a time (ruler or reading strip optional).',
              'Summarize each short paragraph in 5–7 spoken words.',
              'Answer 4 step-by-step comprehension questions.',
            ],
            teacherNotes: ['Let the student use verbal answers first if writing slows recall.'],
          },
          {
            title: 'Part 3 – Joining Ideas with Conjunctions',
            minutes: 30,
            instructions: [
              'Introduce 4 connector bridges: and (adds), but (contrast), because (reason), so (result).',
              'Combine 4 pairs of short sentences into smooth Grade 9 sentences.',
            ],
            teacherNotes: ['Point out how conjunctions transform short sentences into mature writing.'],
          },
          {
            title: 'Part 4 – Vocabulary in Action',
            minutes: 15,
            instructions: [
              'Write 3 new sentences using at least 1 word bank term and 1 conjunction.',
            ],
            teacherNotes: ['Log newly mastered vocabulary in student tracker.'],
          },
        ],
        worksheetTitle: 'Session 3 Worksheet: Connector Bridges & Passage Clues',
        worksheetPrompt:
          'Choose the bridge word (and, but, because, so) that fits the relationship between the two ideas.',
        worksheetWordBank: ['and', 'but', 'because', 'so', 'resilient', 'design', 'explore'],
        worksheetExercises: [
          '1. Join with a conjunction: "I wanted to finish the game." + "I had to study for English."',
          '2. Join with a reason word: "He stayed focused." + "The room was quiet."',
          '3. Reading strategy: What is the difference between a topic and a main idea?',
          '4. Use "explore" and "because" in one complete sentence.',
        ],
        answerKey: [
          '1. I wanted to finish the game, but I had to study for English.',
          '2. He stayed focused because the room was quiet.',
          '3. The topic is what the text is about in 1-2 words; the main idea is the key point the author makes about it.',
          '4. Sample: We want to explore the new park because it has quiet walking trails.',
        ],
      },
      {
        sessionNumber: 4,
        title: 'Guided Paragraph & Short Essay Organization',
        mainFocus: 'Brainstorm -> Plan -> Draft -> Gentle Edit',
        learningObjective:
          'Plan and write a coherent 5-sentence paragraph and outline a 3-paragraph Grade 9 response.',
        theme: 'From Spoken Ideas to Structured Writing',
        blocks: [
          {
            title: 'Part 1 – Verbal Brainstorming & Keyword Map',
            minutes: 15,
            instructions: [
              'Choose one prompt: "Why Teamwork Matters" or "A Skill I Want to Master".',
              'Talk through 3 reasons verbally while the teacher writes keywords on a 3-box planner.',
            ],
            teacherNotes: ['Separate idea generation from handwriting/spelling mechanics.'],
          },
          {
            title: 'Part 2 – The 4-Part Paragraph Frame',
            minutes: 25,
            instructions: [
              'Box 1: Topic Sentence (main point).',
              'Box 2 & 3: Two Supporting Sentences (with "for example" or "because").',
              'Box 4: Closing Sentence (wraps up the thought).',
            ],
            teacherNotes: ['Model one complete 4-part paragraph together first.'],
          },
          {
            title: 'Part 3 – Independent Guided Draft',
            minutes: 35,
            instructions: [
              'Draft the paragraph using the keyword map and word bank.',
              'Take a 3-minute breather halfway through if needed.',
            ],
            teacherNotes: ['Remind student: first draft is for ideas, not perfection.'],
          },
          {
            title: 'Part 4 – 3-Step Friendly Edit & Program Review',
            minutes: 15,
            instructions: [
              'Check 1: Does every sentence have a Subject + Verb?',
              'Check 2: Capitals at the start and periods at the end?',
              'Check 3: Fix 2 priority spelling or tense spots together.',
            ],
            teacherNotes: ['Compare Session 1 and Session 4 writing to show visible growth!'],
          },
        ],
        worksheetTitle: 'Session 4 Worksheet: 4-Box Paragraph Blueprint',
        worksheetPrompt:
          'Fill in keywords first, speak each box out loud, then write one smooth sentence per box.',
        worksheetWordBank: [
          'First of all',
          'For example',
          'Because',
          'In addition',
          'Finally',
          'important',
        ],
        worksheetExercises: [
          '1. Topic Sentence: Write one clear sentence stating your main opinion or topic.',
          '2. Detail 1: Add your first reason using "First of all," or "Because".',
          '3. Detail 2: Add an example using "For example,".',
          '4. Closing Sentence: Restate your main idea in a fresh way.',
        ],
        answerKey: [
          '1. Sample: Learning teamwork is one of the most useful skills for school and life.',
          '2. Sample: First of all, working together helps people solve big problems faster.',
          '3. Sample: For example, in a basketball match, passing the ball creates better scoring chances.',
          '4. Sample: Overall, teamwork builds trust and helps everyone succeed.',
        ],
      },
    ],
  },
];

export const GRAMMAR_CHAPTERS: GrammarChapter[] = [
  {
    id: 'confusable-letters',
    number: '01',
    title: 'Confusable Letters & Phonics (b, d, j, k)',
    band: 'Elementary',
    summary:
      'Visual orientation cues and blending anchors for early readers who mix up mirror letters b/d or similar strokes j/k.',
    coreRule:
      'Use the "bed" hand trick for b and d: left thumb up makes a "b" (bat before the ball), right thumb up makes a "d" (doorknob before the door). For j, the hook curves left like a fishing J-hook; k kicks out to the right.',
    formula: 'b = bat then ball  |  d = donut then stick  |  j = drops down & hooks left  |  k = tall stick & right kick',
    examples: [
      { good: 'bat, bed, big, blue', note: 'Lips start closed for /b/, straight line comes first.' },
      { good: 'dog, dad, desk, dig', note: 'Mouth starts open for /d/, round tummy comes first.' },
      { good: 'jam, jump, jet  |  kite, king, keep', note: 'j drops below the line; k stands tall on the line.' },
    ],
    watchOut:
      'Do not drill all four letters in a rapid speed test. Pair 1 target letter with multisensory sky-writing or sand/finger tracing before reading short sentences.',
    hasLetterCue: true,
    practice: [
      {
        question: 'Which word starts with the letter that has its straight line FIRST and round circle SECOND (bat before ball)?',
        options: ['dog', 'ball', 'desk'],
        correctIndex: 1,
        explanation: '"ball" starts with b (straight line first, circle to the right).',
      },
      {
        question: 'Which letter drops BELOW the writing line with a curve?',
        options: ['j', 'k', 'b'],
        correctIndex: 0,
        explanation: 'Lowercase j is a descender that drops below the baseline.',
      },
    ],
  },
  {
    id: 'sentence-blocks',
    number: '02',
    title: 'Sentence Building Blocks (S + V + Extra Info)',
    band: 'Elementary & Middle',
    summary:
      'The foundational building-block model for students who understand spoken English but struggle to form complete written sentences.',
    coreRule:
      'Every complete sentence needs two essential bricks: WHO or WHAT (Subject) + WHAT HAPPENS (Verb). Add Extra Information (Object, Place, or Time) to make the thought rich and clear.',
    formula: '[Subject: Who/What] + [Verb: Action/State] + [Extra Info: What / Where / When]',
    examples: [
      { good: 'Kenneth writes neat sentences every day.', note: 'Subject: Kenneth · Verb: writes · Extra: neat sentences every day.' },
      { good: 'The Grade 9 student reads short passages calmly.', note: 'Complete thought with clear actor and action.' },
    ],
    watchOut:
      'Fragments like "Running to the bus stop." or "Because he was tired." miss a main Subject+Verb anchor. Always ask: "Who did it, and what did they do?"',
    hasSentenceBuilder: true,
    practice: [
      {
        question: 'Which of these is a COMPLETE sentence (has both a Subject and a main Verb)?',
        options: [
          'Reading a comic book on the sofa.',
          'Ethan reads a comic book on the sofa.',
          'Because the comic book was funny.',
        ],
        correctIndex: 1,
        explanation: '"Ethan reads a comic book on the sofa." has Subject (Ethan) + Verb (reads) + Extra Info.',
      },
      {
        question: 'In "Clarine blends short phonics words.", which word is the VERB?',
        options: ['Clarine', 'blends', 'short'],
        correctIndex: 1,
        explanation: '"blends" is the action word (verb) telling what Clarine does.',
      },
    ],
  },
  {
    id: 'parts-of-speech',
    number: '03',
    title: 'Parts of Speech in Action',
    band: 'Elementary & Middle',
    summary:
      'Practical function-based guide to Nouns, Pronouns, Verbs, Adjectives, Adverbs, and Prepositions.',
    coreRule:
      'Teach words by the job they do in a sentence: Nouns name, Pronouns replace nouns, Verbs drive action/being, Adjectives paint nouns, and Adverbs describe how, when, or where.',
    formula: 'Adjective -> modifies Noun  |  Adverb -> modifies Verb / Adjective',
    examples: [
      { good: 'The bright lantern glowed softly.', note: 'bright (adjective) -> lantern (noun); softly (adverb) -> glowed (verb).' },
      { good: 'She placed the notebook on the desk.', note: 'She (pronoun) · on (preposition showing location).' },
    ],
    watchOut:
      'Students often confuse adjectives and adverbs (e.g., "He writes neat" vs. "He writes neatly"). Ask: "Is it describing a thing or an action?"',
    practice: [
      {
        question: 'Choose the ADVERB in: "She spoke clearly during the warm-up."',
        options: ['spoke', 'clearly', 'warm-up'],
        correctIndex: 1,
        explanation: '"clearly" describes HOW she spoke (modifies the verb).',
      },
      {
        question: 'Which word is an ADJECTIVE in: "The quiet library helped him focus."?',
        options: ['quiet', 'helped', 'focus'],
        correctIndex: 0,
        explanation: '"quiet" describes the noun "library".',
      },
    ],
  },
  {
    id: 'verb-tenses',
    number: '04',
    title: 'Core Verb Tenses & Time Clues',
    band: 'Elementary & Middle',
    summary:
      'Clear timeline mapping for Simple Present, Simple Past, Simple Future, and Present Continuous.',
    coreRule:
      'Match the verb tense to the time of the event. Use Time Clue words ("yesterday", "every day", "right now", "tomorrow") to anchor which tense form belongs in the sentence.',
    formula: 'Past (yesterday: -ed / irregular)  <--  Present (always: base / -s)  -->  Future (tomorrow: will + base)',
    examples: [
      { good: 'Simple Present: She reads every evening.', note: 'Habit or general truth.' },
      { good: 'Simple Past: He practiced three sentences yesterday.', note: 'Finished action in the past.' },
      { good: 'Simple Future: We will review paragraphs next week.', note: 'Planned action ahead.' },
    ],
    watchOut:
      'Avoid mixing past and present inside the same sentence without a reason (e.g., "Yesterday he walks to class and saw his friend").',
    practice: [
      {
        question: 'Pick the right verb for the time clue: "Last Friday, Kenneth ________ a short paragraph."',
        options: ['writes', 'wrote', 'will write'],
        correctIndex: 1,
        explanation: '"Last Friday" signals finished past time, so irregular past "wrote" fits.',
      },
      {
        question: 'Which sentence is in the Simple Future tense?',
        options: [
          'They are reading quietly.',
          'They read every morning.',
          'They will read chapter two tomorrow.',
        ],
        correctIndex: 2,
        explanation: '"will + base verb" (will read) expresses future time.',
      },
    ],
  },
  {
    id: 'subject-verb-agreement',
    number: '05',
    title: 'Subject–Verb Agreement',
    band: 'Middle School',
    summary:
      'Ensuring singular subjects pair with singular verbs and plural subjects pair with plural verbs.',
    coreRule:
      'In Simple Present tense: Singular third-person subjects (he, she, it, one student) add -s/-es to the verb. Plural subjects (they, the students, Tom and Maya) keep the base verb without -s.',
    formula: '1 Subject (He/She/It) -> Verb + s   |   2+ Subjects (They/We/Plural) -> Base Verb',
    examples: [
      { good: 'The tutor explains one rule at a time.', note: 'Singular subject (tutor) -> explains.' },
      { good: 'The students practice together in pairs.', note: 'Plural subject (students) -> practice.' },
    ],
    watchOut:
      'Do not get tricked by words between the subject and verb (e.g., "The box of markers IS on the table" — the subject is "box", not "markers").',
    practice: [
      {
        question: 'Choose the correct verb: "A quiet workspace ________ students concentrate."',
        options: ['help', 'helps', 'helping'],
        correctIndex: 1,
        explanation: '"A quiet workspace" is singular, so the present verb takes -s ("helps").',
      },
      {
        question: 'Choose the correct verb: "Both reading passages ________ short questions."',
        options: ['has', 'have', 'having'],
        correctIndex: 1,
        explanation: '"Both reading passages" is plural, so it pairs with "have".',
      },
    ],
  },
  {
    id: 'conjunctions-paragraphs',
    number: '06',
    title: 'Conjunctions & Paragraph Organization',
    band: 'Middle School',
    summary:
      'Connecting simple sentences smoothly and organizing ideas into Topic, Supporting Details, and Closing.',
    coreRule:
      'Use coordinating conjunctions (and, but, so) and subordinating conjunctions (because, although, when) to link ideas logically. Build paragraphs like a hamburger: Top Topic -> 2-3 Juicy Details -> Bottom Closing.',
    formula: 'Idea 1 + [and / but / so / because] + Idea 2',
    examples: [
      { good: 'He understands spoken English well, so verbal brainstorming helps him write.', note: '"so" shows result.' },
      { good: 'Although spelling feels tricky, his ideas are creative and clear.', note: '"Although" introduces contrast.' },
    ],
    watchOut:
      'Avoid stringing 5 clauses together with "and... and... and...". Split into clean 2-clause sentences.',
    practice: [
      {
        question: 'Which conjunction best shows a REASON? "She likes short passages ________ they are easier to follow."',
        options: ['but', 'because', 'or'],
        correctIndex: 1,
        explanation: '"because" introduces the cause or reason.',
      },
      {
        question: 'What is the job of the FIRST sentence in a standard paragraph?',
        options: [
          'List random vocabulary words',
          'State the main idea (Topic Sentence)',
          'Say goodbye to the reader',
        ],
        correctIndex: 1,
        explanation: 'A topic sentence introduces the main point of the paragraph.',
      },
    ],
  },
  {
    id: 'capitalization-punctuation',
    number: '07',
    title: 'Capitalization & Punctuation Checklist',
    band: 'Elementary & Middle',
    summary:
      'High-frequency editing checkpoints for sentence starts, proper nouns, commas in lists, and apostrophes.',
    coreRule:
      'Capitalize the first word of every sentence, the pronoun "I", and specific names (Ethan, Clarine, Monday, English). End every sentence with . ? or !, and use commas to separate items in a list.',
    formula: 'MINTS Capitals: Months · I · Names · Titles · Start of sentence',
    examples: [
      { good: 'On Tuesday, Kenneth and I practiced nouns, verbs, and tenses.', note: 'Capital Tuesday, Kenneth, I; commas in list.' },
      { good: "Clarine's sight-word flashcards are on the desk.", note: "Apostrophe shows ownership (Clarine's)." },
    ],
    watchOut:
      'Always separate content editing from punctuation editing for dyslexic learners—check capitals and end marks in one dedicated final pass.',
    practice: [
      {
        question: 'Which sentence uses capitalization and commas correctly?',
        options: [
          'on monday, ethan read two books and a poem.',
          'On Monday, Ethan read books, poems, and stories.',
          'On monday, Ethan read books poems and stories.',
        ],
        correctIndex: 1,
        explanation: 'Capitalize On, Monday, Ethan, and use commas between list items.',
      },
    ],
  },
];
