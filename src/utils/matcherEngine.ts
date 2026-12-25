export interface SkillDefinition {
  canonical: string;
  aliases: string[];
  weight: number;
}

export interface AtsCheckResult {
  id: string;
  label: string;
  passed: boolean;
  note: string;
}

export interface MatchAnalysisResult {
  overallScore: number; // 0..100
  skillScore: number; // 0..100 (70% weight)
  tfidfScore: number; // 0..100 (30% weight)
  matchedSkills: string[];
  missingSkills: string[];
  atsChecks: AtsCheckResult[];
  tips: string[];
  interviewQuestions: string[];
}

export const SKILL_VOCABULARY: SkillDefinition[] = [
  { canonical: 'Python', aliases: ['python', 'py', 'python3'], weight: 1.5 },
  { canonical: 'JavaScript', aliases: ['javascript', 'js', 'es6'], weight: 1.4 },
  { canonical: 'HTML/CSS', aliases: ['html', 'html5', 'css', 'css3'], weight: 1.0 },
  { canonical: 'Chrome Extensions (MV3)', aliases: ['chrome extension', 'chrome extensions', 'mv3', 'manifest v3'], weight: 1.2 },
  { canonical: 'Streamlit', aliases: ['streamlit'], weight: 1.1 },
  { canonical: 'Scikit-learn', aliases: ['scikit-learn', 'sklearn', 'tfidf', 'tf-idf', 'cosine similarity'], weight: 1.5 },
  { canonical: 'pdfplumber', aliases: ['pdfplumber', 'pdf extraction', 'pdf parsing'], weight: 1.0 },
  { canonical: 'Sentence-Transformers', aliases: ['sentence-transformers', 'embeddings', 'semantic search'], weight: 1.2 },
  { canonical: 'NLP', aliases: ['nlp', 'natural language processing', 'text mining'], weight: 1.4 },
  { canonical: 'Machine Learning', aliases: ['machine learning', 'ml', 'ai'], weight: 1.3 },
  { canonical: 'Git/GitHub', aliases: ['git', 'github', 'version control'], weight: 0.9 },
  { canonical: 'pytest', aliases: ['pytest', 'unit test', 'unit tests', 'automated tests'], weight: 1.0 },
  { canonical: 'DBMS / SQL', aliases: ['dbms', 'sql', 'database', 'databases'], weight: 1.1 },
  { canonical: 'Operating Systems', aliases: ['operating systems', 'os'], weight: 0.8 },
  { canonical: 'Computer Networks', aliases: ['computer networks', 'networking', 'tcp/ip', 'http'], weight: 0.8 },
  { canonical: 'OOP', aliases: ['oop', 'object oriented', 'object-oriented'], weight: 1.0 },
  { canonical: 'Cloud / AWS / OCI', aliases: ['aws', 'oci', 'oracle cloud', 'cloud'], weight: 1.1 },
  { canonical: 'Docker', aliases: ['docker', 'containerization'], weight: 1.0 },
  { canonical: 'FastAPI', aliases: ['fastapi', 'rest api', 'api'], weight: 1.1 },
  { canonical: 'React', aliases: ['react', 'reactjs', 'react.js'], weight: 1.2 },
];

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'are', 'you', 'will',
  'your', 'our', 'have', 'has', 'been', 'into', 'using', 'build', 'work',
  'experience', 'skills', 'looking', 'role', 'team', 'strong', 'knowledge',
  'good', 'able', 'years', 'plus', 'who', 'can', 'their', 'about', 'across',
]);

function normalizeText(text: string): string {
  return text.toLowerCase().replace(/[^\w\s/+.-]/g, ' ');
}

export function extractMatchedCanonicalSkills(text: string): string[] {
  const norm = ` ${normalizeText(text)} `;
  const found: string[] = [];
  for (const skill of SKILL_VOCABULARY) {
    const hasMatch = skill.aliases.some((alias) => {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
      return regex.test(norm);
    });
    if (hasMatch) {
      found.push(skill.canonical);
    }
  }
  return found;
}

