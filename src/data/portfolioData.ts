export interface ProjectItem {
  id: 'promptmap' | 'resume-matcher';
  index: string;
  title: string;
  subtitle: string;
  date: string;
  category: string;
  stack: string[];
  image: string;
  githubUrl: string;
  summary: string;
  highlights: string[];
  architectureNote: string;
  metrics: { label: string; value: string }[];
}

export interface TimelineEntry {
  year: string;
  title: string;
  organization: string;
  description: string;
  detail: string;
  kind: 'education' | 'project' | 'certification';
}

export interface CertificationItem {
  index: string;
  title: string;
  issuer: string;
  issuerCode: string;
  date: string;
  category: 'AI & Cloud' | 'Development' | 'Simulations';
  summary: string;
}

export interface TechTile {
  id: string;
  name: string;
  role: string;
  icon: string;
  usage: string;
}

const TEMPLATE_IMAGE = '/assets/aistudio/image_1526dd9b.png';

export const THEME_BACKDROP_IMAGE = TEMPLATE_IMAGE;
export const RESUME_PDF_URL = '/assets/aistudio/Shreeshail_Resume_5d2df12e.pdf';

export const PROFILE = {
  fullName: 'Shreeshail S Sangolge',
  firstName: 'Shreeshail',
  firstNameLine: 'SHREESHAIL',
  lastNameLine: 'S SANGOLGE',
  rolePrimary: 'Computer Science Engineer',
  rolesRotatingStacked: [
    ['PYTHON &', 'WEB', 'ENGINEER'],
    ['AI & ML', 'PIPELINE', 'BUILDER'],
    ['CHROME', 'EXTENSION', 'DEVELOPER'],
  ],
  location: 'Belgaum, Karnataka',
  phone: '+91 8431602526',
  email: 'shreeshailsangolge@gmail.com',
  githubUrl: 'https://github.com/shreeshail66',
  linkedinUrl: 'https://www.linkedin.com/in/shreeshail-sangolge',
  leetcodeUrl: 'https://leetcode.com/u/ShreeshailSangolge/',
  headlineLead:
    'Building explainable AI tools, Python NLP pipelines, and fast local-first Chrome extensions from Belgaum, Karnataka.',
  aboutParagraphs: [
    'I am a B.E. Computer Science & Engineering student at Visvesvaraya Technological University (2023–2027), focused on practical software that solves everyday bottlenecks without unnecessary bloat.',
    'My recent builds include PromptMap — a local-first Chrome Manifest V3 extension for navigating long ChatGPT, Claude, and Gemini conversations — and an explainable Resume–Job Description Matcher combining weighted skill evidence with TF-IDF cosine similarity and ATS readability checks.',
  ],
  keyStats: [
    { label: 'B.E. CGPA (VTU)', value: '7.9 / 10' },
    { label: 'PUC Score (Bidar)', value: '91.16%' },
    { label: 'SSLC Score (Bidar)', value: '92%' },
    { label: 'Shipped Projects', value: '2 Core Builds' },
    { label: 'Certifications', value: '7 Completed' },
  ],
  languages: [
    { name: 'English', level: 'Professional' },
    { name: 'Kannada', level: 'Native' },
    { name: 'Hindi', level: 'Fluent' },
  ],
  hobbies: [
    'Solving coding problems on LeetCode',
    'Exploring AI and machine learning tools',
  ],
};

