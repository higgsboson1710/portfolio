// ═══════════════════════════════════════════════════════════════
// Portfolio Data — Abhinav Singh Yadav | HiggsBoson1710 Universe
// ═══════════════════════════════════════════════════════════════

export const PROFILE = {
  name: 'Abhinav Singh Yadav',
  tagline: 'CS Undergrad • Backend Engineer • Competitive Programmer',
  email: 'abhinavsinghyadav17oct@gmail.com',
  linkedin: 'https://www.linkedin.com/in/abhinav-singh-yadav-7a6424344/',
  github: 'https://github.com/higgsboson1710',
  leetcode: 'https://leetcode.com/higgsboson1710',
  codechef: 'https://codechef.com/users/higgsboson1710',
};

export const ABOUT = {
  bio: `I'm a Computer Science undergrad at BIT Mesra with an 8.94 CGPA, driven by a passion for building efficient backend systems and solving complex algorithmic problems. With 1,000+ problems solved across platforms and a track record in international competitions, I bring a unique blend of engineering precision and competitive problem-solving to everything I build.`,
  highlights: [
    '🎓 B.Tech CSE @ BIT Mesra — 8.94 CGPA',
    '🏆 Global Rank 62 in Reply Hack The Code 2025',
    '💻 1,000+ Problems Solved across platforms',
    '⚡ LeetCode Rating: 11,000+ | CodeChef: 3★ (1601)',
    '🔧 FastAPI & ML Pipeline Architect',
  ],
};

export const EDUCATION = [
  {
    institution: 'Birla Institute of Technology, Mesra',
    degree: 'B.Tech in Computer Science and Engineering',
    period: '2024 – 2028',
    score: 'CGPA: 8.94',
    location: 'Ranchi, Jharkhand',
  },
  {
    institution: 'GD Global School, Azamgarh (CBSE)',
    degree: 'Class XII & X',
    period: '2021 – 2023',
    score: 'XII: 95.4% | X: 95.8%',
    location: 'Uttar Pradesh',
  },
];

export const SKILLS = {
  languages: ['C', 'C++', 'Python'],
  backend: ['FastAPI', 'PostgreSQL', 'Redis', 'Pydantic v2'],
  libraries: ['LangGraph', 'LangChain', 'TensorFlow', 'Hugging Face', 'NumPy', 'Pandas', 'scikit-learn', 'Matplotlib', 'Seaborn', 'MediaPipe'],
  tools: ['Ollama', 'GitHub Actions', 'Git', 'GitHub', 'Linux', 'Docker', 'SQL', 'SQLite', 'VS Code'],
  coursework: [
    'Data Structures & Algorithms',
    'Database Management Systems',
    'Operating Systems',
    'Cryptography',
    'Numerical Methods',
  ],
};

