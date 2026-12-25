export interface PromptEntry {
  id: string;
  platform: 'ChatGPT' | 'Claude' | 'Gemini';
  timestamp: string;
  question: string;
  note?: string;
}

export const INITIAL_PROMPTMAP_ENTRIES: PromptEntry[] = [
  {
    id: 'p1',
    platform: 'ChatGPT',
    timestamp: '09:12',
    question: 'Explain why TF-IDF cosine similarity complements weighted skill matching in resume screening.',
  },
  {
    id: 'p2',
    platform: 'ChatGPT',
    timestamp: '09:28',
    question: 'Write a pytest fixture that mocks pdfplumber page extraction for multi-column resumes.',
  },
  {
    id: 'p3',
    platform: 'Claude',
    timestamp: '10:04',
    question: 'How do I structure config-driven DOM selectors for Chrome Manifest V3 content scripts?',
  },
  {
    id: 'p4',
    platform: 'Gemini',
    timestamp: '10:42',
    question: 'Compare MutationObserver debouncing strategies when scanning lazy-loaded chat history.',
  },
  {
    id: 'p5',
    platform: 'Claude',
    timestamp: '11:15',
    question: 'Design 9 deterministic ATS readability rules for engineering student resumes.',
  },
];

export function filterPromptEntries(
  entries: PromptEntry[],
  query: string,
  platform: 'All' | 'ChatGPT' | 'Claude' | 'Gemini'
): PromptEntry[] {
  const q = query.trim().toLowerCase();
  return entries.filter((entry) => {
    const matchesPlatform = platform === 'All' || entry.platform === platform;
    if (!matchesPlatform) return false;
    if (!q) return true;
    return (
      entry.question.toLowerCase().includes(q) ||
      entry.platform.toLowerCase().includes(q) ||
      (entry.note ?? '').toLowerCase().includes(q)
    );
  });
}
