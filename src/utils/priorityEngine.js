// priorityEngine.js — Rule-based analysis engine for Lecturer WorkHub
// Pure functions only. No side effects. Imported by Dashboard and Assistant pages.
// Implements all 8 rules as defined in lecturer-workhub-plan.md

// Semester config — semester starts on the Monday of week 1
const SEMESTER_START = new Date('2024-09-30') // Monday Week 1
const SEMESTER_WEEKS = 14

export const SEMESTER_CONFIG = { start: SEMESTER_START, weeks: SEMESTER_WEEKS }

// ===== DATE HELPERS =====

export function today() {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

export function parseDate(str) {
  if (!str) return null
  const d = new Date(str)
  d.setHours(0, 0, 0, 0)
  return isNaN(d.getTime()) ? null : d
}

export function daysUntil(dateStr) {
  const d = parseDate(dateStr)
  if (!d) return null
  const diff = d - today()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export function daysSince(dateStr) {
  const val = daysUntil(dateStr)
  return val === null ? null : -val
}

export function formatDate(dateStr) {
  const d = parseDate(dateStr)
  if (!d) return 'No date'
  return d.toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatDateShort(dateStr) {
  const d = parseDate(dateStr)
  if (!d) return ''
  return d.toLocaleDateString('en-MY', { day: 'numeric', month: 'short' })
}

// ===== URGENCY HELPERS =====

export function getUrgencyBump(days) {
  if (days <= 0) return 20
  if (days === 1) return 15
  if (days === 2) return 10
  if (days <= 6) return 5
  return 0
}

export function getUrgencyLabel(days) {
  if (days < 0) return 'overdue'
  if (days === 0) return 'due-today'
  if (days <= 2) return 'urgent'
  if (days <= 6) return 'upcoming'
  return 'normal'
}

export function getUrgencyVariant(days) {
  if (days < 0) return 'red'
  if (days === 0) return 'red'
  if (days <= 2) return 'red'
  if (days <= 6) return 'orange'
  return 'teal'
}

// ===== BASE WEIGHTS =====

const BASE_WEIGHT = {
  assessment: 10,
  fyp: 8,
  meeting: 6,
  task: 5,
  admin: 4,
}

// ===== SEMESTER PROGRESS =====

export function getSemesterProgress() {
  const now = today()
  const msPerWeek = 7 * 24 * 60 * 60 * 1000
  const elapsed = now - SEMESTER_START
  const weekNumber = Math.min(Math.max(Math.floor(elapsed / msPerWeek) + 1, 1), SEMESTER_WEEKS)
  const progress = Math.min(Math.max((elapsed / (SEMESTER_WEEKS * msPerWeek)) * 100, 0), 100)
  return { weekNumber, progress: Math.round(progress), totalWeeks: SEMESTER_WEEKS }
}

// ===== HELPER: get enrolled students for an assessment =====

function getEnrolledStudents(assessment, students, courses) {
  const course = courses.find(c => c.id === assessment.courseId)
  if (!course) return []
  return students.filter(s => s.enrolledCourses.includes(assessment.courseId))
}

function isFullyMarked(assessment, students, courses) {
  const enrolled = getEnrolledStudents(assessment, students, courses)
  if (enrolled.length === 0) return true
  return enrolled.every(s => s.marks[assessment.id] !== undefined && s.marks[assessment.id] !== null && s.marks[assessment.id] !== '')
}

function getMarkedCount(assessment, students, courses) {
  const enrolled = getEnrolledStudents(assessment, students, courses)
  return enrolled.filter(s => s.marks[assessment.id] !== undefined && s.marks[assessment.id] !== '' && s.marks[assessment.id] !== null).length
}

// ===== RULE IMPLEMENTATIONS =====

function runR01(assessments, students, courses) {
  const alerts = []
  assessments.forEach(a => {
    if (a.status === 'completed') return
    const days = daysUntil(a.dueDate)
    if (days === null) return
    if (days > 3) return  // only fire if overdue or within 3 days

    const course = courses.find(c => c.id === a.courseId)
    const courseName = course ? course.code : a.courseId
    const enrolled = getEnrolledStudents(a, students, courses)
    const markedCount = getMarkedCount(a, students, courses)

    // Fire if not fully marked
    if (markedCount < enrolled.length) {
      const isOverdue = days <= 0
      const text = isOverdue
        ? `Marking overdue: ${courseName} — ${a.name}`
        : `Marking due: ${courseName} — ${a.name} in ${days} day${days === 1 ? '' : 's'}`

      let r01Bump
      if (days <= 0) r01Bump = 20
      else if (days === 1) r01Bump = 15
      else if (days === 2) r01Bump = 10
      else r01Bump = 5  // 3 days

      const score = BASE_WEIGHT.assessment + getUrgencyBump(days) + r01Bump

      alerts.push({
        id: `R01_${a.id}`,
        rule: 'R01',
        severity: 'high',
        text,
        link: '/teaching',
        score,
        days,
        meta: { assessment: a, markedCount, total: enrolled.length, courseName },
      })
    }
  })
  return alerts
}

function runR02(fyp) {
  const alerts = []
  fyp.forEach(student => {
    const log = student.supervisionLog || []
    if (log.length === 0) {
      // Never supervised
      const score = BASE_WEIGHT.fyp + 20 + 8 + 5  // urgency override +5 for never-supervised
      alerts.push({
        id: `R02_${student.id}`,
        rule: 'R02',
        severity: 'medium',
        text: `No supervision on record for ${student.name}`,
        link: '/fyp',
        score,
        meta: { student, neverSupervised: true },
      })
    } else {
      const sortedDates = log.map(e => e.date).filter(Boolean).sort().reverse()
      const lastDate = sortedDates[0]
      const daysAgo = daysSince(lastDate)
      if (daysAgo !== null && daysAgo > 14) {
        const score = BASE_WEIGHT.fyp + 8
        alerts.push({
          id: `R02_${student.id}`,
          rule: 'R02',
          severity: 'medium',
          text: `No supervision logged for ${student.name} in ${daysAgo} day${daysAgo === 1 ? '' : 's'}`,
          link: '/fyp',
          score,
          meta: { student, daysAgo, lastDate },
        })
      }
    }
  })
  return alerts
}

function runR03(tasks) {
  const alerts = []
  tasks.forEach(t => {
    if (t.status === 'done') return
    const days = daysUntil(t.dueDate)
    if (days !== null && days < 0) {
      const score = BASE_WEIGHT.task + 20 + 15
      alerts.push({
        id: `R03_${t.id}`,
        rule: 'R03',
        severity: 'high',
        text: `Overdue task: ${t.title}`,
        link: `/${t.moduleTag === 'fyp' ? 'fyp' : t.moduleTag === 'assessment' || t.moduleTag === 'teaching' ? 'teaching' : 'admin'}`,
        score,
        meta: { task: t },
      })
    }
  })
  return alerts
}

function runR04(fyp) {
  const alerts = []
  fyp.forEach(student => {
    student.milestones.forEach(m => {
      if (m.status === 'completed') return
      const days = daysUntil(m.dueDate)
      if (days !== null && days < 0) {
        const score = BASE_WEIGHT.fyp + 20 + 12
        alerts.push({
          id: `R04_${student.id}_${m.id}`,
          rule: 'R04',
          severity: 'high',
          text: `FYP milestone overdue: ${student.name} — ${m.name}`,
          link: '/fyp',
          score,
          meta: { student, milestone: m },
        })
      }
    })
  })
  return alerts
}

function runR05(meetings) {
  const alerts = []
  meetings.forEach(m => {
    const days = daysUntil(m.date)
    if (days !== null && days < 0) {
      if (!m.minutes || m.minutes.trim() === '') {
        alerts.push({
          id: `R05_${m.id}`,
          rule: 'R05',
          severity: 'low',
          text: `Minutes missing for meeting: ${m.title}`,
          link: '/admin',
          score: BASE_WEIGHT.meeting + 5,
          meta: { meeting: m },
        })
      }
    }
  })
  return alerts
}

function runR06(actionItems) {
  const alerts = []
  actionItems.forEach(item => {
    if (item.status === 'done') return
    const days = daysUntil(item.dueDate)
    if (days !== null && days < 0) {
      const score = BASE_WEIGHT.admin + 20 + 7
      alerts.push({
        id: `R06_${item.id}`,
        rule: 'R06',
        severity: 'medium',
        text: `Action item overdue: ${item.item}`,
        link: '/admin',
        score,
        meta: { item },
      })
    }
  })
  return alerts
}

function runR07(assessments, fyp, meetings, tasks, courses) {
  const alerts = []
  const counts = {}

  // Look ahead 7 days
  for (let i = 0; i < 7; i++) {
    const d = new Date(today())
    d.setDate(d.getDate() + i)
    const dateStr = d.toISOString().split('T')[0]
    counts[dateStr] = { assessments: 0, fypMilestones: 0, meetings: 0, tasks: 0, lessons: 0, total: 0 }
  }

  // Source 1: lesson plan weeks (derive week start date from semester)
  const msPerWeek = 7 * 24 * 60 * 60 * 1000
  courses.forEach(course => {
    course.lessonPlan.forEach(row => {
      if (row.status === 'Delivered') return
      const weekStart = new Date(SEMESTER_START.getTime() + (row.week - 1) * msPerWeek)
      const dateStr = weekStart.toISOString().split('T')[0]
      if (counts[dateStr]) {
        counts[dateStr].lessons++
        counts[dateStr].total++
      }
    })
  })

  // Source 2: assessment due dates
  assessments.forEach(a => {
    if (a.status === 'completed') return
    if (counts[a.dueDate] !== undefined) {
      counts[a.dueDate].assessments++
      counts[a.dueDate].total++
    }
  })

  // Source 3: FYP milestones
  fyp.forEach(student => {
    student.milestones.forEach(m => {
      if (m.status === 'completed') return
      if (counts[m.dueDate] !== undefined) {
        counts[m.dueDate].fypMilestones++
        counts[m.dueDate].total++
      }
    })
  })

  // Source 4: meetings
  meetings.forEach(m => {
    if (counts[m.date] !== undefined) {
      counts[m.date].meetings++
      counts[m.date].total++
    }
  })

  // Source 5: pending tasks
  tasks.forEach(t => {
    if (t.status === 'done') return
    if (counts[t.dueDate] !== undefined) {
      counts[t.dueDate].tasks++
      counts[t.dueDate].total++
    }
  })

  // Generate alerts for days exceeding threshold
  Object.entries(counts).forEach(([dateStr, c]) => {
    if (c.total > 4) {
      const parts = []
      if (c.assessments > 0) parts.push(`${c.assessments} assessment${c.assessments > 1 ? 's' : ''}`)
      if (c.fypMilestones > 0) parts.push(`${c.fypMilestones} FYP milestone${c.fypMilestones > 1 ? 's' : ''}`)
      if (c.meetings > 0) parts.push(`${c.meetings} meeting${c.meetings > 1 ? 's' : ''}`)
      if (c.tasks > 0) parts.push(`${c.tasks} task${c.tasks > 1 ? 's' : ''}`)
      if (c.lessons > 0) parts.push(`${c.lessons} lesson${c.lessons > 1 ? 's' : ''}`)

      alerts.push({
        id: `R07_${dateStr}`,
        rule: 'R07',
        severity: 'low',
        text: `Heavy workload on ${formatDate(dateStr)} — ${parts.join(', ')}`,
        link: '/',
        score: BASE_WEIGHT.admin + 3,
        meta: { dateStr, counts: c },
      })
    }
  })

  return alerts
}

function runR08(cqiEntries, courses) {
  const alerts = []
  cqiEntries.forEach(entry => {
    if (entry.status !== 'draft') return
    const daysOld = daysSince(entry.createdDate)
    if (daysOld !== null && daysOld > 30) {
      const course = courses.find(c => c.id === entry.courseId)
      const courseName = course ? `${course.code} — ${course.name}` : entry.courseId
      alerts.push({
        id: `R08_${entry.id}`,
        rule: 'R08',
        severity: 'low',
        text: `CQI record pending review: ${courseName}`,
        link: '/admin',
        score: BASE_WEIGHT.admin + 4,
        meta: { entry, daysOld },
      })
    }
  })
  return alerts
}

// ===== WORKLOAD STATS =====

function computeStats(data) {
  const { tasks, assessments, students, fyp, courses } = data

  // Weekly tasks (next 8 weeks)
  const weeklyData = []
  const msPerWeek = 7 * 24 * 60 * 60 * 1000
  for (let i = 0; i < 8; i++) {
    const weekStart = new Date(today().getTime() + i * msPerWeek)
    const weekEnd = new Date(weekStart.getTime() + msPerWeek)
    const weekLabel = `W${i === 0 ? ' Now' : `+${i}`}`
    let count = 0
    tasks.forEach(t => {
      if (t.status === 'done') return
      const d = parseDate(t.dueDate)
      if (d && d >= weekStart && d < weekEnd) count++
    })
    assessments.forEach(a => {
      if (a.status === 'completed') return
      const d = parseDate(a.dueDate)
      if (d && d >= weekStart && d < weekEnd) count++
    })
    weeklyData.push({ week: weekLabel, count })
  }

  // Module breakdown (pending items only)
  const moduleBreakdown = { Teaching: 0, Assessment: 0, FYP: 0, Admin: 0 }
  tasks.forEach(t => {
    if (t.status === 'done') return
    if (t.moduleTag === 'teaching') moduleBreakdown.Teaching++
    else if (t.moduleTag === 'assessment') moduleBreakdown.Assessment++
    else if (t.moduleTag === 'fyp') moduleBreakdown.FYP++
    else moduleBreakdown.Admin++
  })
  assessments.forEach(a => {
    if (a.status !== 'completed') moduleBreakdown.Assessment++
  })
  const activeFyp = fyp.filter(f => f.status !== 'completed')
  activeFyp.forEach(() => moduleBreakdown.FYP++)

  // Semester health score
  const totalTasks = tasks.length
  const doneTasks = tasks.filter(t => t.status === 'done').length
  const taskScore = totalTasks > 0 ? (doneTasks / totalTasks) * 100 : 100

  const totalAssessments = assessments.length
  const completedAssessments = assessments.filter(a => a.status === 'completed').length
  const assessmentScore = totalAssessments > 0 ? (completedAssessments / totalAssessments) * 100 : 100

  const totalMilestones = fyp.flatMap(f => f.milestones).length
  const completedMilestones = fyp.flatMap(f => f.milestones).filter(m => m.status === 'completed').length
  const milestoneScore = totalMilestones > 0 ? (completedMilestones / totalMilestones) * 100 : 100

  const healthScore = Math.round((taskScore * 0.3) + (assessmentScore * 0.4) + (milestoneScore * 0.3))

  // Summary counts
  const pendingMarkings = assessments.filter(a => {
    if (a.status === 'completed') return false
    const enrolled = students.filter(s => s.enrolledCourses.includes(a.courseId))
    return enrolled.some(s => s.marks[a.id] === undefined || s.marks[a.id] === '')
  }).length

  const activeFypCount = fyp.filter(f => f.status !== 'completed').length
  const overdueTasks = tasks.filter(t => t.status === 'pending' && daysUntil(t.dueDate) !== null && daysUntil(t.dueDate) < 0).length
  const meetingsThisWeek = data.admin.meetings.filter(m => {
    const days = daysUntil(m.date)
    return days !== null && days >= 0 && days < 7
  }).length

  return {
    weeklyData,
    moduleBreakdown,
    healthScore,
    summary: {
      activeCourses: courses.length,
      pendingMarkings,
      activeFypCount,
      meetingsThisWeek,
      overdueTasks,
    },
  }
}

// ===== MAIN ENTRY POINT =====

export function runAnalysis(data) {
  const { courses, students, assessments, fyp, admin, tasks } = data

  const r01 = runR01(assessments, students, courses)
  const r02 = runR02(fyp)
  const r03 = runR03(tasks)
  const r04 = runR04(fyp)
  const r05 = runR05(admin.meetings)
  const r06 = runR06(admin.actionItems)
  const r07 = runR07(assessments, fyp, admin.meetings, tasks, courses)
  const r08 = runR08(admin.cqiEntries, courses)

  const allAlerts = [...r01, ...r02, ...r03, ...r04, ...r05, ...r06, ...r07, ...r08]

  // Priority list: deduplicate and sort by score descending, take top 10
  const priorityList = [...allAlerts]
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)

  // Alerts grouped by severity
  const alerts = {
    high: allAlerts.filter(a => a.severity === 'high'),
    medium: allAlerts.filter(a => a.severity === 'medium'),
    low: allAlerts.filter(a => a.severity === 'low'),
    all: allAlerts,
  }

  const stats = computeStats(data)

  return { alerts, priorityList, stats }
}

// ===== DEADLINE LIST (for Dashboard) =====

export function getUpcomingDeadlines(data) {
  const { assessments, tasks, fyp } = data
  const items = []

  assessments.forEach(a => {
    if (a.status === 'completed') return
    const days = daysUntil(a.dueDate)
    if (days === null) return
    const course = data.courses.find(c => c.id === a.courseId)
    items.push({
      id: a.id,
      label: `${course?.code || ''} — ${a.name}`,
      dueDate: a.dueDate,
      days,
      type: 'Assessment',
      link: '/teaching',
    })
  })

  tasks.forEach(t => {
    if (t.status === 'done') return
    const days = daysUntil(t.dueDate)
    if (days === null) return
    items.push({
      id: t.id,
      label: t.title,
      dueDate: t.dueDate,
      days,
      type: 'Task',
      link: '/teaching',
    })
  })

  fyp.forEach(student => {
    student.milestones.forEach(m => {
      if (m.status === 'completed') return
      const days = daysUntil(m.dueDate)
      if (days === null) return
      items.push({
        id: `${student.id}_${m.id}`,
        label: `FYP: ${student.name} — ${m.name}`,
        dueDate: m.dueDate,
        days,
        type: 'FYP',
        link: '/fyp',
      })
    })
  })

  return items
    .sort((a, b) => a.days - b.days)
    .slice(0, 7)
}