export const CAPABILITIES = [
  {
    index: '01',
    title: 'AI & NLP Pipelines',
    description:
      'Explainable document matching, PDF section extraction with pdfplumber, weighted skill-evidence scoring, TF-IDF cosine similarity, and optional Sentence-Transformers embeddings.',
    skills: 'Python · Scikit-learn · pdfplumber · pytest',
  },
  {
    index: '02',
    title: 'Browser Extensions & Web',
    description:
      'Cross-platform Chrome Extensions (Manifest V3) built with config-driven site selectors, lazy-loaded DOM scanning, per-chat local storage, and fast keyboard navigation.',
    skills: 'JavaScript · Chrome MV3 · HTML/CSS · Streamlit',
  },
  {
    index: '03',
    title: 'CS Fundamentals & Cloud',
    description:
      'Grounded in core computer science principles alongside certified foundations in Oracle Cloud AI, Agentic AI, AWS Cloud Practitioner Essentials, and cybersecurity simulations.',
    skills: 'DBMS · OS · Computer Networks · OOP · Git',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'promptmap',
    index: '01',
    title: 'PromptMap',
    subtitle: 'Cross-Platform AI Chat Navigator',
    date: 'Apr 2026',
    category: 'Chrome Extension (MV3)',
    stack: ['JavaScript', 'Chrome Extensions (MV3)', 'HTML', 'CSS'],
    image: TEMPLATE_IMAGE,
    githubUrl: 'https://github.com/shreeshail66/PromptMap',
    summary:
      'A local-first browser extension that indexes every question in long ChatGPT, Claude, and Gemini conversations and lets you jump back to any prompt in one click.',
    highlights: [
      'Built a cross-platform extension that lists a user’s questions in long ChatGPT, Claude, and Gemini chats and jumps to any of them in one click.',
      'Implemented per-chat local storage, search filtering, a full-chat scan for lazy-loaded messages, and a keyboard shortcut, with all data kept strictly in the browser.',
      'Designed a config-driven architecture for site selectors so DOM changes can be updated declaratively, backed by automated tests for the core logic.',
    ],
    architectureNote:
      'Uses per-platform selector adapters + MutationObserver incremental indexing + browser-local persistence with zero outbound network calls.',
    metrics: [
      { label: 'Supported Platforms', value: '3 (GPT, Claude, Gemini)' },
      { label: 'Data Privacy', value: '100% Local Storage' },
      { label: 'Architecture', value: 'Config-Driven MV3' },
    ],
  },
  {
    id: 'resume-matcher',
    index: '02',
    title: 'Resume–Job Description Matcher',
    subtitle: 'Explainable NLP Scoring & ATS Analyzer',
    date: 'Oct 2026',
    category: 'AI / NLP Application',
    stack: ['Python', 'Streamlit', 'Scikit-learn', 'pdfplumber', 'pytest'],
    image: TEMPLATE_IMAGE,
    githubUrl: 'https://github.com/shreeshail66/resume-jd-matcher',
    summary:
      'Analyses PDF resumes against target job descriptions to produce an explainable, weighted compatibility score, ATS diagnostics, and targeted interview prompts.',
    highlights: [
      'Extracted resume sections and technical skills using pdfplumber paired with a predefined skill vocabulary and alias normalization.',
      'Scored matches transparently using skill-evidence weighting (70%) and TF-IDF cosine similarity (30%), with optional Sentence-Transformers embeddings.',
      'Added 9 ATS readability checks, a skill-evidence map, prioritized improvement tips, and rule-based interview questions, verified with pytest tests.',
    ],
    architectureNote:
      'Deterministic hybrid pipeline: PDF text extraction -> alias-normalized skill graph -> 70/30 weighted formula -> explainable ATS rule checks.',
    metrics: [
      { label: 'Scoring Blend', value: '70% Skill / 30% TF-IDF' },
      { label: 'ATS Checks', value: '9 Readability Rules' },
      { label: 'Verification', value: 'pytest Automated Suite' },
    ],
  },
];

