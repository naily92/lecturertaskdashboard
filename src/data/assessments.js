// SEED DATA — assessments.js
// Assessments for all 5 courses
// Dates are relative — some overdue, some upcoming, to trigger Smart Assistant rules

function daysFromNow(n) {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return d.toISOString().split('T')[0]
}

export const seedAssessments = [
  // --- Course c1: Circuit Analysis ---
  {
    id: 'a1c1',
    courseId: 'c1',
    name: 'Assignment 1 — DC Circuit Analysis',
    type: 'assignment',
    dueDate: daysFromNow(-21),
    weightage: 10,
    rubric: [
      { criterion: 'Circuit diagram correctness', maxMarks: 30 },
      { criterion: 'Calculation accuracy', maxMarks: 40 },
      { criterion: 'Presentation and format', maxMarks: 30 },
    ],
    status: 'completed',
  },
  {
    id: 'a2c1',
    courseId: 'c1',
    name: 'Assignment 2 — AC Circuit Analysis',
    type: 'assignment',
    dueDate: daysFromNow(-7),
    weightage: 10,
    rubric: [
      { criterion: 'Circuit diagram correctness', maxMarks: 30 },
      { criterion: 'Calculation accuracy', maxMarks: 40 },
      { criterion: 'Presentation and format', maxMarks: 30 },
    ],
    status: 'in-progress',
  },
  {
    id: 'q1c1',
    courseId: 'c1',
    name: 'Quiz 1 — Theorems and Methods',
    type: 'quiz',
    dueDate: daysFromNow(2),
    weightage: 10,
    rubric: [
      { criterion: 'Problem solving', maxMarks: 70 },
      { criterion: 'Accuracy', maxMarks: 30 },
    ],
    status: 'pending',
  },
  {
    id: 'mt1c1',
    courseId: 'c1',
    name: 'Mid-Term Examination',
    type: 'midterm',
    dueDate: daysFromNow(14),
    weightage: 30,
    rubric: [
      { criterion: 'Section A — MCQ', maxMarks: 30 },
      { criterion: 'Section B — Structured', maxMarks: 70 },
    ],
    status: 'pending',
  },
  // --- Course c2: Digital Electronics ---
  {
    id: 'q1c2',
    courseId: 'c2',
    name: 'Quiz 1 — Logic Gates and Boolean Algebra',
    type: 'quiz',
    dueDate: daysFromNow(-14),
    weightage: 10,
    rubric: [
      { criterion: 'Boolean simplification', maxMarks: 50 },
      { criterion: 'Logic circuit drawing', maxMarks: 50 },
    ],
    status: 'completed',
  },
  {
    id: 'a1c2',
    courseId: 'c2',
    name: 'Assignment 1 — Combinational Circuit Design',
    type: 'assignment',
    dueDate: daysFromNow(-3),
    weightage: 15,
    rubric: [
      { criterion: 'Circuit design correctness', maxMarks: 50 },
      { criterion: 'Karnaugh map simplification', maxMarks: 30 },
      { criterion: 'Report quality', maxMarks: 20 },
    ],
    status: 'in-progress',
  },
  {
    id: 'q2c2',
    courseId: 'c2',
    name: 'Quiz 2 — Sequential Circuits',
    type: 'quiz',
    dueDate: daysFromNow(3),
    weightage: 10,
    rubric: [
      { criterion: 'Flip-flop analysis', maxMarks: 60 },
      { criterion: 'Timing diagrams', maxMarks: 40 },
    ],
    status: 'pending',
  },
  {
    id: 'mt1c2',
    courseId: 'c2',
    name: 'Mid-Term Examination',
    type: 'midterm',
    dueDate: daysFromNow(16),
    weightage: 25,
    rubric: [
      { criterion: 'Section A — Theory', maxMarks: 40 },
      { criterion: 'Section B — Problem Solving', maxMarks: 60 },
    ],
    status: 'pending',
  },
  // --- Course c3: Power Systems ---
  {
    id: 'a1c3',
    courseId: 'c3',
    name: 'Assignment 1 — Transmission Line Analysis',
    type: 'assignment',
    dueDate: daysFromNow(-10),
    weightage: 15,
    rubric: [
      { criterion: 'Parameter calculation', maxMarks: 40 },
      { criterion: 'Model analysis', maxMarks: 40 },
      { criterion: 'Simulation output', maxMarks: 20 },
    ],
    status: 'in-progress',
  },
  {
    id: 'q1c3',
    courseId: 'c3',
    name: 'Quiz 1 — Per-Unit System',
    type: 'quiz',
    dueDate: daysFromNow(1),
    weightage: 10,
    rubric: [
      { criterion: 'Per-unit conversion', maxMarks: 60 },
      { criterion: 'Problem solving', maxMarks: 40 },
    ],
    status: 'pending',
  },
  {
    id: 'mt1c3',
    courseId: 'c3',
    name: 'Mid-Term Examination',
    type: 'midterm',
    dueDate: daysFromNow(18),
    weightage: 30,
    rubric: [
      { criterion: 'Section A', maxMarks: 40 },
      { criterion: 'Section B', maxMarks: 60 },
    ],
    status: 'pending',
  },
  // --- Course c4: Microcontroller Systems ---
  {
    id: 'a1c4',
    courseId: 'c4',
    name: 'Lab Report 1 — GPIO Programming',
    type: 'assignment',
    dueDate: daysFromNow(-5),
    weightage: 10,
    rubric: [
      { criterion: 'Circuit connection', maxMarks: 30 },
      { criterion: 'Code quality', maxMarks: 40 },
      { criterion: 'Result and analysis', maxMarks: 30 },
    ],
    status: 'in-progress',
  },
  {
    id: 'a2c4',
    courseId: 'c4',
    name: 'Lab Report 2 — Timer and Interrupts',
    type: 'assignment',
    dueDate: daysFromNow(5),
    weightage: 10,
    rubric: [
      { criterion: 'Circuit connection', maxMarks: 30 },
      { criterion: 'Code quality', maxMarks: 40 },
      { criterion: 'Result and analysis', maxMarks: 30 },
    ],
    status: 'pending',
  },
  {
    id: 'q1c4',
    courseId: 'c4',
    name: 'Quiz 1 — Microcontroller Architecture',
    type: 'quiz',
    dueDate: daysFromNow(10),
    weightage: 10,
    rubric: [
      { criterion: 'Theory questions', maxMarks: 60 },
      { criterion: 'Programming problems', maxMarks: 40 },
    ],
    status: 'pending',
  },
  // --- Course c5: Engineering Mathematics II ---
  {
    id: 'q1c5',
    courseId: 'c5',
    name: 'Quiz 1 — Differential Equations',
    type: 'quiz',
    dueDate: daysFromNow(-18),
    weightage: 10,
    rubric: [
      { criterion: 'ODE solving', maxMarks: 70 },
      { criterion: 'Application problems', maxMarks: 30 },
    ],
    status: 'completed',
  },
  {
    id: 'a1c5',
    courseId: 'c5',
    name: 'Assignment 1 — Laplace Transform Applications',
    type: 'assignment',
    dueDate: daysFromNow(0),
    weightage: 15,
    rubric: [
      { criterion: 'Transform calculation', maxMarks: 50 },
      { criterion: 'Circuit application', maxMarks: 50 },
    ],
    status: 'pending',
  },
  {
    id: 'mt1c5',
    courseId: 'c5',
    name: 'Mid-Term Test',
    type: 'midterm',
    dueDate: daysFromNow(20),
    weightage: 25,
    rubric: [
      { criterion: 'Section A', maxMarks: 50 },
      { criterion: 'Section B', maxMarks: 50 },
    ],
    status: 'pending',
  },
]
