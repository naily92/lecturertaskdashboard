import React, { useState } from 'react'
import useLocalData from '../hooks/useLocalData'
import { runAnalysis, getUpcomingDeadlines, getSemesterProgress, getUrgencyVariant, formatDate } from '../utils/priorityEngine'
import SummaryCard from '../components/shared/SummaryCard'
import Modal from '../components/shared/Modal'
import FormField from '../components/shared/FormField'
import EmptyState from '../components/shared/EmptyState'
import Badge from '../components/shared/Badge'
import { Link } from 'react-router-dom'

function QuickAddModal({ onClose, addTask }) {
  const [form, setForm] = useState({ title: '', dueDate: '', priority: 'medium', moduleTag: 'general' })
  const [errors, setErrors] = useState({})

  function validate() {
    const e = {}
    if (!form.title.trim()) e.title = 'Task title is required'
    if (!form.dueDate) e.dueDate = 'Due date is required'
    return e
  }

  function handleSubmit(e) {
    e.preventDefault()
    const e2 = validate()
    if (Object.keys(e2).length > 0) { setErrors(e2); return }
    addTask({ ...form, status: 'pending' })
    onClose()
  }

  return (
    <Modal title="Add Quick Task" onClose={onClose} footer={
      <>
        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={handleSubmit}>Add Task</button>
      </>
    }>
      <form onSubmit={handleSubmit}>
        <FormField label="Task Title" required error={errors.title}>
          <input className={`form-input ${errors.title ? 'error' : ''}`} value={form.title}
            onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Enter task description" />
        </FormField>
        <FormField label="Due Date" required error={errors.dueDate}>
          <input type="date" className={`form-input ${errors.dueDate ? 'error' : ''}`} value={form.dueDate}
            onChange={e => setForm(p => ({ ...p, dueDate: e.target.value }))} />
        </FormField>
        <div className="grid-2">
          <FormField label="Priority">
            <select className="form-select" value={form.priority}
              onChange={e => setForm(p => ({ ...p, priority: e.target.value }))}>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </FormField>
          <FormField label="Module">
            <select className="form-select" value={form.moduleTag}
              onChange={e => setForm(p => ({ ...p, moduleTag: e.target.value }))}>
              <option value="teaching">Teaching</option>
              <option value="assessment">Assessment</option>
              <option value="fyp">FYP</option>
              <option value="admin">Admin</option>
              <option value="general">General</option>
            </select>
          </FormField>
        </div>
      </form>
    </Modal>
  )
}

function SemesterBar({ progress }) {
  return (
    <div className="card card-body" style={{ marginBottom: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{ fontWeight: 600, fontSize: 14 }}>Semester Progress</span>
        <span style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>
          Week {progress.weekNumber} of {progress.totalWeeks}
        </span>
      </div>
      <div className="progress-bar-track">
        <div className="progress-bar-fill" style={{ width: `${progress.progress}%` }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
        <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>Week 1</span>
        <span style={{ fontSize: 11, color: 'var(--color-teal)', fontWeight: 600 }}>{progress.progress}% complete</span>
        <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>Week {progress.totalWeeks}</span>
      </div>
    </div>
  )
}

function DeadlineList({ deadlines }) {
  if (deadlines.length === 0) return <EmptyState icon="✅" title="No upcoming deadlines" subtitle="You're all caught up!" />

  return (
    <div>
      {deadlines.map(item => {
        const variant = getUrgencyVariant(item.days)
        const label = item.days < 0 ? `${Math.abs(item.days)}d overdue` :
          item.days === 0 ? 'Due today' : `${item.days}d left`
        return (
          <div key={item.id} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '10px 0', borderBottom: '1px solid var(--color-border)'
          }}>
            <div style={{ flex: 1, minWidth: 0, marginRight: 12 }}>
              <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {item.label}
              </div>
              <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 2 }}>
                {item.type} · {formatDate(item.dueDate)}
              </div>
            </div>
            <Badge variant={variant}>{label}</Badge>
          </div>
        )
      })}
    </div>
  )
}

