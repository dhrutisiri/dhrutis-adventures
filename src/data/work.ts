// Professional life, from Dhruti's resume (Dec 2026). Months are 'YYYY-MM'; end is inclusive.
export type Lane = 'school' | 'work' | 'projects';
export type Role = {
  id: string;
  lane: Lane;
  row: number; // sub-row inside the lane, for overlaps
  title: string;
  org: string;
  place?: string;
  start: string;
  end: string;
  when: string; // as the resume prints it
  stat?: { n: number; suffix?: string; label: string };
  badge?: string;
  points: string[];
};

export const timeline = { start: '2024-08', end: '2028-05' };

export const roles: Role[] = [
  {
    id: 'purdue', lane: 'school', row: 0,
    title: 'B.S. Integrated Business and Engineering',
    org: 'Purdue University, Mitch Daniels School of Business', place: 'West Lafayette, IN',
    start: '2024-08', end: '2028-05', when: 'Aug 2024 – May 2028',
    points: ['Minor in Artificial Intelligence and Machine Learning', 'Coursework: Business Statistics, Operations Management, Microeconomics'],
  },
  {
    id: 'ragaai', lane: 'work', row: 0,
    title: 'AI and Software Development Intern', org: 'RagaAI', place: 'Remote',
    start: '2025-05', end: '2025-08', when: 'May – Aug 2025',
    stat: { n: 1000, suffix: '+', label: 'documents in the vector database' },
    points: [
      'Built an agentic system that automates insurance preauthorization checks from raw policy data',
      'Processed ten CPT/ICD datasets and brought six insurance payers into an Astra DB vector database',
      'Designed a RAG pipeline (ingestion → embedding → retrieval → generation) for enterprise policy search',
    ],
  },
  {
    id: 'datamine', lane: 'projects', row: 0,
    title: 'Undergraduate Data Science Researcher', org: 'The Data Mine × Knudsen Institute', place: 'West Lafayette, IN',
    start: '2025-08', end: '2026-05', when: 'Aug 2025 – May 2026',
    stat: { n: 10, label: 'person team, led across two semesters' },
    points: [
      'Developed an AI supply chain intelligence tool for defense procurement, reading quarterly earnings and news to anticipate geographic and political disruptions',
      'Benchmarked OpenAI, Claude and Gemini through OpenRouter on hallucination rate, token efficiency and latency',
      'Ran the team on Agile, with Kanban boards and Gantt charts',
    ],
  },
  {
    id: 'isb', lane: 'projects', row: 1,
    title: 'Decision Fatigue Detection in Clinical Workflows', org: 'Integrated Science Business Competition',
    start: '2026-04', end: '2026-04', when: 'Apr 2026', badge: '1st place',
    stat: { n: 50, suffix: 'K', label: 'a year per facility, the business case' },
    points: [
      'Designed a physician fatigue detection tool to reduce clinical liability',
      'Built a Python / scikit-learn pipeline on Kaggle and MIMIC-IV data with a calibrated gradient boosting risk model',
    ],
  },
  {
    id: 'bellementis', lane: 'work', row: 0,
    title: 'Technology Intern', org: 'Bellementis PLLC', place: 'Washington, DC',
    start: '2026-05', end: '2026-08', when: 'May – Aug 2026',
    stat: { n: 25, suffix: 'K', label: 'row regulatory tracker, 21 daily sources' },
    points: [
      'Worked directly with attorneys and partners to scope and ship technical projects for the firm’s legal AI platform, as the go-between for engineers and attorneys',
      'Set up the development and deployment workflow for the firm’s website, including repo access and code review',
      'Built an LLM agent, run through a Telegram bot, that queries the tracker (SEC, CFTC, DOJ, Congress, courts) and searches the web to write analytical posts',
    ],
  },
  {
    id: 'scrollmark', lane: 'work', row: 1,
    title: 'AI Intern', org: 'Scrollmark (SocialGPT)', place: 'Milpitas, CA',
    start: '2026-05', end: '2026-08', when: 'May – Aug 2026',
    stat: { n: 400, suffix: '+', label: 'hashtags and videos processed per run' },
    points: [
      'Tested a feature with business and engineering before release: smoke tests on click-through to measure intent, and logistic regression on historical data to estimate revenue impact',
      'Designed mock-ups and built a trend-discovery feature using embedding-based similarity on video content',
      'Implemented the ingestion step that feeds the similarity search',
    ],
  },
  {
    id: 'oe', lane: 'projects', row: 0,
    title: 'Deposit Reconciliation', org: 'Office Evolution Tysons',
    start: '2026-06', end: '2026-08', when: 'Summer 2026',
    stat: { n: 487, label: 'unique transactions, from 67 Excel reports' },
    points: ['Combined 67 Excel deposit reports into one Python / pandas dataset'],
  },
];

// ongoing, no start date on the resume, so they sit beside the timeline rather than on it
export const ongoing = [
  {
    id: 'akpsi', org: 'Alpha Kappa Psi', title: 'Vice President of Membership',
    note: 'Also Pledge Trainer, Recruitment Head and Chaplain',
    stat: { n: 300, suffix: '+', label: 'people at rush events' },
    points: [
      'Run rush and lead weekly sessions on interviewing, career tools and public speaking',
      'Led a team to 1st place at an inter-fraternity case competition, modeling HR and intern turnover with logistic regression',
    ],
  },
  {
    id: 'ewb', org: 'Engineers Without Borders', title: 'Finance Team',
    points: ['Built a SharePoint dashboard of past and planned sponsorships, with a visualization tab that showed a multi-year decline'],
  },
];

export const skills = {
  Analytics: ['Excel', 'SQL', 'Python (pandas, scikit-learn)', 'R', 'SharePoint'],
  'AI and tools': ['LLM agents', 'Agentic workflows', 'RAG', 'Model evaluation', 'Git / GitHub', 'Docker', 'AWS', 'GCP'],
};

export const links = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/dhruti-sirigibathina' },
  { label: 'GitHub', href: 'https://github.com/dhrutisiri' },
  { label: 'Résumé (PDF)', href: '/dhruti-sirigibathina-resume.pdf' },
];
