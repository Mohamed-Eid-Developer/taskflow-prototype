"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Bell, CalendarDays, Check, ChevronDown, CircleHelp, Command, FolderKanban, LayoutDashboard, ListChecks, ListTodo, Menu, Plus, Search, Settings2, Sparkles, X } from "lucide-react"
import { ProductivityInsights } from "./productivity-insights"
import { StatsCards } from "./stats-cards"
import { TaskDialog } from "./task-dialog"
import { TaskList } from "./task-list"
import type { ActivityEntry, Task, TaskCategory, TaskFilter } from "./types"

const STORAGE_KEY = "taskflow.workspace.v1"
const CATEGORIES: TaskCategory[] = ["Personal", "Study", "Work", "Projects"]

function dayOffset(offset: number) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
}

function createSampleTasks(): Task[] {
  const now = Date.now()
  return [
    { id: "sample-1", title: "Review Q3 project roadmap", description: "Align milestones with the product team", category: "Work", priority: "High", dueDate: dayOffset(0), completed: false, createdAt: new Date(now - 1000 * 60 * 36).toISOString() },
    { id: "sample-2", title: "Read 20 pages of Atomic Habits", description: "Chapter 4 — make it obvious", category: "Personal", priority: "Low", dueDate: dayOffset(1), completed: false, createdAt: new Date(now - 1000 * 60 * 88).toISOString() },
    { id: "sample-3", title: "Send the design handoff", description: "Include the updated mobile states", category: "Projects", priority: "High", dueDate: dayOffset(0), completed: true, createdAt: new Date(now - 1000 * 60 * 60 * 8).toISOString(), completedAt: new Date(now - 1000 * 60 * 42).toISOString() },
    { id: "sample-4", title: "Finish statistics problem set", description: "Focus on exercises 5–9", category: "Study", priority: "Medium", dueDate: dayOffset(2), completed: false, createdAt: new Date(now - 1000 * 60 * 60 * 22).toISOString() },
    { id: "sample-5", title: "Book a table for Friday", description: "Somewhere cozy near the city center", category: "Personal", priority: "Low", dueDate: dayOffset(3), completed: true, createdAt: new Date(now - 1000 * 60 * 60 * 27).toISOString(), completedAt: new Date(now - 1000 * 60 * 60 * 3).toISOString() },
    { id: "sample-6", title: "Prepare Monday team update", description: "Wins, blockers, and next steps", category: "Work", priority: "Medium", dueDate: dayOffset(4), completed: false, createdAt: new Date(now - 1000 * 60 * 60 * 48).toISOString() },
    { id: "sample-7", title: "Sketch out the portfolio refresh", description: "Collect a few references first", category: "Projects", priority: "Medium", dueDate: dayOffset(-1), completed: true, createdAt: new Date(now - 1000 * 60 * 60 * 71).toISOString(), completedAt: new Date(now - 1000 * 60 * 60 * 25).toISOString() },
  ]
}

function createSampleActivity(tasks: Task[]): ActivityEntry[] {
  const entries: ActivityEntry[] = [
    { id: "activity-1", label: "Task completed", detail: "Send the design handoff", createdAt: tasks[2].completedAt ?? new Date().toISOString(), kind: "completed" },
    { id: "activity-2", label: "Task completed", detail: "Book a table for Friday", createdAt: tasks[4].completedAt ?? new Date().toISOString(), kind: "completed" },
    { id: "activity-3", label: "Task added", detail: "Review Q3 project roadmap", createdAt: tasks[0].createdAt, kind: "added" },
    { id: "activity-4", label: "Task completed", detail: "Sketch out the portfolio refresh", createdAt: tasks[6].completedAt ?? new Date().toISOString(), kind: "completed" },
  ]
  return entries.sort((first, second) => second.createdAt.localeCompare(first.createdAt))
}

function formattedDate() {
  return new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date())
}

