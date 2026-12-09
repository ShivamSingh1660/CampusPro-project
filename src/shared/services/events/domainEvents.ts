/**
 * Lightweight domain event bus for cross-module communication
 * (e.g., Jobs -> Application Tracker, Jobs -> Dashboard, Saved Jobs sync).
 */

export interface DomainEventMap {
  "applications:changed": { userId: string; jobId: string; applicationId: string }
  "savedJobs:changed": { userId: string; jobId: string; isSaved: boolean }
  "jobs:viewed": { userId: string; jobId: string }
  "interviews:practiceChanged": { userId: string; questionId: string }
  "interviews:checklistChanged": { userId: string; applicationId: string }
  "profile:changed": { userId: string }
  "coding:changed": { userId: string; problemId: number }
  "aptitude:changed": { userId: string; sessionId: string }
  "preparation:changed": { userId: string }
  "mockTest:submitted": { userId: string; sessionId: string }
  "mockTest:sessionChanged": { userId: string }
  "communication:changed": { userId: string }
  "companies:changed": { userId: string; companyId: string }
  "studySessions:changed": { userId: string; sessionId: string }
  "reminders:changed": { userId: string; reminderId: string }
  "settings:changed": { userId: string }
}

export type DomainEventName = keyof DomainEventMap
type DomainEventListener<K extends DomainEventName> = (payload: DomainEventMap[K]) => void

class DomainEventBus {
  private listeners = new Map<DomainEventName, Set<DomainEventListener<never>>>()

  emit<K extends DomainEventName>(event: K, payload: DomainEventMap[K]): void {
    const handlers = this.listeners.get(event)
    if (handlers) {
      handlers.forEach((handler) => {
        try {
          ;(handler as DomainEventListener<K>)(payload)
        } catch (err) {
          console.error(`DomainEventBus handler error for "${event}":`, err)
        }
      })
    }

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(`campuspro:${event}`, { detail: payload }))
    }
  }

  subscribe<K extends DomainEventName>(
    event: K,
    listener: DomainEventListener<K>
  ): () => void {
    let handlers = this.listeners.get(event)
    if (!handlers) {
      handlers = new Set()
      this.listeners.set(event, handlers)
    }

    handlers.add(listener as DomainEventListener<never>)

    return () => {
      handlers?.delete(listener as DomainEventListener<never>)
    }
  }
}

export const domainEvents = new DomainEventBus()
