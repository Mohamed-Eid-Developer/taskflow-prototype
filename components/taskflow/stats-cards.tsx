import { ArrowUpRight, Check, CircleDot, ListTodo, Sparkles } from "lucide-react"

type StatsCardsProps = { total: number; completed: number; pending: number; rate: number }

export function StatsCards({ total, completed, pending, rate }: StatsCardsProps) {
  const stats = [
    { label: "Total tasks", value: total, hint: "In your workspace", icon: ListTodo, tone: "stat-lilac" },
    { label: "Completed", value: completed, hint: "You did great", icon: Check, tone: "stat-ink" },
    { label: "In progress", value: pending, hint: "Ready when you are", icon: CircleDot, tone: "stat-pale" },
    { label: "Completion rate", value: `${rate}%`, hint: "Overall progress", icon: Sparkles, tone: "stat-violet" },
  ]

  return (
    <section aria-label="Productivity statistics" className="stats-grid">
      {stats.map(({ label, value, hint, icon: Icon, tone }) => (
        <article className="stat-card" key={label}>
          <div className="stat-top"><span className={`stat-icon ${tone}`}><Icon aria-hidden="true" size={17} /></span><ArrowUpRight aria-hidden="true" className="stat-arrow" size={15} /></div>
          <div className="stat-value">{value}</div>
          <div className="stat-bottom"><span>{label}</span><small>{hint}</small></div>
        </article>
      ))}
    </section>
  )
}