export function TaskflowDashboard() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [activity, setActivity] = useState<ActivityEntry[]>([])
  const [hydrated, setHydrated] = useState(false)
  const [filter, setFilter] = useState<TaskFilter>("all")
  const [category, setCategory] = useState("All categories")
  const [search, setSearch] = useState("")
  const [sort, setSort] = useState<"newest" | "oldest">("newest")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [toast, setToast] = useState("")
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [compact, setCompact] = useState(false)
  const [dateText, setDateText] = useState("")

  useEffect(() => {
    setDateText(formattedDate())
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as { tasks?: Task[]; activity?: ActivityEntry[]; compact?: boolean }
        if (Array.isArray(parsed.tasks) && Array.isArray(parsed.activity)) {
          setTasks(parsed.tasks)
          setActivity(parsed.activity)
          setCompact(Boolean(parsed.compact))
          setHydrated(true)
          return
        }
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY)
    }
    const examples = createSampleTasks()
    setTasks(examples)
    setActivity(createSampleActivity(examples))
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ tasks, activity, compact }))
    } catch {
      setToast("Unable to save changes in this browser.")
    }
  }, [tasks, activity, compact, hydrated])

  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(""), 2800)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const showDialog = useCallback(() => setDialogOpen(true), [])
  const closeDialog = useCallback(() => setDialogOpen(false), [])

  const stats = useMemo(() => {
    const completed = tasks.filter((task) => task.completed).length
    return { total: tasks.length, completed, pending: tasks.length - completed, rate: tasks.length ? Math.round((completed / tasks.length) * 100) : 0 }
  }, [tasks])

  function addTask(task: Omit<Task, "id" | "createdAt" | "completed" | "completedAt">) {
    const createdAt = new Date().toISOString()
    const newTask: Task = { ...task, id: crypto.randomUUID(), createdAt, completed: false }
    setTasks((current) => [newTask, ...current])
    setActivity((current) => [{ id: crypto.randomUUID(), label: "Task added", detail: newTask.title, createdAt, kind: "added" as const }, ...current].slice(0, 20))
    setDialogOpen(false)
    setToast("A fresh task, ready when you are.")
  }

  function toggleTask(task: Task) {
    const completedAt = task.completed ? undefined : new Date().toISOString()
    setTasks((current) => current.map((item) => item.id === task.id ? { ...item, completed: !item.completed, completedAt } : item))
    setActivity((current) => [{ id: crypto.randomUUID(), label: task.completed ? "Task reopened" : "Task completed", detail: task.title, createdAt: new Date().toISOString(), kind: task.completed ? "reopened" as const : "completed" as const }, ...current].slice(0, 20))
    setToast(task.completed ? "Back on your list — you’ve got this." : "One less thing on your mind. Nice work!")
  }

  function chooseFilter(next: TaskFilter) {
    setFilter(next)
    setCategory("All categories")
    setSearch("")
    setMobileNavOpen(false)
  }

  function chooseCategory(next: string) {
    setCategory(next)
    setFilter("all")
    setMobileNavOpen(false)
  }

  const navActive = filter === "completed" ? "Completed tasks" : filter === "active" ? "Pending tasks" : category !== "All categories" ? category : "Overview"

  return (
    <div className={`app-shell ${compact ? "is-compact" : ""}`}>
      <button aria-label="Close navigation" className={`mobile-scrim ${mobileNavOpen ? "visible" : ""}`} onClick={() => setMobileNavOpen(false)} type="button" />
      <aside className={`sidebar ${mobileNavOpen ? "sidebar-open" : ""}`}>
        <a aria-label="TaskFlow home" className="brand" href="#overview" onClick={() => chooseFilter("all")}><span className="brand-mark"><Check size={18} strokeWidth={2.8} /></span><span>taskflow<span className="brand-period">.</span></span></a>
        <div className="workspace-select"><span className="workspace-avatar">M</span><span><strong>Mohamed&apos;s space</strong><small>Free workspace</small></span><ChevronDown aria-hidden="true" size={15} /></div>
        <p className="side-label">WORKSPACE</p>
        <nav aria-label="Main navigation" className="side-navigation">
          <button aria-current={navActive === "Overview" ? "page" : undefined} className={`nav-item ${navActive === "Overview" ? "nav-active" : ""}`} onClick={() => chooseFilter("all")} type="button"><LayoutDashboard size={17} /><span>Overview</span></button>
          <button aria-current={navActive === "My tasks" ? "page" : undefined} className={`nav-item ${navActive === "My tasks" ? "nav-active" : ""}`} onClick={() => { chooseFilter("all"); setCategory("All categories") }} type="button"><ListTodo size={17} /><span>My tasks</span><span className="nav-count">{tasks.length}</span></button>
          <button aria-current={navActive === "Pending tasks" ? "page" : undefined} className={`nav-item ${navActive === "Pending tasks" ? "nav-active" : ""}`} onClick={() => chooseFilter("active")} type="button"><ListChecks size={17} /><span>Pending tasks</span><span className="nav-count">{stats.pending}</span></button>
          <button aria-current={navActive === "Completed tasks" ? "page" : undefined} className={`nav-item ${navActive === "Completed tasks" ? "nav-active" : ""}`} onClick={() => chooseFilter("completed")} type="button"><Check size={17} /><span>Completed tasks</span></button>
        </nav>
        <div className="categories-heading"><p className="side-label">CATEGORIES</p><button aria-label="Add a category" className="category-add" onClick={() => setToast("Choose a category while creating a task.")} type="button"><Plus size={15} /></button></div>
        <nav aria-label="Task categories" className="category-navigation">
          {CATEGORIES.map((item, index) => <button aria-current={category === item ? "page" : undefined} className={`category-link ${category === item ? "category-selected" : ""}`} key={item} onClick={() => chooseCategory(item)} type="button"><span className={`category-marker marker-${index}`} />{item}</button>)}
        </nav>
        <div className="sidebar-spacer" />
        <div className="sidebar-bottom"><button className="nav-item" onClick={() => setToast("You’re doing just fine. Take it one task at a time.")} type="button"><CircleHelp size={17} /><span>Help center</span></button><button aria-expanded={settingsOpen} className="nav-item" onClick={() => setSettingsOpen(true)} type="button"><Settings2 size={17} /><span>Settings</span></button>
          <button aria-expanded={profileOpen} className="profile-card" onClick={() => setProfileOpen((current) => !current)} type="button"><span className="profile-avatar">M</span><span className="profile-details"><strong>Mohamed Ali</strong><small>Personal account</small></span><ChevronDown aria-hidden="true" className="profile-chevron" size={15} /></button>
          {profileOpen && <div className="profile-popover"><strong>Mohamed Ali</strong><span>mohamed@example.com</span><button onClick={() => setSettingsOpen(true)} type="button">Account settings</button></div>}
        </div>
      </aside>

      <main className="main-area" id="overview">
        <header className="topbar"><button aria-label={mobileNavOpen ? "Close menu" : "Open menu"} className="icon-button mobile-menu" onClick={() => setMobileNavOpen((current) => !current)} type="button">{mobileNavOpen ? <X size={19} /> : <Menu size={19} />}</button><div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-slash">/</span><strong>{navActive}</strong></div><div className="topbar-actions"><div className="keyboard-hint"><Command size={12} /><span>K</span></div><button aria-label="Notifications" aria-expanded={notificationOpen} className={`icon-button notification-button ${notificationOpen ? "is-open" : ""}`} onClick={() => setNotificationOpen((current) => !current)} type="button"><Bell size={18} /><span className="notification-dot" /></button><button aria-label="Open profile" className="top-avatar" onClick={() => setProfileOpen((current) => !current)} type="button">M</button>
            {notificationOpen && <div className="notification-popover"><div className="popover-heading"><strong>Notifications</strong><span>Today</span></div><div className="notification-item"><span className="notification-icon"><Sparkles size={14} /></span><span><strong>You&apos;re on a roll</strong><small>{stats.completed} tasks completed so far</small></span></div><div className="notification-item"><span className="notification-icon"><CalendarDays size={14} /></span><span><strong>Make today count</strong><small>{stats.pending} tasks are still in progress</small></span></div></div>}
          </div></header>
        <div className="dashboard-content">
          <section className="welcome-row"><div><div className="welcome-kicker"><span className="live-dot" /> YOUR PERSONAL SPACE</div><h1>Good morning, <span>Mohamed</span><Sparkles aria-hidden="true" className="greeting-sparkle" size={15} /></h1><p>Let&apos;s make today productive.</p></div><div className="welcome-actions"><div className="date-chip"><CalendarDays aria-hidden="true" size={15} /><span>{dateText || "Today"}</span></div><button className="button button-primary add-main" onClick={showDialog} type="button"><Plus aria-hidden="true" size={17} /><span>Add new task</span></button></div></section>
          <StatsCards {...stats} />
          <div className="dashboard-grid"><TaskList tasks={tasks} filter={filter} category={category} search={search} sort={sort} onFilterChange={setFilter} onSearchChange={setSearch} onSortChange={setSort} onToggle={toggleTask} onAddClick={showDialog} /><ProductivityInsights tasks={tasks} activity={activity} completionRate={stats.rate} /></div>
          <footer className="page-footer"><span>Made for the little things that add up.</span><span>TaskFlow <Sparkles aria-hidden="true" size={10} /> 2026</span></footer>
        </div>
      </main>

      <TaskDialog open={dialogOpen} onClose={closeDialog} onAdd={addTask} tasks={tasks} />
      {settingsOpen && <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setSettingsOpen(false)}><section aria-labelledby="settings-title" aria-modal="true" className="settings-dialog" role="dialog"><div className="dialog-heading"><div><span className="eyebrow">YOUR PREFERENCES</span><h2 id="settings-title">Settings</h2><p>Make TaskFlow feel like yours.</p></div><button aria-label="Close settings" className="icon-button dialog-close" onClick={() => setSettingsOpen(false)} type="button"><X size={18} /></button></div><label className="setting-row"><span><strong>Compact task list</strong><small>Use a little less space between tasks.</small></span><input checked={compact} onChange={(event) => setCompact(event.target.checked)} type="checkbox" /></label><div className="settings-account"><span className="profile-avatar">M</span><span><strong>Mohamed Ali</strong><small>Personal account</small></span></div><div className="dialog-actions"><button className="button button-primary" onClick={() => { setSettingsOpen(false); setToast("Your preferences have been saved.") }} type="button">Done</button></div></section></div>}
      {toast && <div className="toast-message" role="status"><span className="toast-check"><Check size={13} /></span>{toast}<button aria-label="Dismiss notification" onClick={() => setToast("")} type="button"><X size={14} /></button></div>}
    </div>
  )
}
