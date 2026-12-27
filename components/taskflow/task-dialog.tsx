"use client"

import { useEffect, useRef, useState } from "react"
import { CalendarDays, X } from "lucide-react"
import type { Task, TaskCategory, TaskPriority } from "./types"

type TaskDialogProps = {
  open: boolean
  onClose: () => void
  onAdd: (task: Omit<Task, "id" | "createdAt" | "completed" | "completedAt">) => void
  tasks: Task[]
}

export function TaskDialog({ open, onClose, onAdd, tasks }: TaskDialogProps) {
  const titleRef = useRef<HTMLInputElement>(null)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [category, setCategory] = useState<TaskCategory>("Personal")
  const [priority, setPriority] = useState<TaskPriority>("Medium")
  const [dueDate, setDueDate] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    if (!open) return
    const timeout = window.setTimeout(() => titleRef.current?.focus(), 40)
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleKey)
    return () => {
      window.clearTimeout(timeout)
      window.removeEventListener("keydown", handleKey)
    }
  }, [open, onClose])

  if (!open) return null

  function submitTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanTitle = title.trim()
    if (!cleanTitle) {
      setError("Give your task a name to get started.")
      titleRef.current?.focus()
      return
    }
    if (tasks.some((task) => task.title.toLocaleLowerCase() === cleanTitle.toLocaleLowerCase())) {
      setError("A task with that name already exists. Try a different title.")
      titleRef.current?.focus()
      return
    }
    onAdd({ title: cleanTitle, description: description.trim(), category, priority, dueDate })
    setTitle("")
    setDescription("")
    setCategory("Personal")
    setPriority("Medium")
    setDueDate("")
    setError("")
  }

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section aria-labelledby="task-dialog-title" aria-modal="true" className="task-dialog" role="dialog">
        <div className="dialog-heading">
          <div>
            <span className="eyebrow">MAKE IT HAPPEN</span>
            <h2 id="task-dialog-title">Add a new task</h2>
            <p>Small steps make a big difference.</p>
          </div>
          <button aria-label="Close dialog" className="icon-button dialog-close" onClick={onClose} type="button"><X size={18} /></button>
        </div>
        <form className="task-form" onSubmit={submitTask}>
          <label className="form-field">
            <span>Task name <b aria-hidden="true">*</b></span>
            <input ref={titleRef} aria-invalid={!!error} maxLength={100} onChange={(event) => { setTitle(event.target.value); setError("") }} placeholder="e.g. Prepare project presentation" value={title} />
            {error && <span className="field-error" role="alert">{error}</span>}
          </label>
          <label className="form-field">
            <span>Description <small>Optional</small></span>
            <textarea maxLength={240} onChange={(event) => setDescription(event.target.value)} placeholder="Add a little more detail..." rows={3} value={description} />
          </label>
          <div className="form-grid">
            <label className="form-field">
              <span>Category</span>
              <select onChange={(event) => setCategory(event.target.value as TaskCategory)} value={category}>
                <option>Personal</option><option>Study</option><option>Work</option><option>Projects</option>
              </select>
            </label>
            <label className="form-field">
              <span>Priority</span>
              <select onChange={(event) => setPriority(event.target.value as TaskPriority)} value={priority}>
                <option>Low</option><option>Medium</option><option>High</option>
              </select>
            </label>
          </div>
          <label className="form-field">
            <span>Due date <small>Optional</small></span>
            <div className="date-field"><input aria-label="Due date" onChange={(event) => setDueDate(event.target.value)} type="date" value={dueDate} /><CalendarDays aria-hidden="true" size={16} /></div>
          </label>
          <div className="dialog-actions">
            <button className="button button-quiet" onClick={onClose} type="button">Cancel</button>
            <button className="button button-primary" type="submit">Create task <span aria-hidden="true">↗</span></button>
          </div>
        </form>
      </section>
    </div>
  )
}
