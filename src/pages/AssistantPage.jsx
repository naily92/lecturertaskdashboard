import React, { useState, useCallback } from 'react'
import useLocalData from '../hooks/useLocalData'
import { runAnalysis } from '../utils/priorityEngine'
import Badge from '../components/shared/Badge'
import EmptyState from '../components/shared/EmptyState'
import { Link } from 'react-router-dom'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
  RadialBarChart, RadialBar
} from 'recharts'

// ===== RULE DESCRIPTIONS =====
const RULE_META = {
  R01: { label: 'Unmarked Assessment', icon: '📝', color: 'var(--color-danger)' },
  R02: { label: 'FYP Supervision Gap', icon: '🎓', color: 'var(--color-warning)' },
  R03: { label: 'Overdue Task', icon: '⚠️', color: 'var(--color-danger)' },
  R04: { label: 'FYP Milestone Overdue', icon: '📌', color: 'var(--color-danger)' },
  R05: { label: 'Missing Meeting Minutes', icon: '📋', color: 'var(--color-warning)' },
  R06: { label: 'Overdue Action Item', icon: '✅', color: 'var(--color-warning)' },
  R07: { label: 'Heavy Workload Day', icon: '📅', color: '#6b7f99' },
  R08: { label: 'CQI Stale Draft', icon: '📄', color: '#6b7f99' },
}

const severityOrder = { high: 0, medium: 1, low: 2 }

