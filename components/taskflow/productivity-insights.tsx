"use client"

import { Activity, ArrowUpRight, CalendarCheck2, Check } from "lucide-react"
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import type { ActivityEntry, Task } from "./types"

const chartConfig = { completed: { label: "Completed", color: "var(--chart-1)" } } satisfies ChartConfig

function lastSevenDays(tasks: Task[]) {
  const today = new Date()
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today)
    date.setDate(today.getDate() - (6 - index))
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
    return { day: new Intl.DateTimeFormat("en", { weekday: "short" }).format(date), completed: tasks.filter((task) => task.completedAt?.slice(0, 10) === key).length }
  })
}

function timeLabel(value: string) {
  const date = new Date(value)
  const today = new Date()
  if (date.toDateString() === today.toDateString()) return `Today, ${new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(date)}`
  return new Intl.DateTimeFormat("en", { weekday: "short", hour: "numeric", minute: "2-digit" }).format(date)
}

export function ProductivityInsights({ tasks, activity, completionRate }: { tasks: Task[]; activity: ActivityEntry[]; completionRate: number }) {
  const chartData = lastSevenDays(tasks)
  const dailyCount = chartData[6]?.completed ?? 0
  const weekCount = chartData.reduce((sum, day) => sum + day.completed, 0)
  const recentActivity = activity.slice(0, 4)

  return (
    <aside aria-label="Productivity overview" className="insights-column">
      <section className="panel progress-panel">
        <div className="panel-heading compact-heading"><div><span className="eyebrow">YOUR MOMENTUM</span><h2>Daily overview</h2></div><span className="icon-note"><CalendarCheck2 aria-hidden="true" size={17} /></span></div>
        <div className="daily-progress"><div aria-label={`${completionRate}% of tasks completed`} className="progress-ring" role="img" style={{ "--progress": `${completionRate * 3.6}deg` } as React.CSSProperties}><div><strong>{completionRate}%</strong><span>complete</span></div></div><div className="progress-copy"><strong>{dailyCount} task{dailyCount === 1 ? "" : "s"}</strong><span>completed today</span><div className="progress-caption"><span className="tiny-check"><Check size={11} /></span>Keep your rhythm</div></div></div>
        <div className="progress-foot"><span>Today&apos;s focus</span><strong>{tasks.filter((task) => !task.completed).length} still in progress</strong></div>
      </section>

      <section className="panel chart-panel">
        <div className="panel-heading compact-heading"><div><span className="eyebrow">LAST 7 DAYS</span><h2>Weekly activity</h2></div><button aria-label="Weekly chart details" className="icon-button chart-more" title="Completed tasks this week" type="button"><ArrowUpRight size={16} /></button></div>
        <div className="chart-summary"><strong>{weekCount}</strong><span>tasks completed this week</span><span className="chart-trend"><Activity aria-hidden="true" size={13} /> Your week</span></div>
        <ChartContainer config={chartConfig} className="weekly-chart">
          <BarChart accessibilityLayer data={chartData} margin={{ top: 10, right: 2, left: -24, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" strokeDasharray="3 4" />
            <XAxis axisLine={false} dataKey="day" tickLine={false} tickMargin={9} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
            <ChartTooltip content={<ChartTooltipContent />} cursor={{ fill: "var(--chart-hover)" }} />
            <Bar dataKey="completed" fill="var(--color-completed)" radius={[5, 5, 2, 2]} maxBarSize={25} />
          </BarChart>
        </ChartContainer>
      </section>

      <section className="panel activity-panel">
        <div className="panel-heading compact-heading"><div><span className="eyebrow">LITTLE WINS</span><h2>Recent activity</h2></div><span className="activity-count">{activity.length} updates</span></div>
        {recentActivity.length ? <ol className="activity-list">{recentActivity.map((entry) => <li className="activity-item" key={entry.id}><span className={`activity-mark activity-${entry.kind}`}>{entry.kind === "completed" ? <Check size={12} /> : <Activity size={12} />}</span><div className="activity-text"><strong>{entry.label}</strong><span>{entry.detail}</span><time dateTime={entry.createdAt}>{timeLabel(entry.createdAt)}</time></div></li>)}</ol> : <p className="activity-empty">Your next win will show up here.</p>}
      </section>
    </aside>
  )
}