export function tokenizeForTfidf(text: string): string[] {
  return normalizeText(text)
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length >= 2 && !STOP_WORDS.has(token));
}

export function computeTfidfCosineSimilarity(docA: string, docB: string): number {
  const tokensA = tokenizeForTfidf(docA);
  const tokensB = tokenizeForTfidf(docB);
  if (tokensA.length === 0 || tokensB.length === 0) return 0;

  const vocab = new Set([...tokensA, ...tokensB]);
  const freqA = new Map<string, number>();
  const freqB = new Map<string, number>();

  for (const t of tokensA) freqA.set(t, (freqA.get(t) ?? 0) + 1);
  for (const t of tokensB) freqB.set(t, (freqB.get(t) ?? 0) + 1);

  let dot = 0;
  let magA = 0;
  let magB = 0;

  for (const term of vocab) {
    const tfA = (freqA.get(term) ?? 0) / tokensA.length;
    const tfB = (freqB.get(term) ?? 0) / tokensB.length;
    const df = (freqA.has(term) ? 1 : 0) + (freqB.has(term) ? 1 : 0);
    // Smooth IDF across the 2-document comparison corpus
    const idf = Math.log((2 + 1) / (df + 1)) + 1;
    const wA = tfA * idf;
    const wB = tfB * idf;
    dot += wA * wB;
    magA += wA * wA;
    magB += wB * wB;
  }

  if (magA === 0 || magB === 0) return 0;
  return Math.max(0, Math.min(1, dot / (Math.sqrt(magA) * Math.sqrt(magB))));
}

export function runResumeJdMatch(resumeText: string, jdText: string): MatchAnalysisResult {
  const resumeSkills = new Set(extractMatchedCanonicalSkills(resumeText));
  const jdSkills = extractMatchedCanonicalSkills(jdText);

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];
  let matchedWeight = 0;
  let totalJdWeight = 0;

  for (const canonical of jdSkills) {
    const def = SKILL_VOCABULARY.find((s) => s.canonical === canonical);
    const weight = def ? def.weight : 1.0;
    totalJdWeight += weight;
    if (resumeSkills.has(canonical)) {
      matchedSkills.push(canonical);
      matchedWeight += weight;
    } else {
      missingSkills.push(canonical);
    }
  }

  const skillRatio = totalJdWeight > 0 ? matchedWeight / totalJdWeight : 0;
  const tfidfRatio = computeTfidfCosineSimilarity(resumeText, jdText);

  const skillScore = Math.round(skillRatio * 100);
  const tfidfScore = Math.round(tfidfRatio * 100);
  const overallScore = Math.round(skillScore * 0.7 + tfidfScore * 0.3);

  const wordCount = resumeText.trim().split(/\s+/).filter(Boolean).length;
  const lower = resumeText.toLowerCase();

  const atsChecks: AtsCheckResult[] = [
    {
      id: 'contact',
      label: 'Email or phone contact present',
      passed: /@|\+\d{2}/.test(resumeText),
      note: 'Recruiters and ATS parsers expect a reachable contact line.',
    },
    {
      id: 'length',
      label: 'Balanced word count (40–700 words)',
      passed: wordCount >= 40 && wordCount <= 700,
      note: `Current sample: ${wordCount} words.`,
    },
    {
      id: 'skills-section',
      label: 'Dedicated skills section detected',
      passed: /skills|languages|tools/.test(lower),
      note: 'Improves section-level entity extraction.',
    },
    {
      id: 'projects-section',
      label: 'Projects section present',
      passed: /project/.test(lower),
      note: 'Grounds skill claims in concrete deliverables.',
    },
    {
      id: 'education-section',
      label: 'Education details detected',
      passed: /b\.e\.|university|college|education|cgpa/.test(lower),
      note: 'Verifies academic eligibility requirements.',
    },
    {
      id: 'quantified',
      label: 'Quantified outcomes or percentages',
      passed: /\d+%|\d+\/\d+|\b9\s+ats\b|70%|30%/.test(lower),
      note: 'Numbers strengthen recruiter scanning speed.',
    },
    {
      id: 'action-verbs',
      label: 'Strong engineering action verbs',
      passed: /built|designed|implemented|extracted|scored|wrote|added|analysed/.test(lower),
      note: 'Active phrasing boosts readability.',
    },
    {
      id: 'testing',
      label: 'Automated testing evidence',
      passed: /test|pytest/.test(lower),
      note: 'Signals reliability and production discipline.',
    },
    {
      id: 'clean-chars',
      label: 'Clean ATS-readable characters',
      passed: !/[\u{1F300}-\u{1FAFF}]/u.test(resumeText),
      note: 'Avoids glyphs that confuse legacy PDF parsers.',
    },
  ];

  const tips: string[] = [];
  if (missingSkills.length > 0) {
    tips.push(`Add genuine project evidence for missing keywords: ${missingSkills.slice(0, 3).join(', ')}.`);
  } else {
    tips.push('Strong canonical skill alignment across the supplied job description.');
  }
  if (tfidfScore < 45) {
    tips.push('Mirror exact domain phrasing from the job description in your project bullet points to raise TF-IDF cosine similarity.');
  }
  if (!atsChecks.find((c) => c.id === 'quantified')?.passed) {
    tips.push('Include measurable outcomes (latency saved, test coverage, accuracy, or percentage weights).');
  }

  const interviewQuestions = [
    ...matchedSkills.slice(0, 2).map(
      (s) => `Walk through how you applied ${s} in one of your shipped projects and what trade-off you handled.`
    ),
    ...(missingSkills.slice(0, 1).map(
      (s) => `How would you ramp up on ${s} within your first two weeks to contribute to this role?`
    )),
  ];
  if (interviewQuestions.length === 0) {
    interviewQuestions.push('Describe how your 70/30 weighted matching formula improves explainability over raw keyword counting.');
  }

  return {
    overallScore,
    skillScore,
    tfidfScore,
    matchedSkills,
    missingSkills,
    atsChecks,
    tips,
    interviewQuestions,
  };
}