// ===== ALERTS PANEL =====
function AlertsPanel({ alerts }) {
  const all = [...alerts.all].sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity])

  if (all.length === 0) {
    return <EmptyState icon="✅" title="No alerts" subtitle="All rules passed — no issues detected." />
  }

  const severityLabel = { high: 'High', medium: 'Medium', low: 'Advisory' }
  const severityVariant = { high: 'red', medium: 'orange', low: 'grey' }

  return (
    <div>
      {all.map(alert => {
        const meta = RULE_META[alert.rule] || { label: alert.rule, icon: '📌', color: '#6b7f99' }
        return (
          <div key={alert.id} style={{
            display: 'flex', alignItems: 'flex-start', gap: 12,
            padding: '12px 0', borderBottom: '1px solid var(--color-border)'
          }}>
            <span style={{ fontSize: 20, flexShrink: 0, marginTop: 2 }}>{meta.icon}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-text)', lineHeight: 1.5 }}>
                {alert.text}
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 4, alignItems: 'center', flexWrap: 'wrap' }}>
                <Badge variant={severityVariant[alert.severity]}>{severityLabel[alert.severity]}</Badge>
                <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                  Rule {alert.rule} — {meta.label}
                </span>
                <Link to={alert.link} style={{ fontSize: 11, color: 'var(--color-blue)' }}>→ Go to module</Link>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ===== PRIORITY LIST =====
function PriorityList({ priorityList }) {
  if (priorityList.length === 0) {
    return <EmptyState icon="🎯" title="No priority items" subtitle="Your workload looks well managed!" />
  }

  return (
    <div>
      {priorityList.map((item, i) => {
        const meta = RULE_META[item.rule] || { label: item.rule, icon: '📌', color: '#6b7f99' }
        const severityVariant = { high: 'red', medium: 'orange', low: 'grey' }
        const scoreColor = item.score >= 40 ? 'var(--color-danger)' :
          item.score >= 25 ? 'var(--color-warning)' : 'var(--color-teal)'
        return (
          <div key={item.id} style={{
            display: 'flex', gap: 12, padding: '12px 0',
            borderBottom: '1px solid var(--color-border)', alignItems: 'flex-start'
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8, background: scoreColor,
              color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: 14, flexShrink: 0
            }}>
              {i + 1}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.4, marginBottom: 4 }}>
                {meta.icon} {item.text}
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: scoreColor }}>Score: {item.score}</span>
                <Badge variant={severityVariant[item.severity]}>{item.severity}</Badge>
                <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{meta.label}</span>
                <Link to={item.link} style={{ fontSize: 11, color: 'var(--color-blue)' }}>→ Open</Link>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ===== WORKLOAD BAR CHART =====
function WorkloadBarChart({ weeklyData }) {
  if (!weeklyData || weeklyData.length === 0) {
    return <EmptyState icon="📊" title="No workload data" />
  }
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={weeklyData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#dce6f0" />
        <XAxis dataKey="week" tick={{ fontSize: 11 }} />
        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
        <Tooltip formatter={(val) => [`${val} item${val === 1 ? '' : 's'}`, 'Pending']} />
        <Bar dataKey="count" fill="var(--color-blue)" radius={[4,4,0,0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

// ===== MODULE DONUT CHART =====
function ModuleDonutChart({ moduleBreakdown }) {
  const data = Object.entries(moduleBreakdown)
    .map(([name, value]) => ({ name, value }))
    .filter(d => d.value > 0)

  const COLORS = ['var(--color-blue)', 'var(--color-teal)', 'var(--color-warning)', 'var(--color-navy)']

  if (data.length === 0) {
    return <EmptyState icon="🍩" title="No data" />
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={80}
          dataKey="value" paddingAngle={3}>
          {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
        </Pie>
        <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
        <Tooltip formatter={(val, name) => [`${val} items`, name]} />
      </PieChart>
    </ResponsiveContainer>
  )
}

// ===== HEALTH SCORE GAUGE =====
function HealthScoreGauge({ score }) {
  const color = score >= 75 ? 'var(--color-success)' :
    score >= 50 ? 'var(--color-teal)' :
      score >= 30 ? 'var(--color-warning)' : 'var(--color-danger)'

  const label = score >= 75 ? 'Healthy' : score >= 50 ? 'Moderate' : score >= 30 ? 'Needs Attention' : 'Critical'

  const data = [{ name: 'Score', value: score, fill: color }]

  return (
    <div style={{ textAlign: 'center' }}>
      <ResponsiveContainer width="100%" height={160}>
        <RadialBarChart cx="50%" cy="85%" innerRadius="70%" outerRadius="100%"
          startAngle={180} endAngle={0} data={data} barSize={18}>
          <RadialBar background={{ fill: 'var(--color-border)' }} dataKey="value" cornerRadius={10} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div style={{ marginTop: -24, fontSize: 32, fontWeight: 800, color }}>{score}</div>
      <div style={{ fontSize: 13, color, fontWeight: 600, marginTop: 2 }}>{label}</div>
      <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 4 }}>
        Based on task completion, marking progress and FYP milestones
      </div>
    </div>
  )
}

// ===== TASK MANAGER PANEL (bonus) =====
function TaskManagerPanel({ tasks, updateTask, removeTask }) {
  const [filter, setFilter] = useState('pending')

  const filtered = tasks.filter(t => filter === 'all' || t.status === filter)
    .sort((a, b) => (a.dueDate || '') > (b.dueDate || '') ? 1 : -1)

  const priorityVariant = { high: 'red', medium: 'orange', low: 'grey' }

  return (
    <div>
      <div className="filter-row" style={{ marginBottom: 12 }}>
        <select className="form-select" style={{ width: 150 }} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">All Tasks</option>
          <option value="pending">Pending</option>
          <option value="done">Done</option>
        </select>
        <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
          {tasks.filter(t => t.status === 'pending').length} pending · {tasks.filter(t => t.status === 'done').length} done
        </span>
      </div>
      {filtered.length === 0
        ? <EmptyState icon="✅" title="No tasks" subtitle="No tasks match this filter." />
        : filtered.map(t => (
          <div key={t.id} style={{
            display: 'flex', gap: 10, padding: '10px 0',
            borderBottom: '1px solid var(--color-border)', alignItems: 'center'
          }}>
            <input type="checkbox" checked={t.status === 'done'}
              onChange={() => updateTask(t.id, { status: t.status === 'done' ? 'pending' : 'done' })}
              style={{ width: 16, height: 16, flexShrink: 0, cursor: 'pointer' }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: 13, textDecoration: t.status === 'done' ? 'line-through' : 'none',
                color: t.status === 'done' ? 'var(--color-text-muted)' : 'var(--color-text)',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
              }}>
                {t.title}
              </div>
              <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 1 }}>
                Due: {t.dueDate || 'No date'} · {t.moduleTag}
              </div>
            </div>
            <Badge variant={priorityVariant[t.priority]}>{t.priority}</Badge>
          </div>
        ))
      }
    </div>
  )
}

// ===== MAIN PAGE =====
export default function AssistantPage() {
  const { data, updateTask, removeTask } = useLocalData()
  const [analysisResult, setAnalysisResult] = useState(() => runAnalysis(data))
  const [lastRefresh, setLastRefresh] = useState(new Date())

  function handleRefresh() {
    setAnalysisResult(runAnalysis(data))
    setLastRefresh(new Date())
  }

  const { alerts, priorityList, stats } = analysisResult
  const { weeklyData, moduleBreakdown, healthScore, summary } = stats

  const timeStr = lastRefresh.toLocaleTimeString('en-MY', { hour: '2-digit', minute: '2-digit' })

  return (
    <div className="page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <div className="page-title">Smart Academic Assistant</div>
          <div className="page-subtitle">Rule-based local analysis of your workload and upcoming obligations.</div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>Last refreshed: {timeStr}</span>
          <button className="btn btn-primary" onClick={handleRefresh}>🔄 Refresh Analysis</button>
        </div>
      </div>

      {/* Alert summary badges */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '8px 16px', background: '#fde8e8', borderRadius: 6 }}>
          <span style={{ fontSize: 18 }}>🔴</span>
          <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--color-danger)' }}>{alerts.high.length}</span>
          <span style={{ fontSize: 13, color: 'var(--color-danger)' }}>High Priority</span>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '8px 16px', background: '#fef3ec', borderRadius: 6 }}>
          <span style={{ fontSize: 18 }}>🟠</span>
          <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--color-warning)' }}>{alerts.medium.length}</span>
          <span style={{ fontSize: 13, color: 'var(--color-warning)' }}>Medium</span>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '8px 16px', background: '#f0f2f5', borderRadius: 6 }}>
          <span style={{ fontSize: 18 }}>🟡</span>
          <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--color-text-muted)' }}>{alerts.low.length}</span>
          <span style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>Advisory</span>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '8px 16px', background: '#e0f5f3', borderRadius: 6 }}>
          <span style={{ fontSize: 18 }}>📊</span>
          <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--color-teal)' }}>{healthScore}</span>
          <span style={{ fontSize: 13, color: 'var(--color-teal)' }}>Health Score</span>
        </div>
      </div>

      {/* Main 3-column layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: 20, marginBottom: 20 }}>

        {/* Alerts */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">🚨 Alerts ({alerts.all.length})</span>
          </div>
          <div className="card-body" style={{ maxHeight: 480, overflowY: 'auto' }}>
            <AlertsPanel alerts={alerts} />
          </div>
        </div>

        {/* Priority Recommendations */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">🎯 Priority Recommendations</span>
            <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>Top {Math.min(priorityList.length, 10)} actions</span>
          </div>
          <div className="card-body" style={{ maxHeight: 480, overflowY: 'auto' }}>
            <PriorityList priorityList={priorityList} />
          </div>
        </div>
      </div>

      {/* Workload Overview row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr', gap: 20, marginBottom: 20 }}>
        <div className="card">
          <div className="card-header"><span className="card-title">📈 Workload — Next 8 Weeks</span></div>
          <div className="card-body">
            <WorkloadBarChart weeklyData={weeklyData} />
          </div>
        </div>
        <div className="card">
          <div className="card-header"><span className="card-title">🍩 Module Breakdown</span></div>
          <div className="card-body">
            <ModuleDonutChart moduleBreakdown={moduleBreakdown} />
          </div>
        </div>
        <div className="card">
          <div className="card-header"><span className="card-title">💚 Semester Health</span></div>
          <div className="card-body">
            <HealthScoreGauge score={healthScore} />
          </div>
        </div>
      </div>

      {/* Task Manager */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">📋 Ad-hoc Task Manager</span>
          <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
            {data.tasks.filter(t => t.status === 'pending').length} pending tasks
          </span>
        </div>
        <div className="card-body">
          <TaskManagerPanel tasks={data.tasks} updateTask={updateTask} removeTask={removeTask} />
        </div>
      </div>
    </div>
  )
}
