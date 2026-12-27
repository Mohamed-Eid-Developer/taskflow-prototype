"use client"

import { CalendarDays, Check, ChevronDown, Circle, Search, SlidersHorizontal } from "lucide-react"
import type { Task, TaskFilter } from "./types"

const filters: { key: TaskFilter; label: string }[] = [
  { key: "all", label: "All tasks" },
  { key: "active", label: "In progress" },
  { key: "completed", label: "Completed" },
]

function dueLabel(value: string) {
  if (!value) return "No due date"
  const date = new Date(`${value}T12:00:00`)
  const today = new Date()
  const days = Math.round((new Date(date.toDateString()).getTime() - new Date(today.toDateString()).getTime()) / 86400000)
  if (days === 0) return "Today"
  if (days === 1) return "Tomorrow"
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(date)
}

type TaskListProps = {
  tasks: Task[]
  filter: TaskFilter
  category: string
  search: string
  sort: "newest" | "oldest"
  onFilterChange: (filter: TaskFilter) => void
  onSearchChange: (value: string) => void
  onSortChange: (value: "newest" | "oldest") => void
  onToggle: (task: Task) => void
  onAddClick: () => void
}

export function TaskList({ tasks, filter, category, search, sort, onFilterChange, onSearchChange, onSortChange, onToggle, onAddClick }: TaskListProps) {
  const visible = tasks
    .filter((task) => filter === "all" || (filter === "active" ? !task.completed : task.completed))
    .filter((task) => category === "All categories" || task.category === category)
    .filter((task) => task.title.toLocaleLowerCase().includes(search.toLocaleLowerCase()))
    .sort((first, second) => sort === "newest" ? second.createdAt.localeCompare(first.createdAt) : first.createdAt.localeCompare(second.createdAt))

  return (
    <section aria-labelledby="tasks-heading" className="panel task-panel">
      <header className="panel-heading task-heading">
        <div><span className="eyebrow">YOUR WORKSPACE</span><h2 id="tasks-heading">My tasks <span className="task-count">{tasks.length}</span></h2></div>
        <button className="button button-primary button-small" onClick={onAddClick} type="button"><span aria-hidden="true">＋</span> Add task</button>
      </header>
      <div className="task-tools">
        <div aria-label="Task status filter" className="filter-tabs" role="tablist">
          {filters.map((item) => <button aria-selected={filter === item.key} className={`filter-tab ${filter === item.key ? "is-selected" : ""}`} key={item.key} onClick={() => onFilterChange(item.key)} role="tab" type="button">{item.label}{item.key === "active" && <span>{tasks.filter((task) => !task.completed).length}</span>}</button>)}
        </div>
        <div className="task-controls">
          <label className="search-box"><Search aria-hidden="true" size={15} /><span className="sr-only">Search tasks</span><input onChange={(event) => onSearchChange(event.target.value)} placeholder="Search tasks..." value={search} /></label>
          <label className="sort-control"><SlidersHorizontal aria-hidden="true" size={14} /><span className="sr-only">Sort tasks</span><select onChange={(event) => onSortChange(event.target.value as "newest" | "oldest")} value={sort}><option value="newest">Newest</option><option value="oldest">Oldest</option></select><ChevronDown aria-hidden="true" size={13} /></label>
        </div>
      </div>
      {visible.length ? (
        <ul className="task-rows">
          {visible.map((task) => (
            <li className={`task-row ${task.completed ? "task-is-done" : ""}`} key={task.id}>
              <button aria-label={`${task.completed ? "Mark as active" : "Complete"}: ${task.title}`} aria-pressed={task.completed} className={`task-check ${task.completed ? "checked" : ""}`} onClick={() => onToggle(task)} type="button">{task.completed ? <Check size={13} strokeWidth={2.7} /> : <Circle size={18} strokeWidth={1.5} />}</button>
              <div className="task-copy"><div className="task-title-line"><span className="task-title">{task.title}</span><span className={`priority-dot priority-${task.priority.toLowerCase()}`} title={`${task.priority} priority`} /></div>{task.description && <p className="task-description">{task.description}</p>}<div className="task-meta"><span className="category-tag">{task.category}</span><span className={`priority-label priority-text-${task.priority.toLowerCase()}`}>{task.priority} priority</span></div></div>
              <span className={`task-due ${!task.completed && task.dueDate ? "" : "due-muted"}`}><CalendarDays aria-hidden="true" size={13} />{task.completed ? "Done" : dueLabel(task.dueDate)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty-state"><span className="empty-orbit"><Check aria-hidden="true" size={21} /></span><h3>{search ? "No matching tasks" : "Your task list is looking fresh!"}</h3><p>{search ? "Try another keyword or clear your search." : "A little space for your next big thing."}</p>{!search && <button className="button button-quiet" onClick={onAddClick} type="button">Create your first task <span aria-hidden="true">↗</span></button>}</div>
      )}
      <footer className="task-footer"><span>Showing <strong>{visible.length}</strong> of <strong>{tasks.length}</strong> tasks</span><span><span className="footer-dot" /> All caught up, at your pace</span></footer>
    </section>
  )
}