function TodayFocus({ priorityList }) {
  const top3 = priorityList.slice(0, 3)
  if (top3.length === 0) return <EmptyState icon="🎯" title="No urgent items" subtitle="Your workload is well managed!" />

  const ruleIcon = { R01: '📝', R02: '🎓', R03: '⚠️', R04: '📌', R05: '📋', R06: '✅', R07: '📅', R08: '📄' }

  return (
    <div>
      {top3.map((item, i) => (
        <Link key={item.id} to={item.link} style={{ textDecoration: 'none' }}>
          <div style={{
            display: 'flex', alignItems: 'flex-start', gap: 12,
            padding: '12px 0', borderBottom: '1px solid var(--color-border)',
            cursor: 'pointer'
          }}>
            <div style={{
              width: 28, height: 28, borderRadius: '50%', background: 'var(--color-blue)',
              color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: 13, flexShrink: 0
            }}>
              {i + 1}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-text)', lineHeight: 1.4 }}>
                {ruleIcon[item.rule] || '📌'} {item.text}
              </div>
              <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 3 }}>
                Priority Score: {item.score} · Rule {item.rule}
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  )
}

function RecentActivity({ activity }) {
  const recent = [...activity].slice(0, 5)
  if (recent.length === 0) return <EmptyState icon="📋" title="No recent activity" subtitle="Changes you make will appear here" />

  const moduleIcon = { teaching: '📚', assessment: '📝', fyp: '🎓', admin: '🗂️', general: '📌' }

  return (
    <div>
      {recent.map(a => {
        const ts = new Date(a.timestamp)
        const timeStr = ts.toLocaleTimeString('en-MY', { hour: '2-digit', minute: '2-digit' })
        const dateStr = ts.toLocaleDateString('en-MY', { day: 'numeric', month: 'short' })
        return (
          <div key={a.id} style={{
            display: 'flex', gap: 10, padding: '8px 0',
            borderBottom: '1px solid var(--color-border)', alignItems: 'flex-start'
          }}>
            <span style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }}>{moduleIcon[a.module] || '📌'}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, color: 'var(--color-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {a.description}
              </div>
              <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 1 }}>{dateStr} at {timeStr}</div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default function DashboardPage() {
  const { data, addTask } = useLocalData()
  const [showAddTask, setShowAddTask] = useState(false)

  const analysis = runAnalysis(data)
  const deadlines = getUpcomingDeadlines(data)
  const semProgress = getSemesterProgress()
  const { summary } = analysis.stats

  return (
    <div className="page">
      <div className="page-title">Dashboard</div>
      <div className="page-subtitle">Good morning — here is your academic overview for today.</div>

      {/* Summary Cards */}
      <div className="grid-5" style={{ marginBottom: 24 }}>
        <SummaryCard icon="📚" label="Active Courses" value={summary.activeCourses} accent="blue" />
        <SummaryCard icon="📝" label="Pending Markings" value={summary.pendingMarkings} accent="orange" />
        <SummaryCard icon="🎓" label="Active FYP Students" value={summary.activeFypCount} accent="teal" />
        <SummaryCard icon="📅" label="Meetings This Week" value={summary.meetingsThisWeek} accent="navy" />
        <SummaryCard icon="⚠️" label="Overdue Tasks" value={summary.overdueTasks} accent="red" />
      </div>

      {/* Semester Progress */}
      <SemesterBar progress={semProgress} />

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, alignItems: 'start' }}>

        {/* Upcoming Deadlines */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">📅 Upcoming Deadlines</span>
            <Link to="/teaching" style={{ fontSize: 12, color: 'var(--color-blue)' }}>View all</Link>
          </div>
          <div className="card-body">
            <DeadlineList deadlines={deadlines} />
          </div>
        </div>

        {/* Today's Focus */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">🎯 Today's Focus</span>
            <Link to="/assistant" style={{ fontSize: 12, color: 'var(--color-blue)' }}>Smart Assistant</Link>
          </div>
          <div className="card-body">
            <TodayFocus priorityList={analysis.priorityList} />
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">🕐 Recent Activity</span>
          </div>
          <div className="card-body">
            <RecentActivity activity={data.activity} />
          </div>
        </div>
      </div>

      {/* Quick Add FAB */}
      <button
        className="btn btn-teal"
        onClick={() => setShowAddTask(true)}
        style={{
          position: 'fixed', bottom: 28, right: 28, borderRadius: 28,
          padding: '12px 20px', fontSize: 14, fontWeight: 600,
          boxShadow: '0 4px 16px rgba(42,183,169,0.4)', zIndex: 50
        }}
      >
        + Quick Add Task
      </button>

      {showAddTask && <QuickAddModal onClose={() => setShowAddTask(false)} addTask={addTask} />}
    </div>
  )
}
