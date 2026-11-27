// SEED DATA — tasks.js
// 12 ad-hoc tasks with varying due dates and priorities

function daysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().split('T')[0]
}

function daysFromNow(n) {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return d.toISOString().split('T')[0]
}

export const seedTasks = [
  {
    id: 't1',
    title: 'Upload Quiz 1 marks for EE501 into eSPM system',
    moduleTag: 'assessment',
    dueDate: daysAgo(2),
    priority: 'high',
    status: 'pending',
    createdDate: daysAgo(7),
  },
  {
    id: 't2',
    title: 'Prepare presentation slides for Staff Development Seminar',
    moduleTag: 'admin',
    dueDate: daysFromNow(8),
    priority: 'medium',
    status: 'pending',
    createdDate: daysAgo(3),
  },
  {
    id: 't3',
    title: 'Review and return Assignment 1 feedback for EE502',
    moduleTag: 'teaching',
    dueDate: daysAgo(1),
    priority: 'high',
    status: 'pending',
    createdDate: daysAgo(10),
  },
  {
    id: 't4',
    title: 'Register courses on Turnitin platform',
    moduleTag: 'admin',
    dueDate: daysFromNow(5),
    priority: 'medium',
    status: 'pending',
    createdDate: daysAgo(2),
  },
  {
    id: 't5',
    title: 'Finalise viva schedule for FYP students',
    moduleTag: 'fyp',
    dueDate: daysFromNow(2),
    priority: 'high',
    status: 'pending',
    createdDate: daysAgo(5),
  },
  {
    id: 't6',
    title: 'Submit eBPP performance appraisal form',
    moduleTag: 'admin',
    dueDate: daysFromNow(14),
    priority: 'medium',
    status: 'pending',
    createdDate: daysAgo(1),
  },
  {
    id: 't7',
    title: 'Order replacement components for Microcontroller lab',
    moduleTag: 'teaching',
    dueDate: daysFromNow(7),
    priority: 'low',
    status: 'pending',
    createdDate: daysAgo(4),
  },
  {
    id: 't8',
    title: 'Complete EE401 course attendance records',
    moduleTag: 'teaching',
    dueDate: daysAgo(3),
    priority: 'medium',
    status: 'done',
    createdDate: daysAgo(14),
  },
  {
    id: 't9',
    title: 'Prepare Quiz 2 questions for EE502',
    moduleTag: 'assessment',
    dueDate: daysFromNow(4),
    priority: 'high',
    status: 'pending',
    createdDate: daysAgo(2),
  },
  {
    id: 't10',
    title: 'Attend IEEE webinar on Power Electronics',
    moduleTag: 'general',
    dueDate: daysFromNow(12),
    priority: 'low',
    status: 'pending',
    createdDate: daysAgo(1),
  },
  {
    id: 't11',
    title: 'Review Chapter 3 of f7 FYP student — Hafizuddin',
    moduleTag: 'fyp',
    dueDate: daysFromNow(3),
    priority: 'high',
    status: 'pending',
    createdDate: daysAgo(6),
  },
  {
    id: 't12',
    title: 'Submit updated syllabus for EE601 to department',
    moduleTag: 'admin',
    dueDate: daysFromNow(9),
    priority: 'medium',
    status: 'done',
    createdDate: daysAgo(14),
  },
]