export const SAMPLE_RESUME_TEXT = `Shreeshail S Sangolge | +91 8431602526 | shreeshailsangolge@gmail.com | Belgaum, Karnataka
TECHNICAL SKILLS
Languages: Python, JavaScript
Web & Backend: HTML, CSS, Chrome Extensions (Manifest V3), Streamlit
Developer Tools: Git, GitHub, VS Code
Core Coursework: DBMS, Operating Systems, Computer Networks, Object Oriented Programming
PROJECTS
PromptMap (Apr 2026) — JavaScript, Chrome Extensions (MV3), HTML/CSS
Built a cross-platform extension listing questions in long ChatGPT, Claude, and Gemini chats with per-chat local storage and automated tests.
Resume-Job Description Matcher (Oct 2026) — Python, Streamlit, Scikit-learn, pdfplumber
Built an app that analyses PDF resumes against job descriptions. Scored matches using skill-evidence weighting (70%) and TF-IDF cosine similarity (30%), optional Sentence-Transformers embeddings, 9 ATS readability checks, and pytest tests.
EDUCATION
Visvesvaraya Technological University — B.E. in Computer Science and Engineering (CGPA: 7.9/10)
Oracle Cloud Infrastructure 2025 Certified AI Foundations Associate, AWS Cloud Practitioner Essentials.`;

export const SAMPLE_JD_TEXT = `We are seeking a Python & AI Engineering Intern to build explainable NLP tools and clean web apps.
Requirements:
- Strong Python programming with Scikit-learn, TF-IDF cosine similarity, and pdfplumber or PDF parsing
- Familiarity with NLP, Machine Learning, Streamlit dashboards, and automated testing (pytest)
- Experience with JavaScript, HTML/CSS, and Git/GitHub version control
- Solid CS fundamentals: OOP, DBMS, SQL, and Cloud (AWS or OCI)
- Bonus: FastAPI, Docker, or Sentence-Transformers embeddings.`;
