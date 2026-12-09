export type SubjectCategoryType = "Technical" | "Aptitude" | "Soft Skills"

export interface PracticeRecommendation {
  label: string
  href: string
  detail: string
}

export interface PreparationSubject {
  id: string
  name: string
  type: SubjectCategoryType
  description: string
  primaryRoute?: string
}

export interface PreparationTopic {
  id: string
  subjectId: string
  name: string
  summary: string
  explanation: string
  importantConcepts: string[]
  practiceRecommendations: PracticeRecommendation[]
  relatedSkills: string[]
  relatedInterviewSection?: "Technical" | "HR" | "Behavioral"
}

export const PREPARATION_SUBJECTS: PreparationSubject[] = [
  {
    id: "dsa",
    name: "Data Structures & Algorithms",
    type: "Technical",
    description: "Arrays, strings, trees, graphs, recursion, and dynamic programming.",
    primaryRoute: "/coding",
  },
  {
    id: "prog-fundamentals",
    name: "Programming Fundamentals",
    type: "Technical",
    description: "Memory layout, complexity analysis, recursion, and language internals.",
  },
  {
    id: "oop",
    name: "OOP",
    type: "Technical",
    description: "Encapsulation, abstraction, inheritance, polymorphism, and SOLID design.",
  },
  {
    id: "dbms",
    name: "DBMS",
    type: "Technical",
    description: "Relational modeling, normalization, ACID transactions, and SQL indexing.",
  },
  {
    id: "os",
    name: "Operating Systems",
    type: "Technical",
    description: "Processes, threads, CPU scheduling, deadlocks, and virtual memory.",
  },
  {
    id: "cn",
    name: "Computer Networks",
    type: "Technical",
    description: "OSI/TCP-IP layers, TCP vs UDP, DNS resolution, HTTP/HTTPS, and TLS.",
  },
  {
    id: "aptitude",
    name: "Aptitude",
    type: "Aptitude",
    description: "Quantitative aptitude, logical reasoning, and verbal ability.",
    primaryRoute: "/aptitude",
  },
  {
    id: "tech-int",
    name: "Technical Interview Preparation",
    type: "Technical",
    description: "System design basics, API architecture, and project deep-dives.",
    primaryRoute: "/interviews",
  },
  {
    id: "hr-int",
    name: "HR Preparation",
    type: "Soft Skills",
    description: "Self-introduction, STAR behavioral stories, and company fit.",
    primaryRoute: "/interviews",
  },
]

