// SEED DATA — fyp.js
// 8 FYP students with varying statuses to trigger Smart Assistant rules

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

export const seedFyp = [
  {
    id: 'f1',
    name: 'Amirul Hazwan bin Zainol',
    matricNumber: 'DP210045',
    projectTitle: 'IoT-Based Energy Monitoring System for Campus Buildings',
    status: 'on-track',
    milestones: [
      { id: 'm1', name: 'Proposal', dueDate: daysAgo(90), status: 'completed' },
      { id: 'm2', name: 'Literature Review', dueDate: daysAgo(60), status: 'completed' },
      { id: 'm3', name: 'Methodology', dueDate: daysAgo(30), status: 'completed' },
      { id: 'm4', name: 'Data Collection', dueDate: daysFromNow(14), status: 'in-progress' },
      { id: 'm5', name: 'Final Submission', dueDate: daysFromNow(60), status: 'pending' },
    ],
    supervisionLog: [
      { id: 'sl1', date: daysAgo(28), summary: 'Reviewed Chapter 1 draft. Good progress on literature review.', nextSteps: 'Begin system design and hardware selection.', nextMeetingDate: daysAgo(14) },
      { id: 'sl2', date: daysAgo(14), summary: 'Discussed IoT hardware selection — ESP32 chosen. Circuit diagram reviewed.', nextSteps: 'Complete prototype wiring and initial code.', nextMeetingDate: daysAgo(0) },
      { id: 'sl3', date: daysAgo(5), summary: 'Prototype demonstrated. Data transmission to server working.', nextSteps: 'Collect 2 weeks of real data for analysis.', nextMeetingDate: daysFromNow(7) },
    ],
    viva: { date: daysFromNow(75), examiners: ['Prof. Dr. Rashid bin Hamdan', 'En. Faizal bin Musa'], result: 'pending' },
  },
  {
    id: 'f2',
    name: 'Siti Mardhiyyah binti Idris',
    matricNumber: 'DP210052',
    projectTitle: 'Design of a Smart Home Automation System Using PLC',
    status: 'on-track',
    milestones: [
      { id: 'm1', name: 'Proposal', dueDate: daysAgo(85), status: 'completed' },
      { id: 'm2', name: 'Literature Review', dueDate: daysAgo(55), status: 'completed' },
      { id: 'm3', name: 'Methodology', dueDate: daysAgo(25), status: 'completed' },
      { id: 'm4', name: 'Data Collection', dueDate: daysFromNow(20), status: 'in-progress' },
      { id: 'm5', name: 'Final Submission', dueDate: daysFromNow(65), status: 'pending' },
    ],
    supervisionLog: [
      { id: 'sl1', date: daysAgo(35), summary: 'Reviewed proposal. Topic refined to focus on residential use.', nextSteps: 'Draft literature review chapters.', nextMeetingDate: daysAgo(21) },
      { id: 'sl2', date: daysAgo(21), summary: 'Literature review 70% complete. PLC model selected.', nextSteps: 'Complete Chapter 2 and begin Chapter 3.', nextMeetingDate: daysAgo(10) },
      { id: 'sl3', date: daysAgo(8), summary: 'Methodology finalised. Ladder logic design reviewed.', nextSteps: 'Begin implementation on PLC trainer kit.', nextMeetingDate: daysFromNow(5) },
    ],
    viva: { date: daysFromNow(80), examiners: ['Dr. Norhaida binti Ghazali', 'En. Zulhelmi bin Zakaria'], result: 'pending' },
  },
  {
    id: 'f3',
    name: 'Mohd Firdaus bin Hashim',
    matricNumber: 'DP210031',
    projectTitle: 'Development of a Solar-Powered Water Quality Monitoring System',
    status: 'at-risk',
    milestones: [
      { id: 'm1', name: 'Proposal', dueDate: daysAgo(90), status: 'completed' },
      { id: 'm2', name: 'Literature Review', dueDate: daysAgo(60), status: 'completed' },
      { id: 'm3', name: 'Methodology', dueDate: daysAgo(30), status: 'in-progress' },
      { id: 'm4', name: 'Data Collection', dueDate: daysFromNow(10), status: 'pending' },
      { id: 'm5', name: 'Final Submission', dueDate: daysFromNow(55), status: 'pending' },
    ],
    supervisionLog: [
      { id: 'sl1', date: daysAgo(45), summary: 'Initial meeting. Research objectives clarified.', nextSteps: 'Complete literature review by next session.', nextMeetingDate: daysAgo(30) },
      { id: 'sl2', date: daysAgo(30), summary: 'Chapter 2 submitted but needs more depth in sensor technologies.', nextSteps: 'Revise Chapter 2 and start Chapter 3.', nextMeetingDate: daysAgo(16) },
    ],
    viva: { date: null, examiners: [], result: 'pending' },
  },
  {
    id: 'f4',
    name: 'Nurul Nadiah binti Kamarul Zaman',
    matricNumber: 'DP210067',
    projectTitle: 'Automatic Power Factor Correction System for Industrial Load',
    status: 'at-risk',
    milestones: [
      { id: 'm1', name: 'Proposal', dueDate: daysAgo(95), status: 'completed' },
      { id: 'm2', name: 'Literature Review', dueDate: daysAgo(65), status: 'completed' },
      { id: 'm3', name: 'Methodology', dueDate: daysAgo(35), status: 'completed' },
      { id: 'm4', name: 'Data Collection', dueDate: daysAgo(5), status: 'in-progress' },
      { id: 'm5', name: 'Final Submission', dueDate: daysFromNow(50), status: 'pending' },
    ],
    supervisionLog: [
      { id: 'sl1', date: daysAgo(50), summary: 'Proposal approved. Good understanding of power factor theory.', nextSteps: 'Start hardware prototype.', nextMeetingDate: daysAgo(35) },
      { id: 'sl2', date: daysAgo(35), summary: 'Chapter 3 submitted. Prototype circuit under construction.', nextSteps: 'Complete prototype and start testing.', nextMeetingDate: daysAgo(20) },
      { id: 'sl3', date: daysAgo(20), summary: 'Prototype has issues with capacitor bank sizing. Needs redesign.', nextSteps: 'Revise circuit design and retest.', nextMeetingDate: daysAgo(0) },
    ],
    viva: { date: null, examiners: [], result: 'pending' },
  },
  {
    id: 'f5',
    name: 'Khairul Anwar bin Mohd Fauzi',
    matricNumber: 'DP210019',
    projectTitle: 'Design of a Variable Speed Drive for Three-Phase Induction Motor',
    status: 'completed',
    milestones: [
      { id: 'm1', name: 'Proposal', dueDate: daysAgo(120), status: 'completed' },
      { id: 'm2', name: 'Literature Review', dueDate: daysAgo(90), status: 'completed' },
      { id: 'm3', name: 'Methodology', dueDate: daysAgo(60), status: 'completed' },
      { id: 'm4', name: 'Data Collection', dueDate: daysAgo(30), status: 'completed' },
      { id: 'm5', name: 'Final Submission', dueDate: daysAgo(7), status: 'completed' },
    ],
    supervisionLog: [
      { id: 'sl1', date: daysAgo(90), summary: 'Literature review complete. MATLAB simulation designed.', nextSteps: 'Begin hardware implementation.', nextMeetingDate: daysAgo(75) },
      { id: 'sl2', date: daysAgo(60), summary: 'Hardware prototype working. PWM signals verified on oscilloscope.', nextSteps: 'Full load testing.', nextMeetingDate: daysAgo(45) },
      { id: 'sl3', date: daysAgo(30), summary: 'All test results obtained. Final report writing.', nextSteps: 'Submit final report and prepare viva slides.', nextMeetingDate: daysAgo(14) },
      { id: 'sl4', date: daysAgo(10), summary: 'Final report reviewed. Minor corrections required.', nextSteps: 'Submit corrected report.', nextMeetingDate: daysAgo(0) },
    ],
    viva: { date: daysAgo(5), examiners: ['Assoc. Prof. Dr. Zainudin bin Ahmad', 'Dr. Hafiza binti Rashid'], result: 'pass' },
  },
  {
    id: 'f6',
    name: 'Fatin Aqilah binti Mohd Rozi',
    matricNumber: 'DP210078',
    projectTitle: 'Real-Time Monitoring of Electrical Parameters Using LabVIEW',
    status: 'on-track',
    milestones: [
      { id: 'm1', name: 'Proposal', dueDate: daysAgo(80), status: 'completed' },
      { id: 'm2', name: 'Literature Review', dueDate: daysAgo(50), status: 'completed' },
      { id: 'm3', name: 'Methodology', dueDate: daysAgo(20), status: 'completed' },
      { id: 'm4', name: 'Data Collection', dueDate: daysFromNow(18), status: 'in-progress' },
      { id: 'm5', name: 'Final Submission', dueDate: daysFromNow(63), status: 'pending' },
    ],
    supervisionLog: [
      { id: 'sl1', date: daysAgo(22), summary: 'Chapter 3 reviewed. LabVIEW VI design discussed.', nextSteps: 'Complete VI and begin data acquisition.', nextMeetingDate: daysAgo(10) },
      { id: 'sl2', date: daysAgo(9), summary: 'LabVIEW front panel completed. DAQ card connected.', nextSteps: 'Calibrate sensors and begin data collection.', nextMeetingDate: daysFromNow(5) },
    ],
    viva: { date: daysFromNow(78), examiners: [], result: 'pending' },
  },
  {
    id: 'f7',
    name: 'Muhamad Hafizuddin bin Osman',
    matricNumber: 'DP210088',
    projectTitle: 'Development of a Buck-Boost Converter for Renewable Energy Applications',
    status: 'at-risk',
    milestones: [
      { id: 'm1', name: 'Proposal', dueDate: daysAgo(100), status: 'completed' },
      { id: 'm2', name: 'Literature Review', dueDate: daysAgo(70), status: 'completed' },
      { id: 'm3', name: 'Methodology', dueDate: daysAgo(40), status: 'in-progress' },
      { id: 'm4', name: 'Data Collection', dueDate: daysFromNow(5), status: 'pending' },
      { id: 'm5', name: 'Final Submission', dueDate: daysFromNow(45), status: 'pending' },
    ],
    supervisionLog: [
      { id: 'sl1', date: daysAgo(70), summary: 'Literature review submitted. Converter topology selected.', nextSteps: 'Draft methodology chapter.', nextMeetingDate: daysAgo(55) },
    ],
    viva: { date: null, examiners: [], result: 'pending' },
  },
  {
    id: 'f8',
    name: 'Nur Syafiqah binti Abdul Rahman',
    matricNumber: 'DP210094',
    projectTitle: 'Wireless Sensor Network for Structural Health Monitoring',
    status: 'on-track',
    milestones: [
      { id: 'm1', name: 'Proposal', dueDate: daysAgo(75), status: 'completed' },
      { id: 'm2', name: 'Literature Review', dueDate: daysAgo(45), status: 'completed' },
      { id: 'm3', name: 'Methodology', dueDate: daysAgo(15), status: 'completed' },
      { id: 'm4', name: 'Data Collection', dueDate: daysFromNow(22), status: 'in-progress' },
      { id: 'm5', name: 'Final Submission', dueDate: daysFromNow(67), status: 'pending' },
    ],
    supervisionLog: [],  // Never supervised — triggers R02 never-supervised rule
    viva: { date: null, examiners: [], result: 'pending' },
  },
]