export const PROJECTS = [
  {
    title: 'DisputeDesk',
    tech: 'Python, LangGraph, FastAPI, PostgreSQL',
    repo: 'procureyard-rider-agent',
    bullets: [
      'A rider reports a missing payout in a chat. The model extracts the claim. A separate rules engine checks the ledger and flags exceptions for human review.',
      'I added idempotency checks to prevent duplicate payments. The agent passed 24 of 24 benchmark cases and all 19 tests.'
    ]
  },
  {
    title: 'VectorForge',
    tech: 'C++, HNSW, PCA, Ollama',
    repo: 'VectorForge',
    bullets: [
      'I built a graph index in C++ to search 768-dimensional embeddings, then projected the results into 3D so I could inspect which documents clustered together.',
      'A local retrieval pipeline uses Ollama to compare semantic matches and evaluate the context passed to Llama 3.2.'
    ]
  },
  {
    title: 'RepoPilot',
    tech: 'Python, LangChain, Pydantic, FastAPI',
    repo: 'RepoPilot',
    bullets: [
      'Before suggesting a patch, RepoPilot traces Python syntax trees to show which files a change could affect. It sends only the relevant code to the model.',
      'I keyed cached analysis by commit SHA and streamed progress over server-sent events. Dependencies are checked against Google OSV.'
    ]
  },
  {
    title: 'Real-Time Fall Detection & Response System',
    tech: 'Python, FastAPI, Twilio, MediaPipe',
    bullets: [
      'Engineered a computer vision pipeline using MediaPipe to track 33 skeletal landmarks at 30+ FPS, achieving sub-200ms latency.',
      'Architected a FastAPI backend with a custom 3-second debouncing algorithm to filter false positives — 99% alert reliability.',
      'Integrated Twilio Voice API for automated emergency response — detection to notification in under 10 seconds.',
    ],
  },
  {
    title: 'Insurance Premium Prediction System',
    tech: 'FastAPI, scikit-learn, Streamlit',
    bullets: [
      'Built a FastAPI backend for real-time premium category predictions via RESTful APIs with ML pipeline integration.',
      'Designed a modular preprocessing pipeline for derived features (BMI, risk factors) with Streamlit frontend.',
    ],
  },
  {
    title: 'Patient Management API',
    tech: 'FastAPI, Pydantic v2, REST',
    bullets: [
      'Implemented RESTful backend with full CRUD operations and strong validation using Pydantic v2.',
      'Added query-based sorting, filtering, and computed health metrics with JSON-based persistence.',
    ],
  },
];

export const ACHIEVEMENTS = [
  { title: 'Amazon ML Summer School 2026', detail: 'Selected among 3,000 scholars from over 134,000 applicants.', icon: '◆' },
  { title: 'inclusionAI / cuLA', detail: 'Co-authored 10 merged commits moving the Lightning Attention kernel to BHVK layout.', icon: '◇' },
  { title: 'Goldman Sachs India Hackathon', detail: 'Rank 769 among 16,000+ participants in the CS track.', icon: '✧' },
  {
    title: 'Reply Hack The Code 2025',
    detail: 'Secured Global Rank 62 in an international 6-hour team competition combining algorithmic problem-solving and cybersecurity CTF challenges.',
    icon: '🌍',
  },
  {
    title: 'IICPC Codefest 2026',
    detail: 'Achieved Rank 2809 in Prelims among 13,000+ participants, qualifying as a top-tier performer.',
    icon: '🏅',
  },
  {
    title: 'INSOMNIA 2026 (IIT Roorkee)',
    detail: 'Secured Rank 291 out of 985 teams (Top 30%) in a national-level ICPC-style contest by PAG, IIT Roorkee, sponsored by IMC Trading.',
    icon: '🏆',
  },
  {
    title: 'LeetCode Contests',
    detail: 'Global Rank 2,710 (out of 37k+) in Weekly 484 • Rank 4,265 (out of 27k+) in Biweekly 168 • Rank 4,751 (out of 35k+) in Weekly 464.',
    icon: '⚡',
  },
  {
    title: 'CodeChef & Codeforces',
    detail: 'CodeChef: Global Rank 530 (Starters 215, Div. 3) & 838 (Starters 202, Div. 3). Codeforces: Rank 4,357 in Round 1074 (Div. 4) and 7,007 in Round 1075 (Div. 2).',
    icon: '🔥',
  },
];

export const COMPETITIVE = {
  platforms: [
    { name: 'LeetCode', rating: '11,000+', solved: '500+', badge: '⚡' },
    { name: 'CodeChef', rating: '1601 (3★)', solved: '150+', badge: '🍳' },
    { name: 'Codeforces', rating: 'Specialist', solved: '100+', badge: '🏋️' },
  ],
  totalSolved: '1,000+',
};

export const CONTACT = {
  email: 'abhinavsinghyadav17oct@gmail.com',
  linkedin: 'https://www.linkedin.com/in/abhinav-singh-yadav-7a6424344/',
  github: 'https://github.com/higgsboson1710',
  message: "Let's build something extraordinary together. Whether it's a collaboration, an opportunity, or just a conversation about algorithms — I'm always up for it.",
};