export const TIMELINE: TimelineEntry[] = [
  {
    year: 'Oct 2026',
    title: 'Resume–Job Description Matcher',
    organization: 'Personal Engineering Project · Python & NLP',
    description:
      'Shipped an explainable PDF resume analyzer combining 70% skill-evidence weighting with 30% TF-IDF cosine similarity, 9 ATS checks, and pytest coverage.',
    detail: 'Python · Streamlit · Scikit-learn · pdfplumber',
    kind: 'project',
  },
  {
    year: 'Apr 2026',
    title: 'PromptMap Extension',
    organization: 'Personal Engineering Project · Chrome MV3',
    description:
      'Engineered a privacy-first Chrome extension to list, search, and jump across prompts in long ChatGPT, Claude, and Gemini sessions using config-driven selectors.',
    detail: 'JavaScript · Manifest V3 · Local Storage',
    kind: 'project',
  },
  {
    year: '2025 – 26',
    title: 'Cloud, AI & Simulations',
    organization: 'Oracle · AWS · Tata · LetsUpgrade · Infosys',
    description:
      'Earned Oracle Cloud Infrastructure 2025 AI Foundations Associate, Agentic AI Foundations, AWS Cloud Practitioner Essentials, Python & HTML/CSS certs, and Tata Cybersecurity & GenAI simulations.',
    detail: 'OCI AI · Agentic AI · AWS · Python · GenAI',
    kind: 'certification',
  },
  {
    year: '2023 – 27',
    title: 'Visvesvaraya Technological University',
    organization: 'B.E. in Computer Science & Engineering',
    description:
      'Pursuing undergraduate engineering (Expected Jun 2027) with CGPA 7.9 / 10. Core coursework spans DBMS, Operating Systems, Computer Networks, and Object-Oriented Programming.',
    detail: 'Expected Jun 2027 · CGPA: 7.9 / 10',
    kind: 'education',
  },
  {
    year: '2023',
    title: 'Diamond PU College, Bidar',
    organization: 'Pre-University (PUC)',
    description:
      'Completed Pre-University education in Bidar with 91.16%, strengthening foundations in mathematics, logic, and analytical problem-solving.',
    detail: '91.16%',
    kind: 'education',
  },
  {
    year: '2021',
    title: 'Shantinikethan High School, Bidar',
    organization: 'Secondary School (SSLC)',
    description:
      'Graduated SSLC with 92%, sparking a strong interest in computing, algorithms, and software creation.',
    detail: '92%',
    kind: 'education',
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    index: '01',
    title: 'Oracle Cloud Infrastructure 2025 Certified AI Foundations Associate',
    issuer: 'Oracle',
    issuerCode: 'OCI',
    date: '2025',
    category: 'AI & Cloud',
    summary: 'Core AI, machine learning, deep learning, and generative AI services on Oracle Cloud Infrastructure.',
  },
  {
    index: '02',
    title: 'Agentic AI Certified Foundations Associate',
    issuer: 'Certified Foundations',
    issuerCode: 'AI',
    date: '2026',
    category: 'AI & Cloud',
    summary: 'Fundamentals of autonomous AI agent workflows, tool calling, and structured reasoning pipelines.',
  },
  {
    index: '03',
    title: 'AWS Cloud Practitioner Essentials, Intro to ML & Generative AI',
    issuer: 'AWS',
    issuerCode: 'AWS',
    date: '2026',
    category: 'AI & Cloud',
    summary: 'Cloud architecture essentials, managed ML workflows, and foundational generative AI principles.',
  },
  {
    index: '04',
    title: 'Python Bootcamp',
    issuer: 'LetsUpgrade',
    issuerCode: 'LU',
    date: 'Mar 2026',
    category: 'Development',
    summary: 'Hands-on scripting, problem solving, data structures, and automation patterns in Python.',
  },
  {
    index: '05',
    title: 'Learning Python, Basics of Python, Practical HTML and CSS',
    issuer: 'Infosys',
    issuerCode: 'INF',
    date: 'Mar 2026',
    category: 'Development',
    summary: 'Core Python programming alongside responsive HTML5 layout and CSS3 styling fundamentals.',
  },
  {
    index: '06',
    title: 'Tata Cybersecurity Analyst Job Simulation',
    issuer: 'Tata',
    issuerCode: 'TCS',
    date: '2026',
    category: 'Simulations',
    summary: 'Identity and access management strategy, risk assessment, and security framework alignment.',
  },
  {
    index: '07',
    title: 'Tata GenAI-Powered Data Analytics Job Simulation',
    issuer: 'Tata',
    issuerCode: 'TCS',
    date: '2026',
    category: 'Simulations',
    summary: 'Exploratory data analysis, predictive risk modeling, and GenAI-assisted business storytelling.',
  },
];

