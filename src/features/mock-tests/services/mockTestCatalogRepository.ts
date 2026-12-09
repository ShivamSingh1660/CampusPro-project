import type { MockTestDifficulty } from "@/features/analytics/types/analytics"
import type {
  MockTestCategoryDefinition,
  MockTestCategoryId,
  MockTestQuestion,
} from "@/features/mock-tests/types/mockTest"
import { MOCK_APTITUDE_QUESTIONS } from "@/lib/mock-aptitude"

export interface MockTestCatalogRepository {
  getCategories(): Promise<MockTestCategoryDefinition[]>
  getQuestionsForConfig(
    category: MockTestCategoryId,
    difficulty: MockTestDifficulty
  ): Promise<MockTestQuestion[]>
  getQuestionsByIds(ids: number[]): Promise<MockTestQuestion[]>
}

/**
 * Deterministic difficulty mapping for the existing 20 MOCK_APTITUDE_QUESTIONS
 * so difficulty filtering & analytics work strictly from real existing questions
 * without fabricating any questions.
 */
const QUESTION_DIFFICULTY_MAP: Record<number, Exclude<MockTestDifficulty, "Mixed">> = {
  1: "Easy",
  2: "Medium",
  3: "Medium",
  4: "Easy",
  5: "Easy",
  6: "Medium",
  7: "Medium",
  8: "Easy",
  9: "Easy",
  10: "Hard",
  11: "Medium",
  12: "Hard",
  13: "Easy",
  14: "Easy",
  15: "Easy",
  16: "Medium",
  17: "Medium",
  18: "Medium",
  19: "Easy",
  20: "Hard",
}

const CATALOG_QUESTIONS: MockTestQuestion[] = MOCK_APTITUDE_QUESTIONS.map((q) => ({
  ...q,
  difficulty: QUESTION_DIFFICULTY_MAP[q.id] ?? "Medium",
}))

const CATEGORY_METADATA: Array<{
  id: MockTestCategoryId
  description: string
  studyRoute?: string
}> = [
  {
    id: "Mixed Placement Assessment",
    description:
      "Timed multi-section assessment combining Quantitative, Logical, and Verbal questions.",
  },
  {
    id: "Quantitative Aptitude",
    description:
      "Percentages, profit & loss, ratios, time & work, speed/distance, probability, and combinatorics.",
  },
  {
    id: "Logical Reasoning",
    description:
      "Number series, coding-decoding, blood relations, directions, and syllogisms.",
  },
  {
    id: "Verbal Ability",
    description:
      "Sentence correction, synonyms, antonyms, para-jumbles, and vocabulary.",
  },
  {
    id: "Programming Fundamentals",
    description: "Memory model, complexity bounds, recursion, and control flow.",
    studyRoute: "/preparation/prog-fundamentals",
  },
  {
    id: "OOP",
    description: "Classes, inheritance, polymorphism, abstraction, and SOLID design.",
    studyRoute: "/preparation/oop",
  },
  {
    id: "DBMS",
    description: "Normalization, ACID transactions, SQL joins, and indexing.",
    studyRoute: "/preparation/dbms",
  },
  {
    id: "Operating Systems",
    description: "Processes, threads, scheduling, deadlocks, and virtual memory.",
    studyRoute: "/preparation/os",
  },
  {
    id: "Computer Networks",
    description: "OSI/TCP-IP, TCP vs UDP, HTTP/HTTPS, and DNS resolution.",
    studyRoute: "/preparation/cn",
  },
  {
    id: "Data Structures and Algorithms",
    description: "Arrays, hashing, stacks, queues, trees, graphs, and dynamic programming.",
    studyRoute: "/coding",
  },
]

function filterCatalog(
  category: MockTestCategoryId,
  difficulty: MockTestDifficulty
): MockTestQuestion[] {
  let pool: MockTestQuestion[] = []
  if (category === "Mixed Placement Assessment") {
    pool = CATALOG_QUESTIONS
  } else if (
    category === "Quantitative Aptitude" ||
    category === "Logical Reasoning" ||
    category === "Verbal Ability"
  ) {
    pool = CATALOG_QUESTIONS.filter((q) => q.category === category)
  } else {
    // CS / Technical MCQ banks are not present in the existing codebase yet
    pool = []
  }

  if (difficulty === "Mixed") return pool
  return pool.filter((q) => q.difficulty === difficulty)
}

export class LocalMockTestCatalogRepository implements MockTestCatalogRepository {
  async getCategories(): Promise<MockTestCategoryDefinition[]> {
    return CATEGORY_METADATA.map((meta) => {
      const allInCat = filterCatalog(meta.id, "Mixed")
      const diffs: MockTestDifficulty[] = []
      if (allInCat.length > 0) {
        diffs.push("Mixed")
        for (const d of ["Easy", "Medium", "Hard"] as const) {
          if (allInCat.some((q) => q.difficulty === d)) {
            diffs.push(d)
          }
        }
      }

      return {
        id: meta.id,
        name: meta.id,
        description: meta.description,
        availableQuestionCount: allInCat.length,
        supportedDifficulties: diffs,
        limitationNote:
          allInCat.length === 0
            ? "No MCQ question bank exists for this CS category yet. Study concepts in Preparation Hub or practice code in Coding Practice."
            : allInCat.length < 10
            ? `Currently ${allInCat.length} verified questions available in the question bank.`
            : undefined,
        studyRoute: meta.studyRoute,
      }
    })
  }

  async getQuestionsForConfig(
    category: MockTestCategoryId,
    difficulty: MockTestDifficulty
  ): Promise<MockTestQuestion[]> {
    return filterCatalog(category, difficulty)
  }

  async getQuestionsByIds(ids: number[]): Promise<MockTestQuestion[]> {
    const byId = new Map(CATALOG_QUESTIONS.map((q) => [q.id, q]))
    return ids
      .map((id) => byId.get(id))
      .filter((q): q is MockTestQuestion => Boolean(q))
  }
}

export const mockTestCatalogRepository: MockTestCatalogRepository =
  new LocalMockTestCatalogRepository()
