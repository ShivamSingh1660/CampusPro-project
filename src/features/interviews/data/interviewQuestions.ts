import type { InterviewPrepQuestion } from "@/features/interviews/types/interview"

export const TECHNICAL_TOPICS = [
  "Programming Fundamentals",
  "OOP",
  "DBMS",
  "Operating Systems",
  "Computer Networks",
  "Data Structures and Algorithms",
  "SQL",
  "Projects",
] as const

export const BEHAVIORAL_TOPICS = [
  "Teamwork",
  "Leadership",
  "Problem-solving",
  "Conflict handling",
  "Adaptability",
] as const

export const INTERVIEW_PREP_QUESTIONS: InterviewPrepQuestion[] = [
  // HR Interview
  {
    id: "prep_hr_1",
    section: "HR",
    topic: "Introduction",
    hrCategory: "Self Introduction",
    question: "Tell me about yourself.",
    difficulty: "Easy",
    tips: [
      "Follow a Present → Past → Future structure in 60–90 seconds.",
      "Highlight 1–2 relevant technical projects and measurable outcomes.",
      "Connect your background directly to this role.",
    ],
    sampleAnswer:
      "I am a Computer Science undergraduate focused on full-stack web engineering with React, Next.js, and Node.js. Over the past year I built CampusPro and led our college hackathon project, improving API response times by 35%. I am excited to bring these product-building skills to an engineering team where I can ship reliable user-facing features.",
  },
  {
    id: "prep_hr_2",
    section: "HR",
    topic: "Self-Awareness",
    hrCategory: "Strengths and Weaknesses",
    question: "What are your strengths and weaknesses?",
    difficulty: "Medium",
    tips: [
      "Back up your strength with a concrete example.",
      "Choose a genuine, non-fatal weakness and explain the concrete habit you use to improve it.",
    ],
  },
  {
    id: "prep_hr_3",
    section: "HR",
    topic: "Fit & Value",
    hrCategory: "Company and Role Fit",
    question: "Why should we hire you?",
    difficulty: "Medium",
    tips: [
      "Map your core skills directly to the job description requirements.",
      "Mention fast ramp-up ability, ownership, and collaboration.",
    ],
  },
  {
    id: "prep_hr_4",
    section: "HR",
    topic: "Company Research",
    hrCategory: "Company and Role Fit",
    question: "Why do you want to join this company?",
    difficulty: "Easy",
    tips: [
      "Reference specific products, engineering blogs, or market problems the company solves.",
      "Explain why their engineering culture and growth path fit your goals.",
    ],
  },
  {
    id: "prep_hr_5",
    section: "HR",
    topic: "Career Goals",
    hrCategory: "Career Goals",
    question: "Where do you see yourself in five years?",
    difficulty: "Easy",
    tips: [
      "Focus on technical depth, mentorship, and owning larger system scope.",
      "Align your trajectory with engineering growth inside the company.",
    ],
  },
  {
    id: "prep_hr_6",
    section: "HR",
    topic: "Challenges",
    hrCategory: "Behavioral Questions",
    question: "Describe a challenging situation you handled.",
    difficulty: "Medium",
    tips: [
      "Use the STAR structure (Situation, Task, Action, Result).",
      "Keep 60% of the answer on your specific decisions and measurable result.",
    ],
  },
  {
    id: "prep_hr_sit_1",
    section: "HR",
    topic: "Situational Judgment",
    hrCategory: "Situational Questions",
    question:
      "Suppose you realize two days before a project deadline that an important requirement will slip. How would you handle the situation?",
    difficulty: "Medium",
    tips: [
      "Show proactive communication: inform stakeholders early with options rather than waiting until deadline day.",
      "Propose a scoped fallback plan and prioritize core functionality.",
    ],
  },

  // Technical Interview
  {
    id: "prep_tech_pf_1",
    section: "Technical",
    topic: "Programming Fundamentals",
    question:
      "Explain the difference between stack memory and heap memory, and how call-by-value vs call-by-reference works.",
    difficulty: "Easy",
    tips: [
      "Contrast LIFO stack frames (local variables, function calls) vs dynamic heap allocation.",
      "Clarify object references passed by value in Java/JavaScript/Python.",
    ],
  },
  {
    id: "prep_tech_oop_1",
    section: "Technical",
    topic: "OOP",
    question:
      "Explain the four pillars of OOP and when you would prefer composition over inheritance.",
    difficulty: "Medium",
    tips: [
      "Briefly define Encapsulation, Abstraction, Inheritance, and Polymorphism.",
      "Explain why tight coupling in deep inheritance hierarchies favors composition.",
    ],
  },
  {
    id: "prep_tech_dbms_1",
    section: "Technical",
    topic: "DBMS",
    question:
      "Explain ACID properties in databases and the trade-offs between normalization (3NF/BCNF) and denormalization.",
    difficulty: "Medium",
    tips: [
      "Define Atomicity, Consistency, Isolation, Durability with a bank-transfer example.",
      "Contrast write integrity (normalized) vs read latency (denormalized).",
    ],
  },
  {
    id: "prep_tech_os_1",
    section: "Technical",
    topic: "Operating Systems",
    question:
      "Compare processes vs threads, and explain the four Coffman conditions required for a deadlock.",
    difficulty: "Medium",
    tips: [
      "Contrast memory isolation and context-switch overhead between processes and threads.",
      "List Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.",
    ],
  },
  {
    id: "prep_tech_cn_1",
    section: "Technical",
    topic: "Computer Networks",
    question:
      "What happens from the moment you enter a URL in the browser until the page renders, and how do TCP and UDP differ?",
    difficulty: "Medium",
    tips: [
      "Cover DNS lookup, TCP 3-way handshake, TLS handshake, HTTP request/response, and DOM rendering.",
      "Compare TCP reliability/ordering with UDP low-latency streaming.",
    ],
  },
  {
    id: "prep_tech_dsa_1",
    section: "Technical",
    topic: "Data Structures and Algorithms",
    question:
      "How does a Hash Map handle collisions internally, and when would you choose a Trie or Balanced BST instead?",
    difficulty: "Medium",
    tips: [
      "Discuss separate chaining vs open addressing and average O(1) vs worst-case O(n) lookup.",
      "Explain prefix search (Trie) and sorted range queries (BST).",
    ],
  },
  {
    id: "prep_tech_dsa_2",
    section: "Technical",
    topic: "Data Structures and Algorithms",
    question:
      "Explain the difference between Stack and Queue, and give a real engineering use case for each.",
    difficulty: "Easy",
    tips: [
      "Highlight LIFO (undo history, recursion call stack, DFS) vs FIFO (task queues, BFS, rate-limit buffers).",
    ],
  },
  {
    id: "prep_tech_sql_1",
    section: "Technical",
    topic: "SQL",
    question:
      "Explain INNER JOIN vs LEFT JOIN, and how B-Tree indexes speed up SELECT queries while affecting writes.",
    difficulty: "Easy",
    tips: [
      "Give a small two-table example showing unmatched rows becoming NULL in LEFT JOIN.",
      "Explain index lookup complexity vs write amplification on INSERT/UPDATE.",
    ],
  },
  {
    id: "prep_tech_proj_1",
    section: "Technical",
    topic: "Projects",
    question:
      "Walk me through the architecture of your most challenging project, a key technical trade-off you made, and how you debugged a tough issue.",
    difficulty: "Hard",
    tips: [
      "Cover system boundaries (frontend, API/state, persistence, edge cases).",
      "Explain why you chose a specific design and what you would improve at 10x scale.",
    ],
  },

  // Behavioral Interview
  {
    id: "prep_beh_team_1",
    section: "Behavioral",
    topic: "Teamwork",
    hrCategory: "Teamwork",
    question:
      "Describe a time you collaborated across different roles or skill levels to ship a deliverable on time.",
    difficulty: "Medium",
    tips: [
      "Use STAR: emphasize how you aligned expectations and unblocked teammates.",
      "Share the measurable team outcome.",
    ],
  },
  {
    id: "prep_beh_lead_1",
    section: "Behavioral",
    topic: "Leadership",
    hrCategory: "Leadership",
    question:
      "Tell me about a time you took ownership or stepped up to lead without being formally asked.",
    difficulty: "Medium",
    tips: [
      "Describe the gap or risk you spotted early.",
      "Show how you rallied peers and delivered results.",
    ],
  },
  {
    id: "prep_beh_prob_1",
    section: "Behavioral",
    topic: "Problem-solving",
    hrCategory: "Problem Solving",
    question:
      "Tell me about a complex bug or ambiguous problem you solved under a tight deadline.",
    difficulty: "Medium",
    tips: [
      "Walk through how you isolated root causes systematically rather than guessing.",
      "Explain what safeguard you added afterward.",
    ],
  },
  {
    id: "prep_beh_conf_1",
    section: "Behavioral",
    topic: "Conflict handling",
    hrCategory: "Conflict Resolution",
    question:
      "Describe a technical disagreement you had with a teammate. How did you resolve it constructively?",
    difficulty: "Hard",
    tips: [
      "Stay objective and respectful—never blame the teammate.",
      "Show how data, prototypes, or shared goals led to consensus.",
    ],
  },
  {
    id: "prep_beh_adap_1",
    section: "Behavioral",
    topic: "Adaptability",
    hrCategory: "Behavioral Questions",
    question:
      "Tell me about a time requirements changed mid-project or you had to learn an unfamiliar stack quickly.",
    difficulty: "Medium",
    tips: [
      "Outline how you broke down learning priorities and de-risked core deliverables.",
      "Highlight the final working outcome.",
    ],
  },
]
