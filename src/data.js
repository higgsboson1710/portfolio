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
];
