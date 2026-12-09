"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type {
  CalendarReminderRecord,
  CreateReminderInput,
  EventPriority,
  UpdateReminderInput,
} from "@/features/calendar/types/calendar"
import { Trash2, X } from "lucide-react"

interface ReminderModalProps {
  isOpen: boolean
  initialDate: string
  editingReminder: CalendarReminderRecord | null
  isSaving: boolean
  onClose: () => void
  onCreate: (input: CreateReminderInput) => Promise<boolean>
  onUpdate: (
    reminderId: string,
    patch: UpdateReminderInput
  ) => Promise<boolean>
  onDelete: (reminderId: string) => Promise<boolean>
}

export function ReminderModal({
  isOpen,
  initialDate,
  editingReminder,
  isSaving,
  onClose,
  onCreate,
  onUpdate,
  onDelete,
}: ReminderModalProps) {
  if (!isOpen) return null
  return (
    <ReminderModalBody
      key={
        editingReminder
          ? `${editingReminder.id}::${editingReminder.updatedAt}`
          : `new::${initialDate}`
      }
      initialDate={initialDate}
      editingReminder={editingReminder}
      isSaving={isSaving}
      onClose={onClose}
      onCreate={onCreate}
      onUpdate={onUpdate}
      onDelete={onDelete}
    />
  )
}

function ReminderModalBody({
  initialDate,
  editingReminder,
  isSaving,
  onClose,
  onCreate,
  onUpdate,
  onDelete,
}: Omit<ReminderModalProps, "isOpen">) {
  const [title, setTitle] = React.useState(editingReminder?.title ?? "")
  const [date, setDate] = React.useState(editingReminder?.date ?? initialDate)
  const [time, setTime] = React.useState(editingReminder?.time ?? "")
  const [priority, setPriority] = React.useState<EventPriority>(
    editingReminder?.priority ?? "Medium"
  )
  const [description, setDescription] = React.useState(
    editingReminder?.description ?? ""
  )
  const [completed, setCompleted] = React.useState(
    editingReminder?.completed ?? false
  )
  const [confirmDelete, setConfirmDelete] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    if (editingReminder) {
      const ok = await onUpdate(editingReminder.id, {
        title,
        date,
        time: time || undefined,
        description,
        priority,
        completed,
      })
      if (ok) onClose()
    } else {
      const ok = await onCreate({
        title,
        date,
        time: time || undefined,
        description,
        priority,
      })
      if (ok) onClose()
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={editingReminder ? "Edit Reminder" : "Add Reminder"}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-surface p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-bold text-foreground">
            {editingReminder ? "Edit Personal Reminder" : "Add Personal Reminder"}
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
            <Label htmlFor="rem_title">Reminder Title *</Label>
            <Input
              id="rem_title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Email updated portfolio link to recruiter"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="rem_date">Date *</Label>
              <Input
                id="rem_date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="rem_time">Time (Optional)</Label>
              <Input
                id="rem_time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="rem_priority">Priority</Label>
              <select
                id="rem_priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as EventPriority)}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            {editingReminder && (
              <div className="space-y-1.5">
                <Label htmlFor="rem_status">Status</Label>
                <select
                  id="rem_status"
                  value={completed ? "done" : "pending"}
                  onChange={(e) => setCompleted(e.target.value === "done")}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                >
                  <option value="pending">Pending</option>
                  <option value="done">Completed</option>
                </select>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="rem_desc">Description</Label>
            <textarea
              id="rem_desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional reminder details..."
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
            {editingReminder ? (
              confirmDelete ? (
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    disabled={isSaving}
                    onClick={() => {
                      void onDelete(editingReminder.id).then((ok) => {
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
                {editingReminder ? "Save Changes" : "Add Reminder"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
