export type TaskCategory = "Personal" | "Study" | "Work" | "Projects"
export type TaskPriority = "Low" | "Medium" | "High"
export type TaskFilter = "all" | "active" | "completed"

export type Task = {
  id: string
  title: string
  description: string
  category: TaskCategory
  priority: TaskPriority
  dueDate: string
  completed: boolean
  createdAt: string
  completedAt?: string
}

export type ActivityEntry = {
  id: string
  label: string
  detail: string
  createdAt: string
  kind: "added" | "completed" | "reopened"
}
