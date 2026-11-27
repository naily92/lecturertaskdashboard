import React, { useState, useMemo } from 'react'
import useLocalData from '../hooks/useLocalData'
import { daysUntil, formatDate, getUrgencyVariant } from '../utils/priorityEngine'
import Badge from '../components/shared/Badge'
import EmptyState from '../components/shared/EmptyState'
import FormField from '../components/shared/FormField'
import Drawer from '../components/shared/Drawer'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts'

// ===== CLO PROGRESS BAR =====
function CLOProgress({ clos, lessonPlan }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ fontWeight: 600, marginBottom: 10, fontSize: 14 }}>CLO Coverage</div>
      {clos.map(clo => {
        const relRows = lessonPlan.filter(r => r.cloMapped === clo.id)
        const delivered = relRows.filter(r => r.status === 'Delivered').length
        const pct = relRows.length > 0 ? Math.round((delivered / relRows.length) * 100) : 0
        return (
          <div key={clo.id} style={{ marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 3 }}>
              <span style={{ color: 'var(--color-text-muted)', flex: 1, marginRight: 8 }} title={clo.description}>
                {clo.id.toUpperCase()}: {clo.description.length > 55 ? clo.description.substring(0, 55) + '…' : clo.description}
              </span>
              <span style={{ fontWeight: 600, flexShrink: 0 }}>{pct}%</span>
            </div>
            <div className="progress-bar-track">
              <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ===== LESSON PLAN TABLE =====
function LessonPlanTable({ course, updateCourse }) {
  const statusOptions = ['Planned', 'Delivered', 'Pending']
  const statusVariant = { Delivered: 'green', Planned: 'blue', Pending: 'grey' }

  function handleStatusChange(week, newStatus) {
    const updated = course.lessonPlan.map(row =>
      row.week === week ? { ...row, status: newStatus } : row
    )
    updateCourse(course.id, { lessonPlan: updated })
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th style={{ width: 60 }}>Week</th>
            <th>Topic</th>
            <th style={{ width: 80 }}>CLO</th>
            <th style={{ width: 130 }}>Status</th>
          </tr>
        </thead>
        <tbody>
          {course.lessonPlan.map(row => (
            <tr key={row.week}>
              <td style={{ textAlign: 'center', fontWeight: 600 }}>{row.week}</td>
              <td style={{ fontSize: 13 }}>{row.topic}</td>
              <td style={{ textAlign: 'center' }}>
                <Badge variant="navy">{row.cloMapped?.toUpperCase()}</Badge>
              </td>
              <td>
                <select
                  className="form-select"
                  style={{ padding: '4px 8px', fontSize: 12 }}
                  value={row.status}
                  onChange={e => handleStatusChange(row.week, e.target.value)}
                >
                  {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ===== COURSE DETAIL PANEL =====
function CourseDetailPanel({ course, updateCourse, onClose }) {
  const [notes, setNotes] = useState(course.notes || '')
  const [notesChanged, setNotesChanged] = useState(false)

  function saveNotes() {
    updateCourse(course.id, { notes })
    setNotesChanged(false)
  }

  const delivered = course.lessonPlan.filter(r => r.status === 'Delivered').length

  return (
    <Drawer title={`${course.code} — ${course.name}`} onClose={onClose}>
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
          <Badge variant="blue">{course.semester}</Badge>
          <Badge variant="grey">{course.creditHours} Credit Hours</Badge>
          <Badge variant="teal">{course.studentCount} Students</Badge>
          <Badge variant="green">{delivered}/{course.lessonPlan.length} Lessons Delivered</Badge>
        </div>
      </div>

      <CLOProgress clos={course.clos} lessonPlan={course.lessonPlan} />

      <div style={{ fontWeight: 600, marginBottom: 10, fontSize: 14 }}>Lesson Plan</div>
      <LessonPlanTable course={course} updateCourse={updateCourse} />

      <div style={{ marginTop: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ fontWeight: 600, fontSize: 14 }}>Course Notes</span>
          {notesChanged && (
            <button className="btn btn-sm btn-primary" onClick={saveNotes}>Save Notes</button>
          )}
        </div>
        <textarea
          className="form-textarea"
          style={{ minHeight: 100 }}
          value={notes}
          onChange={e => { setNotes(e.target.value); setNotesChanged(true) }}
          placeholder="Add notes for this course…"
        />
      </div>
    </Drawer>
  )
}

// ===== GRADE DISTRIBUTION CHART =====
function GradeChart({ assessment, students, courses }) {
  const enrolled = students.filter(s => s.enrolledCourses.includes(assessment.courseId))
  const marks = enrolled.map(s => s.marks[assessment.id]).filter(m => m !== undefined && m !== '')

  const bins = [
    { label: '0–49', min: 0, max: 49, count: 0, fill: '#e53e3e' },
    { label: '50–59', min: 50, max: 59, count: 0, fill: '#dd6b20' },
    { label: '60–69', min: 60, max: 69, count: 0, fill: '#3a7bd5' },
    { label: '70–79', min: 70, max: 79, count: 0, fill: '#2ab7a9' },
    { label: '80–100', min: 80, max: 100, count: 0, fill: '#2f855a' },
  ]

  marks.forEach(m => {
    const bin = bins.find(b => m >= b.min && m <= b.max)
    if (bin) bin.count++
  })

  if (marks.length === 0) {
    return <div style={{ padding: '20px 0', color: 'var(--color-text-muted)', fontSize: 13, textAlign: 'center' }}>
      No marks entered yet.
    </div>
  }

  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Grade Distribution ({marks.length} marked)</div>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={bins} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#dce6f0" />
          <XAxis dataKey="label" tick={{ fontSize: 11 }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
          <Tooltip formatter={(val) => [`${val} student${val === 1 ? '' : 's'}`, 'Count']} />
          <Bar dataKey="count">
            {bins.map((b, i) => <Cell key={i} fill={b.fill} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

// ===== MARK ENTRY FORM =====
function MarkEntryForm({ assessment, students, courses, bulkUpdateMarks, onClose }) {
  const enrolled = students.filter(s => s.enrolledCourses.includes(assessment.courseId))
  const [marks, setMarks] = useState(() => {
    const m = {}
    enrolled.forEach(s => { m[s.id] = s.marks[assessment.id] !== undefined ? String(s.marks[assessment.id]) : '' })
    return m
  })

  function handleSave() {
    const toSave = {}
    Object.entries(marks).forEach(([sid, val]) => {
      const num = parseFloat(val)
      if (!isNaN(num) && num >= 0 && num <= 100) toSave[sid] = num
    })
    bulkUpdateMarks(assessment.id, toSave)
    onClose()
  }

  return (
    <div>
      <GradeChart assessment={assessment} students={students} courses={courses} />
      <div style={{ marginTop: 16, fontWeight: 600, fontSize: 13, marginBottom: 10 }}>
        Enter Marks (0–100)
      </div>
      <div className="table-wrap" style={{ maxHeight: 320, overflowY: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Student</th>
              <th style={{ width: 90 }}>Matric No.</th>
              <th style={{ width: 100 }}>Mark</th>
            </tr>
          </thead>
          <tbody>
            {enrolled.map(s => (
              <tr key={s.id}>
                <td style={{ fontSize: 13 }}>{s.name}</td>
                <td style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{s.matricNumber}</td>
                <td>
                  <input
                    type="number" min="0" max="100" step="0.5"
                    className="form-input"
                    style={{ padding: '4px 8px', fontSize: 13, width: 80 }}
                    value={marks[s.id] ?? ''}
                    onChange={e => setMarks(p => ({ ...p, [s.id]: e.target.value }))}
                    placeholder="—"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
        <button className="btn btn-secondary btn-sm" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary btn-sm" onClick={handleSave}>Save All Marks</button>
      </div>
    </div>
  )
}

// ===== MARKING QUEUE TABLE =====
function MarkingQueueTable({ assessments, students, courses, onSelectAssessment, filter, sortKey, sortDir, onSort }) {
  const getEnrolled = (a) => students.filter(s => s.enrolledCourses.includes(a.courseId)).length
  const getMarked = (a) => students.filter(s => s.enrolledCourses.includes(a.courseId) && s.marks[a.id] !== undefined && s.marks[a.id] !== '').length

  const statusVariant = { pending: 'grey', 'in-progress': 'orange', completed: 'green' }
  const statusLabel = { pending: 'Pending', 'in-progress': 'In Progress', completed: 'Completed' }

  function getOverdueBadge(a) {
    const days = daysUntil(a.dueDate)
    if (days === null) return null
    if (days < 0) return <Badge variant="red">Overdue</Badge>
    if (days <= 2) return <Badge variant="orange">Due in {days}d</Badge>
    return null
  }

  function SortIcon({ col }) {
    if (sortKey !== col) return <span style={{ opacity: 0.3, marginLeft: 4 }}>↕</span>
    return <span style={{ marginLeft: 4 }}>{sortDir === 'asc' ? '↑' : '↓'}</span>
  }

  if (assessments.length === 0) return <EmptyState icon="✅" title="No assessments found" subtitle="All assessments are complete or no results match your filter." />

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Course</th>
            <th>Assessment</th>
            <th className="sortable" onClick={() => onSort('dueDate')}>Due Date<SortIcon col="dueDate" /></th>
            <th>Progress</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {assessments.map(a => {
            const course = courses.find(c => c.id === a.courseId)
            const enrolled = getEnrolled(a)
            const marked = getMarked(a)
            const pct = enrolled > 0 ? Math.round((marked / enrolled) * 100) : 0
            return (
              <tr key={a.id} className="clickable" onClick={() => onSelectAssessment(a)}>
                <td><Badge variant="navy">{course?.code || a.courseId}</Badge></td>
                <td>
                  <div style={{ fontSize: 13 }}>{a.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{a.weightage}% weight</div>
                </td>
                <td>
                  <div style={{ fontSize: 13 }}>{formatDate(a.dueDate)}</div>
                  {getOverdueBadge(a)}
                </td>
                <td>
                  <div style={{ fontSize: 12, marginBottom: 3 }}>{marked}/{enrolled} marked</div>
                  <div className="progress-bar-track" style={{ height: 6, width: 100 }}>
                    <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                </td>
                <td><Badge variant={statusVariant[a.status]}>{statusLabel[a.status]}</Badge></td>
                <td>
                  <button className="btn btn-sm btn-primary" onClick={e => { e.stopPropagation(); onSelectAssessment(a) }}>
                    Enter Marks
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

// ===== MAIN PAGE =====
export default function TeachingPage() {
  const { data, updateCourse, bulkUpdateMarks } = useLocalData()
  const { courses, students, assessments } = data

  const [tab, setTab] = useState('courses')
  const [search, setSearch] = useState('')
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [selectedAssessment, setSelectedAssessment] = useState(null)
  const [filter, setFilter] = useState('all')
  const [sortKey, setSortKey] = useState('dueDate')
  const [sortDir, setSortDir] = useState('asc')

  const filteredAssessments = useMemo(() => {
    let list = assessments
    if (search) list = list.filter(a => {
      const course = courses.find(c => c.id === a.courseId)
      return a.name.toLowerCase().includes(search.toLowerCase()) ||
        course?.code.toLowerCase().includes(search.toLowerCase()) ||
        course?.name.toLowerCase().includes(search.toLowerCase())
    })
    if (filter === 'pending') list = list.filter(a => a.status === 'pending')
    else if (filter === 'in-progress') list = list.filter(a => a.status === 'in-progress')
    else if (filter === 'completed') list = list.filter(a => a.status === 'completed')
    else if (filter === 'overdue') list = list.filter(a => {
      const days = daysUntil(a.dueDate)
      return days !== null && days < 0 && a.status !== 'completed'
    })

    return [...list].sort((a, b) => {
      let aVal = a[sortKey], bVal = b[sortKey]
      if (sortKey === 'dueDate') { aVal = aVal || ''; bVal = bVal || '' }
      return sortDir === 'asc' ? aVal > bVal ? 1 : -1 : aVal < bVal ? 1 : -1
    })
  }, [assessments, courses, search, filter, sortKey, sortDir])

  const filteredCourses = useMemo(() =>
    courses.filter(c =>
      !search || c.code.toLowerCase().includes(search.toLowerCase()) ||
      c.name.toLowerCase().includes(search.toLowerCase())
    ), [courses, search])

  function handleSort(key) {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  return (
    <div className="page">
      <div className="page-title">Teaching & Assessment</div>
      <div className="page-subtitle">Manage your courses, lesson plans and student assessments.</div>

      {/* Search + Filter */}
      <div className="filter-row">
        <div className="search-bar" style={{ flex: 1, maxWidth: 320 }}>
          <span style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>🔍</span>
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search courses or assessments…"
          />
          {search && <button className="btn-icon" onClick={() => setSearch('')} style={{ fontSize: 14 }}>✕</button>}
        </div>
        {tab === 'queue' && (
          <select className="form-select" style={{ width: 160 }} value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="all">All Assessments</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="overdue">Overdue</option>
            <option value="completed">Completed</option>
          </select>
        )}
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button className={`tab-btn ${tab === 'courses' ? 'active' : ''}`} onClick={() => setTab('courses')}>
          📚 My Courses ({courses.length})
        </button>
        <button className={`tab-btn ${tab === 'queue' ? 'active' : ''}`} onClick={() => setTab('queue')}>
          📝 Marking Queue ({assessments.filter(a => a.status !== 'completed').length})
        </button>
      </div>

      {/* My Courses Tab */}
      {tab === 'courses' && (
        filteredCourses.length === 0
          ? <EmptyState icon="📚" title="No courses found" subtitle="No courses match your search." />
          : <div className="grid-3">
            {filteredCourses.map(course => {
              const delivered = course.lessonPlan.filter(r => r.status === 'Delivered').length
              const pct = Math.round((delivered / course.lessonPlan.length) * 100)
              const courseAssessments = assessments.filter(a => a.courseId === course.id)
              const pendingCount = courseAssessments.filter(a => a.status !== 'completed').length
              return (
                <div key={course.id} className="card" style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedCourse(course)}>
                  <div style={{
                    background: 'var(--color-navy)', color: '#fff', padding: '14px 16px',
                    borderRadius: 'var(--radius) var(--radius) 0 0'
                  }}>
                    <div style={{ fontSize: 16, fontWeight: 700 }}>{course.code}</div>
                    <div style={{ fontSize: 13, opacity: 0.8, marginTop: 2 }}>{course.name}</div>
                  </div>
                  <div style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                      <Badge variant="grey">{course.creditHours} CH</Badge>
                      <Badge variant="blue">{course.studentCount} Students</Badge>
                      {pendingCount > 0 && <Badge variant="orange">{pendingCount} Pending</Badge>}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 6 }}>
                      Lesson progress: {delivered}/{course.lessonPlan.length} weeks
                    </div>
                    <div className="progress-bar-track">
                      <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--color-teal)', marginTop: 4, fontWeight: 600 }}>
                      {pct}% delivered
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
      )}

      {/* Marking Queue Tab */}
      {tab === 'queue' && (
        <div className="card">
          <MarkingQueueTable
            assessments={filteredAssessments}
            students={students}
            courses={courses}
            onSelectAssessment={setSelectedAssessment}
            filter={filter}
            sortKey={sortKey}
            sortDir={sortDir}
            onSort={handleSort}
          />
        </div>
      )}

      {/* Course Detail Drawer */}
      {selectedCourse && (
        <CourseDetailPanel
          course={selectedCourse}
          updateCourse={updateCourse}
          onClose={() => setSelectedCourse(null)}
        />
      )}

      {/* Assessment Mark Entry Drawer */}
      {selectedAssessment && (
        <Drawer
          title={`${selectedAssessment.name} — Mark Entry`}
          onClose={() => setSelectedAssessment(null)}
        >
          <MarkEntryForm
            assessment={selectedAssessment}
            students={students}
            courses={courses}
            bulkUpdateMarks={bulkUpdateMarks}
            onClose={() => setSelectedAssessment(null)}
          />
        </Drawer>
      )}
    </div>
  )
}