export const PREPARATION_TOPICS: PreparationTopic[] = [
  // DSA
  {
    id: "dsa_arrays_hashing",
    subjectId: "dsa",
    name: "Arrays & Hashing",
    summary: "Prefix sums, sliding windows, two-sum hashing patterns, and frequency maps.",
    explanation:
      "Hashing turns O(n^2) pair and subarray lookups into O(n) average-time operations. Combine hash maps with prefix sums and sliding windows for contiguous subarray problems.",
    importantConcepts: [
      "Hash collisions: separate chaining vs open addressing",
      "Prefix sum + hash map for subarray sum equals K",
      "Fixed and variable sliding window invariants",
    ],
    practiceRecommendations: [
      {
        label: "Coding Practice: Arrays & Hashing",
        href: "/coding",
        detail: "Practice Two Sum and array problems in the workspace",
      },
      {
        label: "Interview Prep: DSA Questions",
        href: "/interviews",
        detail: "Rehearse explaining hash map collision trade-offs",
      },
    ],
    relatedSkills: ["DSA", "Java", "Python", "TypeScript", "JavaScript", "C++"],
    relatedInterviewSection: "Technical",
  },
  {
    id: "dsa_strings_stacks",
    subjectId: "dsa",
    name: "Strings, Stacks & Queues",
    summary: "Two pointers, monotonic stacks, parenthesis matching, and FIFO buffers.",
    explanation:
      "Stacks enforce LIFO order for nested structure validation and monotonic next-greater problems, while queues model FIFO breadth-first traversals and rate-limit buffers.",
    importantConcepts: [
      "Balanced parentheses and expression evaluation with stacks",
      "Monotonic stack for next greater element and span queries",
      "Circular queues and deque sliding window maximum",
    ],
    practiceRecommendations: [
      {
        label: "Coding Practice: Valid Parentheses",
        href: "/coding/valid-parentheses",
        detail: "Solve stack and string matching problems",
      },
      {
        label: "Interview Prep: Stack vs Queue",
        href: "/interviews",
        detail: "Review real-world stack and queue use cases",
      },
    ],
    relatedSkills: ["DSA", "Java", "Python", "JavaScript", "TypeScript"],
    relatedInterviewSection: "Technical",
  },
  {
    id: "dsa_trees_graphs",
    subjectId: "dsa",
    name: "Trees & Graphs",
    summary: "BFS, DFS, shortest paths, topological sort, and binary search trees.",
    explanation:
      "Use DFS for structural recursion, cycle detection, and topological ordering; use BFS for unweighted shortest paths and level-order traversal.",
    importantConcepts: [
      "BST inorder traversal produces sorted order",
      "Cycle detection in directed vs undirected graphs",
      "Dijkstra's algorithm vs BFS time complexity",
    ],
    practiceRecommendations: [
      {
        label: "Coding Practice: Trees & Graphs",
        href: "/coding",
        detail: "Filter Coding Practice by Trees or Graphs",
      },
    ],
    relatedSkills: ["DSA", "Java", "Python", "C++"],
    relatedInterviewSection: "Technical",
  },
  {
    id: "dsa_dp_greedy",
    subjectId: "dsa",
    name: "Dynamic Programming & Greedy",
    summary: "Memoization, tabulation, state transitions, and greedy choice proofs.",
    explanation:
      "Identify overlapping subproblems and optimal substructure before choosing top-down memoization or bottom-up tabulation. Verify greedy choices with counterexamples.",
    importantConcepts: [
      "1D vs 2D state definition and space optimization",
      "Knapsack, LCS, and Kadane's algorithm patterns",
      "Activity selection and interval scheduling greedy proofs",
    ],
    practiceRecommendations: [
      {
        label: "Coding Practice: Dynamic Programming",
        href: "/coding",
        detail: "Filter Coding Practice by Dynamic Programming or Greedy",
      },
    ],
    relatedSkills: ["DSA", "Python", "Java", "C++"],
    relatedInterviewSection: "Technical",
  },

  // Programming Fundamentals
  {
    id: "pf_memory_complexity",
    subjectId: "prog-fundamentals",
    name: "Memory Model & Complexity Analysis",
    summary: "Stack vs heap allocation, call-by-value vs reference, and Big-O bounds.",
    explanation:
      "Stack frames store local primitives and references per call; heap memory holds dynamically allocated objects managed by garbage collection or manual freeing.",
    importantConcepts: [
      "Time vs auxiliary space complexity across recursive calls",
      "Call-by-value of object references in Java, JS, and Python",
      "Amortized O(1) dynamic array resizing",
    ],
    practiceRecommendations: [
      {
        label: "Interview Prep: Programming Fundamentals",
        href: "/interviews",
        detail: "Practice explaining stack vs heap memory clearly",
      },
    ],
    relatedSkills: ["Java", "Python", "TypeScript", "JavaScript", "C++"],
    relatedInterviewSection: "Technical",
  },
  {
    id: "pf_recursion_closures",
    subjectId: "prog-fundamentals",
    name: "Recursion, Scope & Asynchronous Flow",
    summary: "Base cases, call-stack depth, lexical closures, and event loops.",
    explanation:
      "Every recursive solution needs a clear base case and shrinking state. In JavaScript/Node.js, understand how the microtask queue and event loop schedule async callbacks.",
    importantConcepts: [
      "Tail recursion vs iterative conversion",
      "Lexical scope and closures",
      "Promises, async/await, and microtask vs macrotask queues",
    ],
    practiceRecommendations: [
      {
        label: "Coding Practice: Recursion",
        href: "/coding",
        detail: "Apply recursion patterns in Coding Practice",
      },
    ],
    relatedSkills: ["JavaScript", "TypeScript", "Node.js", "React", "Next.js", "Python"],
    relatedInterviewSection: "Technical",
  },

  // OOP
  {
    id: "oop_pillars",
    subjectId: "oop",
    name: "Core OOP Pillars",
    summary: "Encapsulation, abstraction, inheritance, and runtime vs compile-time polymorphism.",
    explanation:
      "OOP groups state and behavior cleanly while hiding internal implementation details behind stable interfaces.",
    importantConcepts: [
      "Method overloading (compile-time) vs overriding (runtime)",
      "Abstract classes vs interfaces",
      "Access modifiers and encapsulation boundaries",
    ],
    practiceRecommendations: [
      {
        label: "Interview Prep: OOP",
        href: "/interviews",
        detail: "Answer OOP questions in the Interview Workspace",
      },
    ],
    relatedSkills: ["Java", "TypeScript", "Python", "Spring Boot", "C++"],
    relatedInterviewSection: "Technical",
  },
  {
    id: "oop_solid_composition",
    subjectId: "oop",
    name: "SOLID & Composition over Inheritance",
    summary: "Maintainable class design, dependency inversion, and avoiding fragile hierarchies.",
    explanation:
      "Prefer composing small single-purpose collaborators over deep inheritance trees so changing one behavior does not break subclasses.",
    importantConcepts: [
      "Single Responsibility & Open/Closed principles",
      "Dependency Inversion via repository/service interfaces",
      "Strategy and Factory patterns in practical services",
    ],
    practiceRecommendations: [
      {
        label: "Interview Prep: OOP Design",
        href: "/interviews",
        detail: "Practice explaining composition over inheritance",
      },
    ],
    relatedSkills: ["Java", "Spring Boot", "TypeScript", "Node.js", "Microservices"],
    relatedInterviewSection: "Technical",
  },

  // DBMS
  {
    id: "dbms_normalization_acid",
    subjectId: "dbms",
    name: "Normalization & ACID Transactions",
    summary: "1NF, 2NF, 3NF, BCNF, transaction isolation levels, and locking.",
    explanation:
      "Normalization eliminates update anomalies by separating repeating attributes; ACID guarantees reliable state transitions even during concurrent writes or crashes.",
    importantConcepts: [
      "Functional dependencies and 1NF → BCNF decomposition",
      "Atomicity, Consistency, Isolation, Durability",
      "Dirty reads, phantom reads, and isolation levels",
    ],
    practiceRecommendations: [
      {
        label: "Interview Prep: DBMS & ACID",
        href: "/interviews",
        detail: "Draft your ACID and normalization explanation",
      },
    ],
    relatedSkills: ["SQL", "PostgreSQL", "DBMS", "Java", "Spring Boot", "Node.js"],
    relatedInterviewSection: "Technical",
  },
  {
    id: "dbms_sql_indexing",
    subjectId: "dbms",
    name: "SQL Queries, Joins & Indexing",
    summary: "INNER/LEFT joins, GROUP BY aggregations, B-Tree indexes, and query plans.",
    explanation:
      "Indexes accelerate WHERE and JOIN lookups using balanced B-Tree structures while adding modest overhead on INSERT/UPDATE/DELETE operations.",
    importantConcepts: [
      "INNER JOIN vs LEFT JOIN vs FULL OUTER JOIN",
      "WHERE vs HAVING filtering order",
      "Composite index column order and cardinality",
    ],
    practiceRecommendations: [
      {
        label: "Interview Prep: SQL Questions",
        href: "/interviews",
        detail: "Practice SQL join & indexing questions",
      },
    ],
    relatedSkills: ["SQL", "PostgreSQL", "Power BI", "Tableau", "Pandas", "Data Analytics"],
    relatedInterviewSection: "Technical",
  },

  // Operating Systems
  {
    id: "os_processes_threads",
    subjectId: "os",
    name: "Processes, Threads & CPU Scheduling",
    summary: "Address spaces, context switching, FCFS, Round Robin, and synchronization.",
    explanation:
      "Processes run in isolated virtual address spaces, whereas threads within a process share heap and file descriptors—making thread communication faster but requiring locks.",
    importantConcepts: [
      "PCB vs TCB and context switch cost",
      "Preemptive vs non-preemptive scheduling algorithms",
      "Mutexes vs semaphores and race conditions",
    ],
    practiceRecommendations: [
      {
        label: "Interview Prep: Operating Systems",
        href: "/interviews",
        detail: "Review process vs thread interview answers",
      },
    ],
    relatedSkills: ["Operating Systems", "Java", "Go", "C++", "Docker"],
    relatedInterviewSection: "Technical",
  },
  {
    id: "os_deadlocks_memory",
    subjectId: "os",
    name: "Deadlocks & Virtual Memory",
    summary: "Coffman conditions, deadlock avoidance, paging, and page replacement.",
    explanation:
      "Deadlocks require all four Coffman conditions simultaneously; breaking any one prevents deadlock. Virtual memory decouples logical addresses from physical RAM via page tables and TLB.",
    importantConcepts: [
      "Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait",
      "Paging, page faults, and thrashing",
      "LRU vs FIFO page replacement",
    ],
    practiceRecommendations: [
      {
        label: "Interview Prep: Deadlocks",
        href: "/interviews",
        detail: "Practice explaining the four Coffman conditions",
      },
    ],
    relatedSkills: ["Operating Systems", "Docker", "Microservices"],
    relatedInterviewSection: "Technical",
  },

  // Computer Networks
  {
    id: "cn_tcp_udp_osi",
    subjectId: "cn",
    name: "OSI Model, TCP vs UDP",
    summary: "3-way handshake, flow/congestion control, and reliable vs low-latency transport.",
    explanation:
      "TCP provides ordered, reliable byte streams via SYN/SYN-ACK/ACK and retransmissions; UDP trades delivery guarantees for minimal latency in DNS, voice, and live streaming.",
    importantConcepts: [
      "7-layer OSI vs 4-layer TCP/IP mapping",
      "TCP 3-way handshake and graceful teardown",
      "Congestion control and sliding windows",
    ],
    practiceRecommendations: [
      {
        label: "Interview Prep: Computer Networks",
        href: "/interviews",
        detail: "Practice TCP vs UDP interview comparison",
      },
    ],
    relatedSkills: ["Computer Networks", "REST APIs", "Node.js", "FastAPI"],
    relatedInterviewSection: "Technical",
  },
  {
    id: "cn_http_dns_tls",
    subjectId: "cn",
    name: "HTTP/HTTPS, DNS & Web Lifecycle",
    summary: "URL-to-render lifecycle, DNS resolution, TLS handshake, status codes, and CORS.",
    explanation:
      "Tracing what happens when you type a URL tests networking, security, and browser fundamentals together: DNS lookup, TCP/TLS handshake, HTTP request, and browser rendering.",
    importantConcepts: [
      "HTTP methods, idempotency, and status codes (2xx, 3xx, 4xx, 5xx)",
      "TLS certificates and symmetric session key exchange",
      "Browser caching headers and CORS preflight",
    ],
    practiceRecommendations: [
      {
        label: "Interview Prep: URL Lifecycle",
        href: "/interviews",
        detail: "Draft your complete browser request lifecycle answer",
      },
    ],
    relatedSkills: ["React", "Next.js", "REST APIs", "Node.js", "Express", "FastAPI"],
    relatedInterviewSection: "Technical",
  },

  // Aptitude
  {
    id: "apt_quant",
    subjectId: "aptitude",
    name: "Quantitative Aptitude",
    summary: "Percentages, profit & loss, ratios, time & work, speed/distance, and probability.",
    explanation:
      "Focus on ratio equivalence, percentage-to-fraction shortcuts, and setting up clean equations for time, work, and speed problems.",
    importantConcepts: [
      "Fraction equivalents for common percentages",
      "Inverse proportion in Time & Work and Speed & Distance",
      "Permutation, combination, and conditional probability",
    ],
    practiceRecommendations: [
      {
        label: "Aptitude Practice: Quantitative",
        href: "/aptitude/practice?category=Quantitative%20Aptitude",
        detail: "Take a Quantitative Aptitude practice test",
      },
    ],
    relatedSkills: ["SQL", "Excel", "Data Analytics", "Python"],
  },
  {
    id: "apt_logical",
    subjectId: "aptitude",
    name: "Logical Reasoning",
    summary: "Number series, seating arrangements, syllogisms, blood relations, and puzzles.",
    explanation:
      "Draw quick constraint diagrams or Venn diagrams before evaluating conclusions so you never miss edge cases under timed pressure.",
    importantConcepts: [
      "Difference and ratio patterns in number series",
      "Venn diagram verification for syllogisms",
      "Linear and circular seating constraint elimination",
    ],
    practiceRecommendations: [
      {
        label: "Aptitude Practice: Logical Reasoning",
        href: "/aptitude/practice?category=Logical%20Reasoning",
        detail: "Practice timed logical reasoning questions",
      },
    ],
    relatedSkills: ["Data Analytics", "DSA"],
  },
  {
    id: "apt_verbal",
    subjectId: "aptitude",
    name: "Verbal Ability",
    summary: "Reading comprehension, grammar correction, sentence ordering, and vocabulary.",
    explanation:
      "Identify passage main ideas first, eliminate extreme choices, and verify subject-verb agreement and tense consistency in grammar items.",
    importantConcepts: [
      "Para-jumble opening and mandatory pair clues",
      "Modifier placement and subject-verb agreement",
      "Inference vs explicitly stated facts in RC",
    ],
    practiceRecommendations: [
      {
        label: "Aptitude Practice: Verbal Ability",
        href: "/aptitude/practice?category=Verbal%20Ability",
        detail: "Run a Verbal Ability session",
      },
    ],
    relatedSkills: ["UI/UX", "User Research"],
  },

  // Technical Interview Preparation
  {
    id: "tint_system_design",
    subjectId: "tech-int",
    name: "System Design Fundamentals",
    summary: "Load balancing, caching, database scaling, rate limiting, and async queues.",
    explanation:
      "Structure system design answers cleanly: clarify requirements and scale, sketch high-level APIs and data models, then address bottlenecks with caching, indexing, and queues.",
    importantConcepts: [
      "Horizontal vs vertical scaling and stateless services",
      "Redis caching strategies (cache-aside, TTL, invalidation)",
      "Async message queues and idempotent consumers",
    ],
    practiceRecommendations: [
      {
        label: "Interview Hub: Technical Practice",
        href: "/interviews",
        detail: "Practice technical interview rounds in Interview Hub",
      },
    ],
    relatedSkills: ["Microservices", "Redis", "Docker", "PostgreSQL", "Node.js", "Spring Boot"],
    relatedInterviewSection: "Technical",
  },
  {
    id: "tint_project_deep_dive",
    subjectId: "tech-int",
    name: "Project Deep-Dives & Trade-offs",
    summary: "Explaining architecture, state flow, edge cases, and debugging stories.",
    explanation:
      "Interviewers probe projects to verify real ownership: be ready to explain why you chose your stack, how data flows end-to-end, and one bug you diagnosed systematically.",
    importantConcepts: [
      "Architecture diagram walk-through in 2 minutes",
      "Trade-offs between alternatives you evaluated",
      "Measurable performance or reliability improvements",
    ],
    practiceRecommendations: [
      {
        label: "Interview Hub: Projects Question",
        href: "/interviews",
        detail: "Draft your project architecture walkthrough",
      },
      {
        label: "Resume Builder",
        href: "/resume",
        detail: "Ensure resume bullets match your spoken project story",
      },
    ],
    relatedSkills: ["React", "Next.js", "TypeScript", "Node.js", "Figma", "Design Systems"],
    relatedInterviewSection: "Technical",
  },

  // HR Preparation
  {
    id: "hr_intro_fit",
    subjectId: "hr-int",
    name: "Self-Introduction & Company Fit",
    summary: "60-second pitch, strengths/weaknesses, 'Why this company?', and 5-year goals.",
    explanation:
      "Use a concise Present → Past → Future arc for your introduction and tie company research directly to why you want the role.",
    importantConcepts: [
      "Present → Past → Future self-intro structure",
      "Pairing weaknesses with active improvement habits",
      "Connecting career goals to company product & engineering team",
    ],
    practiceRecommendations: [
      {
        label: "Interview Hub: HR Questions",
        href: "/interviews",
        detail: "Write and mark HR answers as Practiced",
      },
    ],
    relatedSkills: ["Teamwork", "Leadership", "UI/UX"],
    relatedInterviewSection: "HR",
  },
  {
    id: "hr_star_behavioral",
    subjectId: "hr-int",
    name: "STAR Behavioral & Conflict Stories",
    summary: "Teamwork, leadership, adaptability, tight deadlines, and constructive conflict.",
    explanation:
      "Prepare 4–5 versatile STAR stories (Situation, Task, Action, Result) you can adapt to teamwork, ownership, conflict, and failure prompts.",
    importantConcepts: [
      "60% focus on your concrete Action and Result",
      "Taking accountability without blaming teammates",
      "Quantifying impact or lessons learned",
    ],
    practiceRecommendations: [
      {
        label: "Interview Hub: Behavioral Section",
        href: "/interviews",
        detail: "Rehearse all 5 behavioral themes in Interview Hub",
      },
    ],
    relatedSkills: ["Teamwork", "Leadership", "Adaptability"],
    relatedInterviewSection: "Behavioral",
  },
]