// ═══════════════════════════════════════
// Planet Configuration — Section Mapping
// ═══════════════════════════════════════
export const PLANET_CONFIG = [
  {
    id: 'about',
    name: 'Nebula Prime',
    label: 'About Me',
    orbitRadius: 18,
    planetRadius: 1.8,
    speed: 0.0003,
    colors: { primary: '#00d4ff', secondary: '#0066cc', atmosphere: '#00aaff' },
    rotationSpeed: 0.003,
    tilt: 0.2,
  },
  {
    id: 'education',
    name: 'Arcadia',
    label: 'Education',
    orbitRadius: 28,
    planetRadius: 1.5,
    speed: 0.00025,
    colors: { primary: '#ff6b35', secondary: '#cc3300', atmosphere: '#ff8855' },
    rotationSpeed: 0.004,
    tilt: 0.4,
    hasRings: true,
    ringColor: '#ff9966',
  },
  {
    id: 'projects',
    name: 'Terraform-X',
    label: 'Projects',
    orbitRadius: 40,
    planetRadius: 2.5,
    speed: 0.0002,
    colors: { primary: '#00ff88', secondary: '#006633', atmosphere: '#33ffaa' },
    rotationSpeed: 0.002,
    tilt: 0.15,
    hasSatellites: true,
  },
  {
    id: 'skills',
    name: 'Synthex',
    label: 'Skills',
    orbitRadius: 55,
    planetRadius: 2.0,
    speed: 0.00015,
    colors: { primary: '#ff00ff', secondary: '#990099', atmosphere: '#ff66ff' },
    rotationSpeed: 0.0035,
    tilt: 0.3,
  },
  {
    id: 'achievements',
    name: 'Olympia Vertex',
    label: 'Achievements',
    orbitRadius: 72,
    planetRadius: 3.2,
    speed: 0.00012,
    colors: { primary: '#ffcc00', secondary: '#996600', atmosphere: '#ffdd44' },
    rotationSpeed: 0.001,
    tilt: 0.1,
    hasRings: true,
    ringColor: '#ffdd88',
  },
  {
    id: 'competitive',
    name: 'CodeStorm',
    label: 'Competitive',
    orbitRadius: 90,
    planetRadius: 1.6,
    speed: 0.0001,
    colors: { primary: '#ff3366', secondary: '#cc0033', atmosphere: '#ff6688' },
    rotationSpeed: 0.005,
    tilt: 0.5,
  },
  {
    id: 'contact',
    name: 'Signal-9',
    label: 'Contact',
    orbitRadius: 108,
    planetRadius: 1.4,
    speed: 0.00008,
    colors: { primary: '#9966ff', secondary: '#6600cc', atmosphere: '#bb88ff' },
    rotationSpeed: 0.003,
    tilt: 0.25,
    hasRings: true,
    ringColor: '#aa77ff',
  },
];

// ═══════════════════════════════════════
// Chatbot Responses — Modern Rizz Mode
// ═══════════════════════════════════════
export const CHATBOT_RESPONSES = {
  greetings: ['Welcome to orbit. Ask about my projects, skills or contests.'],
  about: [ABOUT.bio],
  skills: [Object.values(SKILLS).flat().join(', ')],
  projects: [PROJECTS.slice(0, 3).map(p => p.title + ' — ' + p.bullets[0]).join('\n\n')],
  achievements: [ACHIEVEMENTS.slice(0, 4).map(a => a.title + ' — ' + a.detail).join('\n')],
  education: [EDUCATION.map(e => e.institution + ' · ' + e.score).join('\n')],
  competitive: ['LeetCode Knight (1850+), Codeforces Specialist and CodeChef 3-star. Over 1,000 problems solved.'],
  contact: [PROFILE.email],
  funny: ['My favorite kind of space? O(1).'],
  fallback: ['Try asking about my projects, skills, education or contest results.']
};
