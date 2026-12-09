"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type {
  CreateStudySessionInput,
  EventPriority,
  StudySessionRecord,
  StudySessionStatus,
  UpdateStudySessionInput,
} from "@/features/calendar/types/calendar"
import {
  PREPARATION_SUBJECTS,
  PREPARATION_TOPICS,
} from "@/features/preparation/data/preparationSyllabus"
import { Trash2, X } from "lucide-react"

interface StudySessionModalProps {
  isOpen: boolean
  initialDate: string
  editingSession: StudySessionRecord | null
  isSaving: boolean
  onClose: () => void
  onCreate: (input: CreateStudySessionInput) => Promise<boolean>
  onUpdate: (
    sessionId: string,
    patch: UpdateStudySessionInput
  ) => Promise<boolean>
  onDelete: (sessionId: string) => Promise<boolean>
}

export function StudySessionModal({
  isOpen,
  initialDate,
  editingSession,
  isSaving,
  onClose,
  onCreate,
  onUpdate,
  onDelete,
}: StudySessionModalProps) {
  if (!isOpen) return null
  return (
    <StudySessionModalBody
      key={editingSession ? `${editingSession.id}::${editingSession.updatedAt}` : `new::${initialDate}`}
      initialDate={initialDate}
      editingSession={editingSession}
      isSaving={isSaving}
      onClose={onClose}
      onCreate={onCreate}
      onUpdate={onUpdate}
      onDelete={onDelete}
    />
  )
}

function StudySessionModalBody({
  initialDate,
  editingSession,
  isSaving,
  onClose,
  onCreate,
  onUpdate,
  onDelete,
}: Omit<StudySessionModalProps, "isOpen">) {
  const [title, setTitle] = React.useState(editingSession?.title ?? "")
  const [subjectId, setSubjectId] = React.useState(
    editingSession?.subjectId ?? PREPARATION_SUBJECTS[0]?.id ?? ""
  )
  const [topicId, setTopicId] = React.useState(editingSession?.topicId ?? "")
  const [customSubject, setCustomSubject] = React.useState(
    editingSession?.subjectLabel ?? PREPARATION_SUBJECTS[0]?.name ?? "General Study"
  )
  const [date, setDate] = React.useState(editingSession?.date ?? initialDate)
  const [startTime, setStartTime] = React.useState(
    editingSession?.startTime ?? "18:00"
  )
  const [endTime, setEndTime] = React.useState(
    editingSession?.endTime ?? "19:00"
  )
  const [priority, setPriority] = React.useState<EventPriority>(
    editingSession?.priority ?? "Medium"
  )
  const [status, setStatus] = React.useState<StudySessionStatus>(
    editingSession?.status ?? "Planned"
  )
  const [description, setDescription] = React.useState(
    editingSession?.description ?? ""
  )
  const [confirmDelete, setConfirmDelete] = React.useState(false)

  const subjectTopics = React.useMemo(
    () => PREPARATION_TOPICS.filter((t) => t.subjectId === subjectId),
    [subjectId]
  )

  const handleSubjectChange = (nextSubjectId: string) => {
    setSubjectId(nextSubjectId)
    setTopicId("")
    const found = PREPARATION_SUBJECTS.find((s) => s.id === nextSubjectId)
    if (found) {
      setCustomSubject(found.name)
    }
  }

  const handleTopicChange = (nextTopicId: string) => {
    setTopicId(nextTopicId)
    const topic = PREPARATION_TOPICS.find((t) => t.id === nextTopicId)
    if (topic) {
      const sub = PREPARATION_SUBJECTS.find((s) => s.id === topic.subjectId)
      setCustomSubject(`${sub?.name ?? ""} — ${topic.name}`.trim())
      if (!title.trim()) {
        setTitle(`Study: ${topic.name}`)
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    if (editingSession) {
      const ok = await onUpdate(editingSession.id, {
        title,
        subjectId: subjectId || undefined,
        topicId: topicId || undefined,
        subjectLabel: customSubject,
        date,
        startTime,
        endTime,
        description,
        priority,
        status,
      })
      if (ok) onClose()
    } else {
      const ok = await onCreate({
        title,
        subjectId: subjectId || undefined,
        topicId: topicId || undefined,
        subjectLabel: customSubject,
        date,
        startTime,
        endTime,
        description,
        priority,
        status,
      })
      if (ok) onClose()
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={editingSession ? "Edit Study Session" : "Plan Study Session"}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-surface p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-bold text-foreground">
            {editingSession ? "Edit Study Session" : "Plan Study Session"}
          </h2>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:bg-secondary cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="study_title">Session Title *</Label>
            <Input
              id="study_title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Revise Trees & Graph BFS"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="study_subject">Preparation Subject</Label>
              <select
                id="study_subject"
                value={subjectId}
                onChange={(e) => handleSubjectChange(e.target.value)}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
              >
                <option value="">Custom / Other</option>
                {PREPARATION_SUBJECTS.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="study_topic">Topic (Optional)</Label>
              <select
                id="study_topic"
                value={topicId}
                onChange={(e) => handleTopicChange(e.target.value)}
                disabled={subjectTopics.length === 0}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground disabled:opacity-50"
              >
                <option value="">All / General Topic</option>
                {subjectTopics.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!subjectId && (
            <div className="space-y-1.5">
              <Label htmlFor="study_custom_sub">Subject / Topic Label</Label>
              <Input
                id="study_custom_sub"
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value)}
                placeholder="e.g., System Design Notes"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="study_date">Date *</Label>
              <Input
                id="study_date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="study_start">Start Time *</Label>
              <Input
                id="study_start"
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="study_end">End Time *</Label>
              <Input
                id="study_end"
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="study_priority">Priority</Label>
              <select
                id="study_priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as EventPriority)}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="study_status">Status</Label>
              <select
                id="study_status"
                value={status}
                onChange={(e) => setStatus(e.target.value as StudySessionStatus)}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
              >
                <option value="Planned">Planned</option>
                <option value="Completed">Completed</option>
                <option value="Skipped">Skipped</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="study_desc">Notes / Goals</Label>
            <textarea
              id="study_desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What problems or concepts will you cover in this block?"
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
            {editingSession ? (
              confirmDelete ? (
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    disabled={isSaving}
                    onClick={() => {
                      void onDelete(editingSession.id).then((ok) => {
                        if (ok) onClose()
                      })
                    }}
                  >
                    Confirm Delete
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmDelete(false)}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-error hover:text-error hover:bg-error/10"
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              )
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSaving}>
                {editingSession ? "Save Changes" : "Schedule Session"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
