import { COMMUNICATION_EXERCISES } from "@/features/communication/data/communicationExercises"
import type {
  CommunicationExerciseRecord,
  CommunicationWorkspaceRecord,
  SelfIntroSections,
} from "@/features/communication/types/communication"
import { domainEvents } from "@/shared/services/events/domainEvents"
import {
  STORAGE_KEYS,
  versionedStorage,
} from "@/shared/services/storage/versionedStorage"
import { createStableId } from "@/shared/utils/formatters"

export interface CommunicationRepository {
  getByUser(userId: string): Promise<CommunicationWorkspaceRecord>
  saveSelfIntroduction(
    userId: string,
    sections: SelfIntroSections
  ): Promise<CommunicationWorkspaceRecord>
  saveExercise(
    userId: string,
    input: { exerciseId: string; responseDraft: string; completed: boolean }
  ): Promise<CommunicationWorkspaceRecord>
}

const COMMUNICATION_STORAGE_VERSION = 1
const VALID_EXERCISE_IDS = new Set(COMMUNICATION_EXERCISES.map((ex) => ex.id))

export function createEmptySelfIntroSections(): SelfIntroSections {
  return {
    greetingAndName: "",
    education: "",
    technicalSkills: "",
    projectsAndAchievements: "",
    strengths: "",
    careerObjective: "",
  }
}

export function createEmptyWorkspace(userId: string): CommunicationWorkspaceRecord {
  const now = new Date().toISOString()
  return {
    userId,
    selfIntro: {
      sections: createEmptySelfIntroSections(),
      updatedAt: now,
    },
    exercises: [],
    updatedAt: now,
  }
}

function isValidSections(raw: unknown): raw is SelfIntroSections {
  if (typeof raw !== "object" || raw === null) return false
  const r = raw as Record<string, unknown>
  return (
    typeof r.greetingAndName === "string" &&
    typeof r.education === "string" &&
    typeof r.technicalSkills === "string" &&
    typeof r.projectsAndAchievements === "string" &&
    typeof r.strengths === "string" &&
    typeof r.careerObjective === "string"
  )
}

function isValidExerciseRecord(raw: unknown): raw is CommunicationExerciseRecord {
  if (typeof raw !== "object" || raw === null) return false
  const r = raw as Record<string, unknown>
  return (
    typeof r.id === "string" &&
    r.id.length > 0 &&
    typeof r.exerciseId === "string" &&
    VALID_EXERCISE_IDS.has(r.exerciseId) &&
    typeof r.responseDraft === "string" &&
    typeof r.completed === "boolean" &&
    typeof r.updatedAt === "string" &&
    (r.completedAt === undefined || typeof r.completedAt === "string")
  )
}

function isValidWorkspaceRecord(raw: unknown): raw is CommunicationWorkspaceRecord {
  if (typeof raw !== "object" || raw === null) return false
  const r = raw as Record<string, unknown>
  if (typeof r.userId !== "string" || r.userId.length === 0) return false
  if (typeof r.updatedAt !== "string") return false
  if (typeof r.selfIntro !== "object" || r.selfIntro === null) return false
  const intro = r.selfIntro as Record<string, unknown>
  if (!isValidSections(intro.sections) || typeof intro.updatedAt !== "string") {
    return false
  }
  if (!Array.isArray(r.exercises)) return false
  return true
}

function validateWorkspaces(raw: unknown): CommunicationWorkspaceRecord[] | null {
  if (!Array.isArray(raw)) return null
  const seenUsers = new Set<string>()
  const valid: CommunicationWorkspaceRecord[] = []
  for (const item of raw) {
    if (!isValidWorkspaceRecord(item)) continue
    if (seenUsers.has(item.userId)) continue
    seenUsers.add(item.userId)
    const seenExercises = new Set<string>()
    const cleanedExercises: CommunicationExerciseRecord[] = []
    for (const ex of item.exercises) {
      if (!isValidExerciseRecord(ex)) continue
      if (seenExercises.has(ex.exerciseId)) continue
      seenExercises.add(ex.exerciseId)
      cleanedExercises.push(ex)
    }
    valid.push({
      ...item,
      exercises: cleanedExercises,
    })
  }
  return valid
}

export class LocalCommunicationRepository implements CommunicationRepository {
  private readAll(): CommunicationWorkspaceRecord[] {
    return versionedStorage.read<CommunicationWorkspaceRecord[]>(
      STORAGE_KEYS.COMMUNICATION_WORKSPACE,
      COMMUNICATION_STORAGE_VERSION,
      validateWorkspaces,
      []
    ).data
  }

  private writeAll(records: CommunicationWorkspaceRecord[]): void {
    const res = versionedStorage.write(
      STORAGE_KEYS.COMMUNICATION_WORKSPACE,
      COMMUNICATION_STORAGE_VERSION,
      records
    )
    if (!res.ok) {
      throw new Error(res.error || "Failed to persist communication workspace.")
    }
  }

  async getByUser(userId: string): Promise<CommunicationWorkspaceRecord> {
    const existing = this.readAll().find((item) => item.userId === userId)
    return existing ?? createEmptyWorkspace(userId)
  }

  async saveSelfIntroduction(
    userId: string,
    sections: SelfIntroSections
  ): Promise<CommunicationWorkspaceRecord> {
    const all = this.readAll()
    const current = all.find((item) => item.userId === userId) ?? createEmptyWorkspace(userId)
    const now = new Date().toISOString()

    const updated: CommunicationWorkspaceRecord = {
      ...current,
      selfIntro: {
        sections: { ...sections },
        updatedAt: now,
      },
      updatedAt: now,
    }

    const exists = all.some((item) => item.userId === userId)
    const nextList = exists
      ? all.map((item) => (item.userId === userId ? updated : item))
      : [updated, ...all]

    this.writeAll(nextList)
    domainEvents.emit("communication:changed", { userId })
    return updated
  }

  async saveExercise(
    userId: string,
    input: { exerciseId: string; responseDraft: string; completed: boolean }
  ): Promise<CommunicationWorkspaceRecord> {
    if (!VALID_EXERCISE_IDS.has(input.exerciseId)) {
      throw new Error(`Unknown communication exercise: ${input.exerciseId}`)
    }

    const all = this.readAll()
    const current = all.find((item) => item.userId === userId) ?? createEmptyWorkspace(userId)
    const now = new Date().toISOString()

    const existingEx = current.exercises.find(
      (ex) => ex.exerciseId === input.exerciseId
    )
    const nextExercise: CommunicationExerciseRecord = existingEx
      ? {
          ...existingEx,
          responseDraft: input.responseDraft,
          completed: input.completed,
          completedAt: input.completed
            ? existingEx.completedAt ?? now
            : undefined,
          updatedAt: now,
        }
      : {
          id: createStableId("commex"),
          exerciseId: input.exerciseId,
          responseDraft: input.responseDraft,
          completed: input.completed,
          completedAt: input.completed ? now : undefined,
          updatedAt: now,
        }

    const nextExercises = existingEx
      ? current.exercises.map((ex) =>
          ex.exerciseId === input.exerciseId ? nextExercise : ex
        )
      : [nextExercise, ...current.exercises]

    const updated: CommunicationWorkspaceRecord = {
      ...current,
      exercises: nextExercises,
      updatedAt: now,
    }

    const exists = all.some((item) => item.userId === userId)
    const nextList = exists
      ? all.map((item) => (item.userId === userId ? updated : item))
      : [updated, ...all]

    this.writeAll(nextList)
    domainEvents.emit("communication:changed", { userId })
    return updated
  }
}

export const communicationRepository: CommunicationRepository =
  new LocalCommunicationRepository()
