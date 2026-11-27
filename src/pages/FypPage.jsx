import React, { useState, useMemo } from 'react'
import useLocalData from '../hooks/useLocalData'
import { daysSince, daysUntil, formatDate } from '../utils/priorityEngine'
import Badge from '../components/shared/Badge'
import EmptyState from '../components/shared/EmptyState'
import FormField from '../components/shared/FormField'

// ===== STATUS BADGE =====
function statusVariant(s) {
  if (s === 'on-track') return 'teal'
  if (s === 'at-risk') return 'orange'
  if (s === 'completed') return 'green'
  return 'grey'
}

function statusLabel(s) {
  if (s === 'on-track') return 'On Track'
  if (s === 'at-risk') return 'At Risk'
  if (s === 'completed') return 'Completed'
  return s
}

// ===== MILESTONE TRACKER =====
function MilestoneTracker({ milestones, studentId, updateMilestone }) {
  const milestoneStatus = { 'pending': 'grey', 'in-progress': 'orange', 'completed': 'green' }
  const milestoneIdx = { 'pending': 0, 'in-progress': 1, 'completed': 2 }

  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ fontWeight: 600, marginBottom: 14, fontSize: 14 }}>Milestones</div>
      <div style={{ display: 'flex', gap: 0, overflowX: 'auto', paddingBottom: 8 }}>
        {milestones.map((m, i) => {
          const isLast = i === milestones.length - 1
          const days = daysUntil(m.dueDate)
          const isOverdue = days !== null && days < 0 && m.status !== 'completed'
          return (
            <div key={m.id} style={{ display: 'flex', alignItems: 'flex-start', flex: 1, minWidth: 130 }}>
              <div style={{ flex: 1, textAlign: 'center', position: 'relative' }}>
                {/* Line connector */}
                {!isLast && (
                  <div style={{
                    position: 'absolute', top: 14, left: '50%', right: '-50%', height: 2,
                    background: m.status === 'completed' ? 'var(--color-teal)' : 'var(--color-border)',
                    zIndex: 0
                  }} />
                )}
                {/* Circle */}
                <div style={{
                  width: 28, height: 28, borderRadius: '50%', margin: '0 auto 8px',
                  background: m.status === 'completed' ? 'var(--color-teal)' :
                    m.status === 'in-progress' ? 'var(--color-blue)' :
                      isOverdue ? 'var(--color-danger)' : 'var(--color-border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff', fontWeight: 700, fontSize: 12, position: 'relative', zIndex: 1
                }}>
                  {m.status === 'completed' ? '✓' : i + 1}
                </div>
                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text)', lineHeight: 1.3 }}>{m.name}</div>
                <div style={{ fontSize: 10, color: isOverdue ? 'var(--color-danger)' : 'var(--color-text-muted)', marginTop: 3 }}>
                  {formatDate(m.dueDate)}
                  {isOverdue && ' ⚠️'}
                </div>
                <select
                  className="form-select"
                  style={{ marginTop: 6, fontSize: 11, padding: '3px 6px', width: '90%' }}
                  value={m.status}
                  onChange={e => updateMilestone(studentId, m.id, { status: e.target.value })}
                >
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ===== SUPERVISION LOG =====
function AddLogEntryForm({ studentId, addSupervisionLog, onDone }) {
  const [form, setForm] = useState({ date: new Date().toISOString().split('T')[0], summary: '', nextSteps: '', nextMeetingDate: '' })
  const [errors, setErrors] = useState({})

  function validate() {
    const e = {}
    if (!form.date) e.date = 'Date is required'
    if (!form.summary.trim()) e.summary = 'Summary is required'
    return e
  }

  function handleSubmit() {
    const e = validate()
    if (Object.keys(e).length > 0) { setErrors(e); return }
    addSupervisionLog(studentId, form)
    onDone()
  }

  return (
    <div style={{ background: 'var(--color-bg)', padding: 16, borderRadius: 'var(--radius)', marginBottom: 16, border: '1px solid var(--color-border)' }}>
      <div style={{ fontWeight: 600, marginBottom: 12 }}>Log New Supervision Entry</div>
      <div className="grid-2">
        <FormField label="Date" required error={errors.date}>
          <input type="date" className={`form-input ${errors.date ? 'error' : ''}`} value={form.date}
            onChange={e => setForm(p => ({ ...p, date: e.target.value }))} />
        </FormField>
        <FormField label="Next Meeting Date">
          <input type="date" className="form-input" value={form.nextMeetingDate}
            onChange={e => setForm(p => ({ ...p, nextMeetingDate: e.target.value }))} />
        </FormField>
      </div>
      <FormField label="Discussion Summary" required error={errors.summary}>
        <textarea className={`form-textarea ${errors.summary ? 'error' : ''}`} value={form.summary}
          onChange={e => setForm(p => ({ ...p, summary: e.target.value }))}
          placeholder="What was discussed in this supervision session?" />
      </FormField>
      <FormField label="Next Steps / Action Items">
        <textarea className="form-textarea" style={{ minHeight: 60 }} value={form.nextSteps}
          onChange={e => setForm(p => ({ ...p, nextSteps: e.target.value }))}
          placeholder="What should the student do before the next meeting?" />
      </FormField>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
        <button className="btn btn-secondary btn-sm" onClick={onDone}>Cancel</button>
        <button className="btn btn-primary btn-sm" onClick={handleSubmit}>Save Entry</button>
      </div>
    </div>
  )
}

function SupervisionLogTable({ log }) {
  const sorted = [...log].sort((a, b) => (b.date || '') > (a.date || '') ? 1 : -1)
  if (sorted.length === 0) {
    return <EmptyState icon="📋" title="No supervision sessions recorded" subtitle="Add a log entry to begin tracking." />
  }
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th style={{ width: 110 }}>Date</th>
            <th>Summary</th>
            <th>Next Steps</th>
            <th style={{ width: 110 }}>Next Meeting</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map(entry => (
            <tr key={entry.id}>
              <td style={{ fontSize: 12, whiteSpace: 'nowrap' }}>{formatDate(entry.date)}</td>
              <td style={{ fontSize: 12 }}>{entry.summary}</td>
              <td style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{entry.nextSteps || '—'}</td>
              <td style={{ fontSize: 12, whiteSpace: 'nowrap' }}>
                {entry.nextMeetingDate ? formatDate(entry.nextMeetingDate) : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ===== VIVA PANEL =====
function VivaPanel({ student, updateVivaInfo }) {
  const [viva, setViva] = useState({ ...student.viva })
  const [saved, setSaved] = useState(false)

  function handleSave() {
    updateVivaInfo(student.id, viva)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div style={{ background: 'var(--color-bg)', padding: 16, borderRadius: 'var(--radius)', border: '1px solid var(--color-border)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <span style={{ fontWeight: 600 }}>Viva Voce</span>
        {saved && <span style={{ color: 'var(--color-success)', fontSize: 12 }}>✓ Saved</span>}
      </div>
      <div className="grid-2" style={{ marginBottom: 12 }}>
        <FormField label="Viva Date">
          <input type="date" className="form-input" value={viva.date || ''}
            onChange={e => setViva(p => ({ ...p, date: e.target.value }))} />
        </FormField>
        <FormField label="Result">
          <select className="form-select" value={viva.result || 'pending'}
            onChange={e => setViva(p => ({ ...p, result: e.target.value }))}>
            <option value="pending">Pending</option>
            <option value="pass">Pass</option>
            <option value="pass-with-corrections">Pass with Corrections</option>
            <option value="fail">Fail</option>
          </select>
        </FormField>
      </div>
      <FormField label="Examiners (comma-separated)">
        <input className="form-input" value={(viva.examiners || []).join(', ')}
          onChange={e => setViva(p => ({ ...p, examiners: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }))}
          placeholder="Enter examiner names…" />
      </FormField>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button className="btn btn-primary btn-sm" onClick={handleSave}>Save Viva Info</button>
      </div>
    </div>
  )
}

// ===== STUDENT DETAIL VIEW =====
function FypDetailView({ student, updateFypStudent, addSupervisionLog, updateMilestone, updateVivaInfo, onBack }) {
  const [showAddLog, setShowAddLog] = useState(false)

  const lastLog = [...(student.supervisionLog || [])].sort((a, b) => (b.date || '') > (a.date || '') ? 1 : -1)[0]
  const daysSinceContact = lastLog ? daysSince(lastLog.date) : null
  const neverSupervised = student.supervisionLog.length === 0

  function deriveStatus() {
    // Auto-compute at-risk: any overdue milestone not completed
    const hasOverdue = student.milestones.some(m => {
      const days = daysUntil(m.dueDate)
      return days !== null && days < 0 && m.status !== 'completed'
    })
    const noContact = neverSupervised || (daysSinceContact !== null && daysSinceContact > 14)
    if (student.milestones.every(m => m.status === 'completed')) return 'completed'
    if (hasOverdue || noContact) return 'at-risk'
    return 'on-track'
  }

  return (
    <div>
      {/* Back button */}
      <button className="btn btn-secondary btn-sm" onClick={onBack} style={{ marginBottom: 20 }}>
        ← Back to Students
      </button>

      {/* Student Header */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ background: 'var(--color-navy)', color: '#fff', padding: '16px 20px', borderRadius: 'var(--radius) var(--radius) 0 0' }}>
          <div style={{ fontSize: 18, fontWeight: 700 }}>{student.name}</div>
          <div style={{ opacity: 0.75, fontSize: 13, marginTop: 2 }}>{student.matricNumber}</div>
        </div>
        <div style={{ padding: '16px 20px' }}>
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>{student.projectTitle}</div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Badge variant={statusVariant(deriveStatus())}>{statusLabel(deriveStatus())}</Badge>
            {neverSupervised
              ? <Badge variant="red">⚠ Never Supervised</Badge>
              : daysSinceContact !== null && daysSinceContact > 14
                ? <Badge variant="orange">Last contact: {daysSinceContact} days ago</Badge>
                : lastLog
                  ? <Badge variant="teal">Last contact: {daysSinceContact === 0 ? 'Today' : `${daysSinceContact}d ago`}</Badge>
                  : null
            }
          </div>
        </div>
      </div>

      {/* Milestones */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header"><span className="card-title">📌 Milestones</span></div>
        <div className="card-body">
          <MilestoneTracker milestones={student.milestones} studentId={student.id} updateMilestone={updateMilestone} />
        </div>
      </div>

      {/* Supervision Log */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <span className="card-title">📋 Supervision Log</span>
          <button className="btn btn-sm btn-primary" onClick={() => setShowAddLog(v => !v)}>
            {showAddLog ? 'Cancel' : '+ Add Entry'}
          </button>
        </div>
        <div className="card-body">
          {showAddLog && (
            <AddLogEntryForm
              studentId={student.id}
              addSupervisionLog={addSupervisionLog}
              onDone={() => setShowAddLog(false)}
            />
          )}
          <SupervisionLogTable log={student.supervisionLog} />
        </div>
      </div>

      {/* Viva */}
      <div className="card">
        <div className="card-header"><span className="card-title">🎓 Viva Voce</span></div>
        <div className="card-body">
          <VivaPanel student={student} updateVivaInfo={updateVivaInfo} />
        </div>
      </div>
    </div>
  )
}

// ===== STUDENT CARD =====
function FypStudentCard({ student, onClick }) {
  const log = student.supervisionLog || []
  const lastLog = [...log].sort((a, b) => (b.date || '') > (a.date || '') ? 1 : -1)[0]
  const daysSinceContact = lastLog ? daysSince(lastLog.date) : null
  const neverSupervised = log.length === 0
  const isAtRisk = neverSupervised || (daysSinceContact !== null && daysSinceContact > 14)

  const completedMilestones = student.milestones.filter(m => m.status === 'completed').length

  return (
    <div className="card" style={{ cursor: 'pointer' }} onClick={onClick}>
      <div style={{
        background: student.status === 'completed' ? 'var(--color-success)' :
          student.status === 'at-risk' || isAtRisk ? 'var(--color-warning)' : 'var(--color-teal)',
        color: '#fff', padding: '14px 16px', borderRadius: 'var(--radius) var(--radius) 0 0'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{student.name}</div>
            <div style={{ fontSize: 11, opacity: 0.85, marginTop: 2 }}>{student.matricNumber}</div>
          </div>
          <Badge variant="grey" style={{ background: 'rgba(255,255,255,0.25)' }}>
            {statusLabel(student.status)}
          </Badge>
        </div>
      </div>
      <div style={{ padding: '14px 16px' }}>
        <div style={{ fontSize: 12, lineHeight: 1.5, marginBottom: 10, color: 'var(--color-text)' }}>
          {student.projectTitle.length > 65 ? student.projectTitle.substring(0, 65) + '…' : student.projectTitle}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 8 }}>
          <span>Milestones: {completedMilestones}/{student.milestones.length}</span>
          <span style={{ color: isAtRisk ? 'var(--color-danger)' : 'var(--color-text-muted)' }}>
            {neverSupervised ? '⚠ Never supervised' : daysSinceContact !== null ? `${daysSinceContact}d since last contact` : ''}
          </span>
        </div>
        <div className="progress-bar-track">
          <div className="progress-bar-fill" style={{
            width: `${Math.round((completedMilestones / student.milestones.length) * 100)}%`,
            background: student.status === 'completed' ? 'var(--color-success)' :
              isAtRisk ? 'var(--color-warning)' : 'var(--color-teal)'
          }} />
        </div>
      </div>
    </div>
  )
}

// ===== MAIN PAGE =====
export default function FypPage() {
  const { data, updateFypStudent, addSupervisionLog, updateMilestone, updateVivaInfo } = useLocalData()
  const { fyp } = data

  const [selectedStudent, setSelectedStudent] = useState(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  // If a student is selected, re-fetch their latest data from the hook
  const currentStudent = selectedStudent ? fyp.find(f => f.id === selectedStudent.id) : null

  const filteredStudents = useMemo(() => {
    let list = fyp
    if (search) list = list.filter(s =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.projectTitle.toLowerCase().includes(search.toLowerCase()) ||
      s.matricNumber.toLowerCase().includes(search.toLowerCase())
    )
    if (statusFilter !== 'all') list = list.filter(s => s.status === statusFilter)
    return list
  }, [fyp, search, statusFilter])

  if (currentStudent) {
    return (
      <div className="page">
        <FypDetailView
          student={currentStudent}
          updateFypStudent={updateFypStudent}
          addSupervisionLog={addSupervisionLog}
          updateMilestone={updateMilestone}
          updateVivaInfo={updateVivaInfo}
          onBack={() => setSelectedStudent(null)}
        />
      </div>
    )
  }

  return (
    <div className="page">
      <div className="page-title">FYP Supervision</div>
      <div className="page-subtitle">Track project progress, supervision sessions and viva scheduling.</div>

      {/* Search + Filter */}
      <div className="filter-row">
        <div className="search-bar" style={{ flex: 1, maxWidth: 320 }}>
          <span style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search students or project titles…" />
          {search && <button className="btn-icon" onClick={() => setSearch('')} style={{ fontSize: 14 }}>✕</button>}
        </div>
        <select className="form-select" style={{ width: 160 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="all">All Students</option>
          <option value="on-track">On Track</option>
          <option value="at-risk">At Risk</option>
          <option value="completed">Completed</option>
        </select>
        <div style={{ display: 'flex', gap: 16, fontSize: 13, color: 'var(--color-text-muted)' }}>
          <span>🎓 Total: {fyp.length}</span>
          <span style={{ color: 'var(--color-teal)' }}>✓ On Track: {fyp.filter(f => f.status === 'on-track').length}</span>
          <span style={{ color: 'var(--color-warning)' }}>⚠ At Risk: {fyp.filter(f => f.status === 'at-risk').length}</span>
          <span style={{ color: 'var(--color-success)' }}>🏆 Done: {fyp.filter(f => f.status === 'completed').length}</span>
        </div>
      </div>

      {filteredStudents.length === 0
        ? <EmptyState icon="🎓" title="No students found" subtitle="No FYP students match your search or filter." />
        : <div className="grid-3">
          {filteredStudents.map(student => (
            <FypStudentCard key={student.id} student={student} onClick={() => setSelectedStudent(student)} />
          ))}
        </div>
      }
    </div>
  )
}
