import type {
  CommunicationExerciseDefinition,
  SelfIntroSectionKey,
} from "@/features/communication/types/communication"

export const SELF_INTRO_SECTIONS_META: Array<{
  key: SelfIntroSectionKey
  label: string
  placeholder: string
  structureHint: string
}> = [
  {
    key: "greetingAndName",
    label: "Greeting and name",
    placeholder: "e.g., Hello, I am [Your Name], a final-year student based in [City].",
    structureHint:
      "Start with a polite greeting, your full name, and your current academic/career headline.",
  },
  {
    key: "education",
    label: "Education",
    placeholder:
      "e.g., I am pursuing my [Degree] in [Branch] at [College/University], graduating in [Year].",
    structureHint:
      "State your degree, specialization, institution, and relevant coursework or academic focus.",
  },
  {
    key: "technicalSkills",
    label: "Technical skills",
    placeholder:
      "e.g., My core technical stack includes [Languages, Frameworks, Tools, Databases].",
    structureHint:
      "Highlight 3–5 primary skills most relevant to the target role rather than listing every tool.",
  },
  {
    key: "projectsAndAchievements",
    label: "Projects and achievements",
    placeholder:
      "e.g., Recently I built [Project Name], where I implemented [Feature] and achieved [Measurable Result].",
    structureHint:
      "Pick 1–2 concrete projects or achievements and focus on what you built and the outcome.",
  },
  {
    key: "strengths",
    label: "Strengths",
    placeholder:
      "e.g., One of my key strengths is [Structured Problem Solving / Ownership / Cross-team Communication]...",
    structureHint:
      "Connect one personal strength to how you collaborate or deliver work under deadlines.",
  },
  {
    key: "careerObjective",
    label: "Career objective",
    placeholder:
      "e.g., I am looking for a [Target Role] opportunity where I can contribute to [Area] and grow as an engineer.",
    structureHint:
      "Close with why you are excited about this role and how you want to add value.",
  },
]

export const SELF_INTRO_SAMPLE_STRUCTURE = [
  "1. Greeting & Headline: \"Good morning, I'm [Name], a [Year/Semester] [Degree] student specializing in [Branch].\"",
  "2. Education Context: \"At [College], my coursework and self-study have centered on [Core Subjects].\"",
  "3. Core Technical Skills: \"I work primarily with [2–4 Core Technologies].\"",
  "4. Projects & Impact: \"For instance, I built [Project Name] to solve [Problem], using [Tech] to achieve [Concrete Outcome].\"",
  "5. Key Strength: \"Teammates often rely on me for [Strength] when debugging or coordinating deliverables.\"",
  "6. Career Objective: \"I'm excited to join a team in a [Target Role] role where I can ship reliable software and learn from experienced engineers.\"",
]

export const COMMUNICATION_EXERCISES: CommunicationExerciseDefinition[] = [
  {
    id: "comm_ex_project_simple",
    title: "Explain your project in simple English",
    targetDurationLabel: "60–90 sec spoken",
    prompt:
      "Explain one of your real projects to a non-technical recruiter or friend without relying on jargon. Cover what problem it solves, who uses it, and your contribution.",
    guidance: [
      "Avoid acronyms without context—start with the user problem first.",
      "Keep sentences short and jargon-free.",
      "End with one tangible outcome or lesson learned.",
    ],
  },
  {
    id: "comm_ex_tech_concept",
    title: "Describe a technical concept",
    targetDurationLabel: "60–90 sec spoken",
    prompt:
      "Pick a core concept (such as REST APIs, Database Indexing, Recursion, or TCP vs UDP) and explain how it works using an everyday analogy plus a real engineering trade-off.",
    guidance: [
      "Define the concept in one plain sentence before diving into details.",
      "Use one clear real-world analogy.",
      "State when an engineer would choose it and what trade-off applies.",
    ],
  },
  {
    id: "comm_ex_one_min_intro",
    title: "Give a one-minute self-introduction",
    targetDurationLabel: "60 sec timed draft",
    prompt:
      "Condense your background, key technical strengths, top project, and target role into roughly 130–150 words so it fits cleanly inside a 1-minute opener.",
    guidance: [
      "Aim for 120–150 words (roughly 1 minute at a steady speaking pace).",
      "Skip childhood history; stay focused on relevant education, skills, and projects.",
    ],
  },
  {
    id: "comm_ex_problem_solved",
    title: "Explain a problem you solved",
    targetDurationLabel: "90–120 sec STAR",
    prompt:
      "Write out a crisp explanation of a bug, bottleneck, or design challenge you solved using Situation → Task → Action → Result.",
    guidance: [
      "Spend only ~20% on setup (Situation/Task) and ~60% on the Actions you took.",
      "Close with the measurable Result or safeguard you added.",
    ],
  },
  {
    id: "comm_ex_behavioral",
    title: "Answer a behavioral interview question",
    targetDurationLabel: "90–120 sec STAR",
    prompt:
      "Respond to: \"Tell me about a time you handled constructive feedback or disagreement in a team project while keeping the deliverable on schedule.\"",
    guidance: [
      "Focus on listening, objective trade-offs, and team goals rather than blaming anyone.",
      "Highlight what changed in your collaboration habits afterward.",
    ],
  },
]