export const TECH_STACK: TechTile[] = [
  {
    id: 'python',
    name: 'Python',
    role: 'Language',
    icon: '/tech/python.svg',
    usage: 'Core language for Resume–JD Matcher NLP pipeline, pdfplumber extraction, and pytest suites.',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    role: 'Language',
    icon: '/tech/javascript.svg',
    usage: 'Built PromptMap Chrome Extension logic, DOM observers, search filtering, and local storage indexing.',
  },
  {
    id: 'html',
    name: 'HTML5',
    role: 'Web Markup',
    icon: '/tech/html5.svg',
    usage: 'Semantic markup for PromptMap extension popup UI and portfolio web structures.',
  },
  {
    id: 'css',
    name: 'CSS3',
    role: 'Styling',
    icon: '/tech/css3.svg',
    usage: 'Clean responsive styling, dark-theme interfaces, and Infosys Practical HTML & CSS coursework.',
  },
  {
    id: 'mv3',
    name: 'Chrome MV3',
    role: 'Extension API',
    icon: '/tech/chrome.svg',
    usage: 'Manifest V3 service workers, content scripts, and config-driven selector adapters for PromptMap.',
  },
  {
    id: 'streamlit',
    name: 'Streamlit',
    role: 'Web Framework',
    icon: '/tech/streamlit.svg',
    usage: 'Interactive frontend for PDF uploads, match breakdowns, and ATS diagnostics in Resume–JD Matcher.',
  },
  {
    id: 'sklearn',
    name: 'Scikit-learn',
    role: 'ML & NLP',
    icon: '/tech/scikitlearn.svg',
    usage: 'TF-IDF vectorization and cosine similarity computation powering the 30% semantic match score.',
  },
  {
    id: 'pdfplumber',
    name: 'pdfplumber',
    role: 'PDF Extraction',
    icon: '/tech/pdfplumber.svg',
    usage: 'Accurate section and text extraction from structured PDF resumes for downstream skill parsing.',
  },
  {
    id: 'git',
    name: 'Git',
    role: 'Version Control',
    icon: '/tech/git.svg',
    usage: 'Version control, clean commit history, and branch management across personal engineering projects.',
  },
  {
    id: 'github',
    name: 'GitHub',
    role: 'Hosting',
    icon: '/tech/github.svg',
    usage: 'Hosting open-source project repositories for PromptMap and Resume–Job Description Matcher.',
  },
  {
    id: 'vscode',
    name: 'VS Code',
    role: 'Editor',
    icon: '/tech/vscode.svg',
    usage: 'Primary development environment for Python, JavaScript, Chrome Extension debugging, and pytest.',
  },
  {
    id: 'pytest',
    name: 'pytest',
    role: 'Testing',
    icon: '/tech/pytest.svg',
    usage: 'Automated unit testing for skill alias resolution, weighted scoring formulas, and ATS rules.',
  },
  {
    id: 'dbms',
    name: 'DBMS',
    role: 'Core CS',
    icon: '/tech/postgresql.svg',
    usage: 'Core B.E. coursework covering relational modeling, normalization, SQL querying, and transactions.',
  },
  {
    id: 'os',
    name: 'Operating Systems',
    role: 'Core CS',
    icon: '/tech/ubuntu.svg',
    usage: 'Core coursework in processes, scheduling, concurrency, memory management, and file systems.',
  },
  {
    id: 'cn',
    name: 'Computer Networks',
    role: 'Core CS',
    icon: '/tech/cloudflare.svg',
    usage: 'Core coursework covering TCP/IP layering, routing fundamentals, HTTP, and network security.',
  },
  {
    id: 'oop',
    name: 'OOP',
    role: 'Architecture',
    icon: '/tech/oop.svg',
    usage: 'Modular abstraction, encapsulation, and config-driven design patterns applied across builds.',
  },
];
