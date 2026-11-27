// useLocalData.js — Central data hook for Lecturer WorkHub
// All reads and mutations go through this hook. Seed files are only used on first run.

import { useState, useCallback } from 'react'
import { seedCourses } from '../data/courses'
import { seedStudents } from '../data/students'
import { seedAssessments } from '../data/assessments'
import { seedFyp } from '../data/fyp'
import { seedAdmin } from '../data/admin'
import { seedTasks } from '../data/tasks'

const KEYS = {
  courses: 'lw_courses',
  students: 'lw_students',
  assessments: 'lw_assessments',
  fyp: 'lw_fyp',
  admin: 'lw_admin',
  tasks: 'lw_tasks',
  activity: 'lw_activity',
}

function readKey(key) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeKey(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

function initStorage() {
  if (readKey(KEYS.courses) === null) writeKey(KEYS.courses, seedCourses)
  if (readKey(KEYS.students) === null) writeKey(KEYS.students, seedStudents)
  if (readKey(KEYS.assessments) === null) writeKey(KEYS.assessments, seedAssessments)
  if (readKey(KEYS.fyp) === null) writeKey(KEYS.fyp, seedFyp)
  if (readKey(KEYS.admin) === null) writeKey(KEYS.admin, seedAdmin)
  if (readKey(KEYS.tasks) === null) writeKey(KEYS.tasks, seedTasks)
  if (readKey(KEYS.activity) === null) writeKey(KEYS.activity, [])
}

function loadAll() {
  initStorage()
  return {
    courses: readKey(KEYS.courses),
    students: readKey(KEYS.students),
    assessments: readKey(KEYS.assessments),
    fyp: readKey(KEYS.fyp),
    admin: readKey(KEYS.admin),
    tasks: readKey(KEYS.tasks),
    activity: readKey(KEYS.activity),
  }
}

export function resetToSeed() {
  Object.values(KEYS).forEach(k => localStorage.removeItem(k))
  localStorage.removeItem(KEYS.courses)
  writeKey(KEYS.courses, seedCourses)
  writeKey(KEYS.students, seedStudents)
  writeKey(KEYS.assessments, seedAssessments)
  writeKey(KEYS.fyp, seedFyp)
  writeKey(KEYS.admin, seedAdmin)
  writeKey(KEYS.tasks, seedTasks)
  writeKey(KEYS.activity, [])
  window.location.reload()
}

function logActivity(activity, description, module) {
  const entry = {
    id: `act_${Date.now()}`,
    timestamp: new Date().toISOString(),
    description,
    module,
  }
  const updated = [entry, ...activity].slice(0, 50) // keep last 50
  writeKey(KEYS.activity, updated)
  return updated
}

export default function useLocalData() {
  const [data, setData] = useState(() => loadAll())

  const refresh = useCallback(() => {
    setData(loadAll())
  }, [])

  // ===== COURSES =====

  const updateCourse = useCallback((id, changes) => {
    const updated = data.courses.map(c => c.id === id ? { ...c, ...changes } : c)
    writeKey(KEYS.courses, updated)
    const activity = logActivity(data.activity, `Updated course: ${updated.find(c=>c.id===id)?.name}`, 'teaching')
    setData(prev => ({ ...prev, courses: updated, activity }))
  }, [data])

  // ===== STUDENTS =====

  const updateStudentMark = useCallback((studentId, assessmentId, mark) => {
    const updated = data.students.map(s => {
      if (s.id !== studentId) return s
      return { ...s, marks: { ...s.marks, [assessmentId]: mark } }
    })
    writeKey(KEYS.students, updated)
    setData(prev => ({ ...prev, students: updated }))
  }, [data])

  const bulkUpdateMarks = useCallback((assessmentId, marksMap) => {
    // marksMap: { studentId: mark }
    const updated = data.students.map(s => {
      if (marksMap[s.id] === undefined) return s
      return { ...s, marks: { ...s.marks, [assessmentId]: marksMap[s.id] } }
    })
    writeKey(KEYS.students, updated)
    const activity = logActivity(data.activity, `Marks saved for assessment ${assessmentId}`, 'assessment')
    setData(prev => ({ ...prev, students: updated, activity }))
  }, [data])

  // ===== ASSESSMENTS =====

  const updateAssessment = useCallback((id, changes) => {
    const updated = data.assessments.map(a => a.id === id ? { ...a, ...changes } : a)
    writeKey(KEYS.assessments, updated)
    const activity = logActivity(data.activity, `Updated assessment: ${updated.find(a=>a.id===id)?.name}`, 'assessment')
    setData(prev => ({ ...prev, assessments: updated, activity }))
  }, [data])

  // ===== FYP =====

  const updateFypStudent = useCallback((id, changes) => {
    const updated = data.fyp.map(f => f.id === id ? { ...f, ...changes } : f)
    writeKey(KEYS.fyp, updated)
    const activity = logActivity(data.activity, `Updated FYP student: ${updated.find(f=>f.id===id)?.name}`, 'fyp')
    setData(prev => ({ ...prev, fyp: updated, activity }))
  }, [data])

  const addSupervisionLog = useCallback((studentId, entry) => {
    const newEntry = { ...entry, id: `sl_${Date.now()}` }
    const updated = data.fyp.map(f => {
      if (f.id !== studentId) return f
      return { ...f, supervisionLog: [...f.supervisionLog, newEntry] }
    })
    writeKey(KEYS.fyp, updated)
    const student = updated.find(f => f.id === studentId)
    const activity = logActivity(data.activity, `Supervision log added for ${student?.name}`, 'fyp')
    setData(prev => ({ ...prev, fyp: updated, activity }))
  }, [data])

  const updateMilestone = useCallback((studentId, milestoneId, changes) => {
    const updated = data.fyp.map(f => {
      if (f.id !== studentId) return f
      return {
        ...f,
        milestones: f.milestones.map(m => m.id === milestoneId ? { ...m, ...changes } : m)
      }
    })
    writeKey(KEYS.fyp, updated)
    setData(prev => ({ ...prev, fyp: updated }))
  }, [data])

  const updateVivaInfo = useCallback((studentId, vivaData) => {
    const updated = data.fyp.map(f => {
      if (f.id !== studentId) return f
      return { ...f, viva: { ...f.viva, ...vivaData } }
    })
    writeKey(KEYS.fyp, updated)
    setData(prev => ({ ...prev, fyp: updated }))
  }, [data])

  // ===== ADMIN — MEETINGS =====

  const addMeeting = useCallback((meeting) => {
    const newMeeting = { ...meeting, id: `mt_${Date.now()}`, actionItemIds: [] }
    const updated = { ...data.admin, meetings: [...data.admin.meetings, newMeeting] }
    writeKey(KEYS.admin, updated)
    const activity = logActivity(data.activity, `New meeting added: ${meeting.title}`, 'admin')
    setData(prev => ({ ...prev, admin: updated, activity }))
  }, [data])

  const updateMeeting = useCallback((id, changes) => {
    const updated = {
      ...data.admin,
      meetings: data.admin.meetings.map(m => m.id === id ? { ...m, ...changes } : m)
    }
    writeKey(KEYS.admin, updated)
    setData(prev => ({ ...prev, admin: updated }))
  }, [data])

  // ===== ADMIN — ACTION ITEMS =====

  const addActionItem = useCallback((item) => {
    const newItem = { ...item, id: `ai_${Date.now()}` }
    const updated = { ...data.admin, actionItems: [...data.admin.actionItems, newItem] }
    // Link to meeting if sourceMeetingId provided
    if (item.sourceMeetingId) {
      updated.meetings = data.admin.meetings.map(m =>
        m.id === item.sourceMeetingId
          ? { ...m, actionItemIds: [...m.actionItemIds, newItem.id] }
          : m
      )
    }
    writeKey(KEYS.admin, updated)
    const activity = logActivity(data.activity, `Action item added: ${item.item.substring(0, 50)}`, 'admin')
    setData(prev => ({ ...prev, admin: updated, activity }))
  }, [data])

  const updateActionItem = useCallback((id, changes) => {
    const updated = {
      ...data.admin,
      actionItems: data.admin.actionItems.map(a => a.id === id ? { ...a, ...changes } : a)
    }
    writeKey(KEYS.admin, updated)
    setData(prev => ({ ...prev, admin: updated }))
  }, [data])

  // ===== ADMIN — NOTICES =====

  const addNotice = useCallback((notice) => {
    const newNotice = { ...notice, id: `n_${Date.now()}`, read: false, pinned: false }
    const updated = { ...data.admin, notices: [newNotice, ...data.admin.notices] }
    writeKey(KEYS.admin, updated)
    const activity = logActivity(data.activity, `Notice posted: ${notice.title}`, 'admin')
    setData(prev => ({ ...prev, admin: updated, activity }))
  }, [data])

  const updateNotice = useCallback((id, changes) => {
    const updated = {
      ...data.admin,
      notices: data.admin.notices.map(n => n.id === id ? { ...n, ...changes } : n)
    }
    writeKey(KEYS.admin, updated)
    setData(prev => ({ ...prev, admin: updated }))
  }, [data])

  // ===== ADMIN — CQI =====

  const addCqiEntry = useCallback((entry) => {
    const newEntry = { ...entry, id: `cqi_${Date.now()}`, createdDate: new Date().toISOString().split('T')[0] }
    const updated = { ...data.admin, cqiEntries: [...data.admin.cqiEntries, newEntry] }
    writeKey(KEYS.admin, updated)
    const activity = logActivity(data.activity, `CQI entry added for course ${entry.courseId}`, 'admin')
    setData(prev => ({ ...prev, admin: updated, activity }))
  }, [data])

  const updateCqiEntry = useCallback((id, changes) => {
    const updated = {
      ...data.admin,
      cqiEntries: data.admin.cqiEntries.map(e => e.id === id ? { ...e, ...changes } : e)
    }
    writeKey(KEYS.admin, updated)
    setData(prev => ({ ...prev, admin: updated }))
  }, [data])

  // ===== ADMIN — ETAC =====

  const addEtacEntry = useCallback((entry) => {
    const newEntry = { ...entry, id: `etac_${Date.now()}` }
    const updated = { ...data.admin, etacEntries: [...data.admin.etacEntries, newEntry] }
    writeKey(KEYS.admin, updated)
    setData(prev => ({ ...prev, admin: updated }))
  }, [data])

  const updateEtacEntry = useCallback((id, changes) => {
    const updated = {
      ...data.admin,
      etacEntries: data.admin.etacEntries.map(e => e.id === id ? { ...e, ...changes } : e)
    }
    writeKey(KEYS.admin, updated)
    setData(prev => ({ ...prev, admin: updated }))
  }, [data])

  // ===== TASKS =====

  const addTask = useCallback((task) => {
    const newTask = { ...task, id: `t_${Date.now()}`, createdDate: new Date().toISOString().split('T')[0] }
    const updated = [newTask, ...data.tasks]
    writeKey(KEYS.tasks, updated)
    const activity = logActivity(data.activity, `Task added: ${task.title}`, task.moduleTag)
    setData(prev => ({ ...prev, tasks: updated, activity }))
  }, [data])

  const updateTask = useCallback((id, changes) => {
    const updated = data.tasks.map(t => t.id === id ? { ...t, ...changes } : t)
    writeKey(KEYS.tasks, updated)
    setData(prev => ({ ...prev, tasks: updated }))
  }, [data])

  const removeTask = useCallback((id) => {
    const updated = data.tasks.filter(t => t.id !== id)
    writeKey(KEYS.tasks, updated)
    setData(prev => ({ ...prev, tasks: updated }))
  }, [data])

  return {
    data,
    refresh,
    // courses
    updateCourse,
    // students
    updateStudentMark,
    bulkUpdateMarks,
    // assessments
    updateAssessment,
    // fyp
    updateFypStudent,
    addSupervisionLog,
    updateMilestone,
    updateVivaInfo,
    // admin
    addMeeting,
    updateMeeting,
    addActionItem,
    updateActionItem,
    addNotice,
    updateNotice,
    addCqiEntry,
    updateCqiEntry,
    addEtacEntry,
    updateEtacEntry,
    // tasks
    addTask,
    updateTask,
    removeTask,
  }
}
