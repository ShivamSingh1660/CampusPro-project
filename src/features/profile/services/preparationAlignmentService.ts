import { INTERVIEW_PREP_QUESTIONS } from "@/features/interviews/data/interviewQuestions"
import { interviewPracticeRepository } from "@/features/interviews/services/interviewPracticeRepository"
import { PREPARATION_TOPICS } from "@/features/preparation/data/preparationSyllabus"
import { getRecommendedTopicsForSkills } from "@/features/preparation/utils/preparationCalculations"
import type { ProfileSkill } from "@/features/profile/types/profile"
import { MOCK_PROBLEMS } from "@/lib/mock-problems"

export interface SkillPrepAlignment {
  skill: ProfileSkill
  relatedModules: Array<{
    moduleName: string
    href: string
    detail: string
  }>
}

export interface PreparationAlignmentSummary {
  alignments: SkillPrepAlignment[]
  skillsToImproveCount: number
  interviewPracticedCount: number
  interviewNeedsImprovementCount: number
  totalInterviewQuestions: number
}

const CODING_TOPIC_KEYWORDS = [
  "dsa",
  "array",
  "string",
  "tree",
  "graph",
  "dynamic programming",
  "hash",
  "stack",
  "queue",
  "python",
  "java",
  "javascript",
  "typescript",
  "c++",
]

const CORE_CS_KEYWORDS = [
  "dbms",
  "sql",
  "operating system",
  "os",
  "network",
  "oop",
  "node",
  "react",
  "next",
]

export async function getPreparationAlignmentForSkills(
  skills: ProfileSkill[],
  userId: string
): Promise<PreparationAlignmentSummary> {
  const practiceRecords = await interviewPracticeRepository.getAllByUser(userId)
  const practicedCount = practiceRecords.filter((r) => r.status === "Practiced").length
  const needsImprovementCount = practiceRecords.filter(
    (r) => r.status === "Needs Improvement"
  ).length

  const alignments: SkillPrepAlignment[] = skills.map((skill) => {
    const lower = skill.name.toLowerCase()
    const relatedModules: SkillPrepAlignment["relatedModules"] = []

    const matchingQuestions = INTERVIEW_PREP_QUESTIONS.filter(
      (q) =>
        q.topic.toLowerCase().includes(lower) ||
        q.question.toLowerCase().includes(lower) ||
        (lower === "soft skill" && q.section === "Behavioral") ||
        (skill.category === "Soft Skill" && q.section === "Behavioral")
    )
    if (matchingQuestions.length > 0) {
      relatedModules.push({
        moduleName: "Interview Hub",
        href: "/interviews",
        detail: `${matchingQuestions.length} related question${
          matchingQuestions.length === 1 ? "" : "s"
        }`,
      })
    }

    const isCodingSkill = CODING_TOPIC_KEYWORDS.some((kw) => lower.includes(kw))
    if (isCodingSkill) {
      const matchingProblems = MOCK_PROBLEMS.filter((p) =>
        p.topics.some((t) => t.toLowerCase().includes(lower))
      )
      relatedModules.push({
        moduleName: "Coding Practice",
        href: "/coding",
        detail:
          matchingProblems.length > 0
            ? `${matchingProblems.length} matching problem${
                matchingProblems.length === 1 ? "" : "s"
              }`
            : `${MOCK_PROBLEMS.length} DSA problems`,
      })
    }

    const matchingPrepTopics = getRecommendedTopicsForSkills(PREPARATION_TOPICS, [
      skill.name,
    ])
    if (matchingPrepTopics.length > 0) {
      const firstTopic = matchingPrepTopics[0]
      relatedModules.push({
        moduleName: "Preparation Hub",
        href: `/preparation/${firstTopic.subjectId}`,
        detail: `${matchingPrepTopics.length} matching topic${
          matchingPrepTopics.length === 1 ? "" : "s"
        }`,
      })
    } else if (CORE_CS_KEYWORDS.some((kw) => lower.includes(kw))) {
      relatedModules.push({
        moduleName: "Preparation Hub",
        href: "/preparation",
        detail: "Core CS & technical tracks",
      })
    }

    return {
      skill,
      relatedModules,
    }
  })

  return {
    alignments,
    skillsToImproveCount: skills.filter((s) => Boolean(s.wantToImprove)).length,
    interviewPracticedCount: practicedCount,
    interviewNeedsImprovementCount: needsImprovementCount,
    totalInterviewQuestions: INTERVIEW_PREP_QUESTIONS.length,
  }
}
