import React, { useState, useMemo } from 'react'
import useLocalData from '../hooks/useLocalData'
import { daysUntil, formatDate } from '../utils/priorityEngine'
import Badge from '../components/shared/Badge'
import EmptyState from '../components/shared/EmptyState'
import FormField from '../components/shared/FormField'
import Modal from '../components/shared/Modal'

// ==============================
// MEETINGS TAB
// ==============================

function MiniCalendar({ meetings, selectedDate, onSelectDate }) {
  const [viewDate, setViewDate] = useState(() => {
    const d = new Date()
    return { year: d.getFullYear(), month: d.getMonth() }
  })

  const { year, month } = viewDate
  const firstDay = new Date(year, month, 1).getDay() // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const monthLabel = new Date(year, month).toLocaleDateString('en-MY', { month: 'long', year: 'numeric' })

  const meetingDates = new Set(meetings.map(m => m.date))
  const todayStr = new Date().toISOString().split('T')[0]

  const cells = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  function getDateStr(d) {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
  }

  return (
    <div style={{ userSelect: 'none' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <button className="btn-icon" onClick={() => setViewDate(v => {
          const d = new Date(v.year, v.month - 1)
          return { year: d.getFullYear(), month: d.getMonth() }
        })}>◀</button>
        <span style={{ fontWeight: 600, fontSize: 14 }}>{monthLabel}</span>
        <button className="btn-icon" onClick={() => setViewDate(v => {
          const d = new Date(v.year, v.month + 1)
          return { year: d.getFullYear(), month: d.getMonth() }
        })}>▶</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2 }}>
        {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
          <div key={d} style={{ textAlign: 'center', fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', padding: '4px 0' }}>{d}</div>
        ))}
        {cells.map((d, i) => {
          if (!d) return <div key={`e${i}`} />
          const ds = getDateStr(d)
          const hasMeeting = meetingDates.has(ds)
          const isToday = ds === todayStr
          const isSelected = ds === selectedDate
          return (
            <div
              key={ds}
              onClick={() => onSelectDate(ds)}
              style={{
                textAlign: 'center', padding: '6px 2px', borderRadius: 4, cursor: 'pointer',
                fontSize: 13, fontWeight: hasMeeting ? 600 : 400,
                background: isSelected ? 'var(--color-blue)' :
                  isToday ? '#e8f1fc' : hasMeeting ? '#e0f5f3' : 'transparent',
                color: isSelected ? '#fff' : isToday ? 'var(--color-blue)' :
                  hasMeeting ? 'var(--color-teal)' : 'var(--color-text)',
                border: isToday && !isSelected ? '1px solid var(--color-blue)' : '1px solid transparent',
              }}
            >
              {d}
              {hasMeeting && !isSelected && <div style={{ width: 4, height: 4, background: 'var(--color-teal)', borderRadius: '50%', margin: '1px auto 0' }} />}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function AddMeetingForm({ onSave, onClose, courses }) {
  const [form, setForm] = useState({ title: '', date: '', time: '09:00', location: '', agenda: '', attendees: '' })
  const [errors, setErrors] = useState({})

  function validate() {
    const e = {}
    if (!form.title.trim()) e.title = 'Title is required'
    if (!form.date) e.date = 'Date is required'
    if (!form.time) e.time = 'Time is required'
    return e
  }

  function handleSubmit() {
    const e = validate()
    if (Object.keys(e).length > 0) { setErrors(e); return }
    onSave({ ...form, minutes: '' })
    onClose()
  }

  return (
    <Modal title="Add Meeting" onClose={onClose} footer={
      <>
        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={handleSubmit}>Save Meeting</button>
      </>
    }>
      <FormField label="Meeting Title" required error={errors.title}>
        <input className={`form-input ${errors.title ? 'error' : ''}`} value={form.title}
          onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="e.g. Jawatankuasa Peperiksaan" />
      </FormField>
      <div className="grid-2">
        <FormField label="Date" required error={errors.date}>
          <input type="date" className={`form-input ${errors.date ? 'error' : ''}`} value={form.date}
            onChange={e => setForm(p => ({ ...p, date: e.target.value }))} />
        </FormField>
        <FormField label="Time" required error={errors.time}>
          <input type="time" className={`form-input ${errors.time ? 'error' : ''}`} value={form.time}
            onChange={e => setForm(p => ({ ...p, time: e.target.value }))} />
        </FormField>
      </div>
      <FormField label="Location">
        <input className="form-input" value={form.location}
          onChange={e => setForm(p => ({ ...p, location: e.target.value }))} placeholder="e.g. Bilik Mesyuarat A" />
      </FormField>
      <FormField label="Attendees">
        <input className="form-input" value={form.attendees}
          onChange={e => setForm(p => ({ ...p, attendees: e.target.value }))} placeholder="Names separated by commas" />
      </FormField>
      <FormField label="Agenda">
        <textarea className="form-textarea" value={form.agenda}
          onChange={e => setForm(p => ({ ...p, agenda: e.target.value }))}
          placeholder="1. Item one&#10;2. Item two" />
      </FormField>
    </Modal>
  )
}

function MeetingDetailPanel({ meeting, updateMeeting, actionItems, addActionItem, onClose }) {
  const [minutes, setMinutes] = useState(meeting.minutes || '')
  const [saved, setSaved] = useState(false)
  const [showAddAction, setShowAddAction] = useState(false)
  const [actionForm, setActionForm] = useState({ item: '', owner: 'Dr. Ahmad bin Yusof', dueDate: '' })
  const [actionErrors, setActionErrors] = useState({})

  function saveMinutes() {
    updateMeeting(meeting.id, { minutes })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function handleAddAction() {
    const e = {}
    if (!actionForm.item.trim()) e.item = 'Item is required'
    if (!actionForm.dueDate) e.dueDate = 'Due date is required'
    if (Object.keys(e).length > 0) { setActionErrors(e); return }
    addActionItem({ ...actionForm, sourceMeetingId: meeting.id, status: 'pending' })
    setActionForm({ item: '', owner: 'Dr. Ahmad bin Yusof', dueDate: '' })
    setActionErrors({})
    setShowAddAction(false)
  }

  const linkedItems = actionItems.filter(a => meeting.actionItemIds.includes(a.id))
  const isPast = daysUntil(meeting.date) !== null && daysUntil(meeting.date) < 0

  return (
    <div className="card" style={{ marginTop: 16 }}>
      <div className="card-header">
        <span className="card-title">{meeting.title}</span>
        <button className="btn-icon" onClick={onClose}>✕</button>
      </div>
      <div className="card-body">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
          <Badge variant="blue">{formatDate(meeting.date)} at {meeting.time}</Badge>
          {meeting.location && <Badge variant="grey">{meeting.location}</Badge>}
          <Badge variant={isPast ? 'grey' : 'teal'}>{isPast ? 'Past' : 'Upcoming'}</Badge>
        </div>

        {meeting.agenda && (
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 6 }}>Agenda</div>
            <div style={{ fontSize: 13, whiteSpace: 'pre-line', color: 'var(--color-text-muted)', background: 'var(--color-bg)', padding: 10, borderRadius: 4 }}>
              {meeting.agenda}
            </div>
          </div>
        )}

        {meeting.attendees && (
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>Attendees</div>
            <div style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>{meeting.attendees}</div>
          </div>
        )}

        <div style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontWeight: 600, fontSize: 13 }}>Minutes</span>
            {saved && <span style={{ color: 'var(--color-success)', fontSize: 12 }}>✓ Saved</span>}
          </div>
          <textarea className="form-textarea" style={{ minHeight: 100 }} value={minutes}
            onChange={e => setMinutes(e.target.value)} placeholder="Enter meeting minutes here…" />
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
            <button className="btn btn-sm btn-primary" onClick={saveMinutes}>Save Minutes</button>
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontWeight: 600, fontSize: 13 }}>Action Items ({linkedItems.length})</span>
            <button className="btn btn-sm btn-teal" onClick={() => setShowAddAction(v => !v)}>+ Add Item</button>
          </div>
          {showAddAction && (
            <div style={{ background: 'var(--color-bg)', padding: 12, borderRadius: 4, marginBottom: 12, border: '1px solid var(--color-border)' }}>
              <FormField label="Action Item" error={actionErrors.item}>
                <input className={`form-input ${actionErrors.item ? 'error' : ''}`} value={actionForm.item}
                  onChange={e => setActionForm(p => ({ ...p, item: e.target.value }))} placeholder="Describe the action…" />
              </FormField>
              <div className="grid-2">
                <FormField label="Owner">
                  <input className="form-input" value={actionForm.owner}
                    onChange={e => setActionForm(p => ({ ...p, owner: e.target.value }))} />
                </FormField>
                <FormField label="Due Date" error={actionErrors.dueDate}>
                  <input type="date" className={`form-input ${actionErrors.dueDate ? 'error' : ''}`} value={actionForm.dueDate}
                    onChange={e => setActionForm(p => ({ ...p, dueDate: e.target.value }))} />
                </FormField>
              </div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button className="btn btn-sm btn-secondary" onClick={() => setShowAddAction(false)}>Cancel</button>
                <button className="btn btn-sm btn-primary" onClick={handleAddAction}>Add</button>
              </div>
            </div>
          )}
          {linkedItems.length === 0
            ? <div style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>No action items for this meeting.</div>
            : linkedItems.map(item => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--color-border)', fontSize: 13 }}>
                <span>{item.item}</span>
                <Badge variant={item.status === 'done' ? 'green' : item.status === 'in-progress' ? 'orange' : 'grey'}>
                  {item.status}
                </Badge>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  )
}

function MeetingsTab({ meetings, updateMeeting, actionItems, addActionItem, addMeeting, courses }) {
  const [selectedDate, setSelectedDate] = useState(null)
  const [showDetail, setShowDetail] = useState(null)
  const [showAddMeeting, setShowAddMeeting] = useState(false)

  const meetingsOnDate = selectedDate ? meetings.filter(m => m.date === selectedDate) : []
  const sortedMeetings = [...meetings].sort((a, b) => a.date > b.date ? 1 : -1)

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <button className="btn btn-primary" onClick={() => setShowAddMeeting(true)}>+ Add Meeting</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 20, alignItems: 'start' }}>
        <div className="card card-body">
          <MiniCalendar meetings={meetings} selectedDate={selectedDate} onSelectDate={setSelectedDate} />
          {selectedDate && (
            <div style={{ marginTop: 14, borderTop: '1px solid var(--color-border)', paddingTop: 12 }}>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
                {formatDate(selectedDate)}
              </div>
              {meetingsOnDate.length === 0
                ? <div style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>No meetings scheduled.</div>
                : meetingsOnDate.map(m => (
                  <div key={m.id} style={{ padding: '8px 10px', marginBottom: 6, borderRadius: 4, background: 'var(--color-bg)', cursor: 'pointer', border: '1px solid var(--color-border)' }}
                    onClick={() => setShowDetail(m)}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{m.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{m.time} · {m.location}</div>
                  </div>
                ))
              }
            </div>
          )}
        </div>
        <div>
          <div style={{ fontWeight: 600, marginBottom: 12 }}>All Meetings</div>
          {sortedMeetings.length === 0
            ? <EmptyState icon="📅" title="No meetings yet" subtitle="Click Add Meeting to schedule one." />
            : sortedMeetings.map(m => {
              const days = daysUntil(m.date)
              const isPast = days !== null && days < 0
              return (
                <div key={m.id} className="card" style={{ marginBottom: 10, opacity: isPast ? 0.75 : 1, cursor: 'pointer' }}
                  onClick={() => setShowDetail(showDetail?.id === m.id ? null : m)}>
                  <div style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{m.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
                        {formatDate(m.date)} at {m.time}{m.location ? ` · ${m.location}` : ''}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {!isPast && <Badge variant="teal">Upcoming</Badge>}
                      {isPast && !m.minutes && <Badge variant="orange">Missing Minutes</Badge>}
                      {isPast && m.minutes && <Badge variant="grey">Past</Badge>}
                    </div>
                  </div>
                </div>
              )
            })
          }
          {showDetail && (
            <MeetingDetailPanel
              meeting={showDetail}
              updateMeeting={updateMeeting}
              actionItems={actionItems}
              addActionItem={addActionItem}
              onClose={() => setShowDetail(null)}
            />
          )}
        </div>
      </div>
      {showAddMeeting && (
        <AddMeetingForm courses={courses} onSave={addMeeting} onClose={() => setShowAddMeeting(false)} />
      )}
    </div>
  )
}

// ==============================
// ACTION ITEMS TAB
// ==============================

function ActionItemsTab({ actionItems, meetings, updateActionItem, addActionItem }) {
  const [filter, setFilter] = useState('all')
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ item: '', owner: 'Dr. Ahmad bin Yusof', dueDate: '', sourceMeetingId: null })
  const [errors, setErrors] = useState({})

  const statusVariant = { pending: 'grey', 'in-progress': 'orange', done: 'green' }

  const filtered = useMemo(() => {
    let list = actionItems
    if (filter !== 'all') list = list.filter(a => a.status === filter)
    return [...list].sort((a, b) => (a.dueDate || '') > (b.dueDate || '') ? 1 : -1)
  }, [actionItems, filter])

  function validate() {
    const e = {}
    if (!form.item.trim()) e.item = 'Action item description is required'
    if (!form.dueDate) e.dueDate = 'Due date is required'
    return e
  }

  function handleAdd() {
    const e = validate()
    if (Object.keys(e).length > 0) { setErrors(e); return }
    addActionItem({ ...form, status: 'pending' })
    setForm({ item: '', owner: 'Dr. Ahmad bin Yusof', dueDate: '', sourceMeetingId: null })
    setErrors({})
    setShowAdd(false)
  }

  return (
    <div>
      <div className="filter-row">
        <select className="form-select" style={{ width: 160 }} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>
        <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(v => !v)}>+ Add Action Item</button>
      </div>

      {showAdd && (
        <div className="card card-body" style={{ marginBottom: 16 }}>
          <FormField label="Action Item" required error={errors.item}>
            <input className={`form-input ${errors.item ? 'error' : ''}`} value={form.item}
              onChange={e => setForm(p => ({ ...p, item: e.target.value }))} placeholder="Describe the action item…" />
          </FormField>
          <div className="grid-2">
            <FormField label="Owner">
              <input className="form-input" value={form.owner}
                onChange={e => setForm(p => ({ ...p, owner: e.target.value }))} />
            </FormField>
            <FormField label="Due Date" required error={errors.dueDate}>
              <input type="date" className={`form-input ${errors.dueDate ? 'error' : ''}`} value={form.dueDate}
                onChange={e => setForm(p => ({ ...p, dueDate: e.target.value }))} />
            </FormField>
          </div>
          <FormField label="Source Meeting (optional)">
            <select className="form-select" value={form.sourceMeetingId || ''}
              onChange={e => setForm(p => ({ ...p, sourceMeetingId: e.target.value || null }))}>
              <option value="">— None —</option>
              {meetings.map(m => <option key={m.id} value={m.id}>{m.title} ({formatDate(m.date)})</option>)}
            </select>
          </FormField>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button className="btn btn-secondary btn-sm" onClick={() => setShowAdd(false)}>Cancel</button>
            <button className="btn btn-primary btn-sm" onClick={handleAdd}>Save</button>
          </div>
        </div>
      )}

      {filtered.length === 0
        ? <EmptyState icon="✅" title="No action items" subtitle="No items match your filter." />
        : <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Action Item</th>
                  <th>Owner</th>
                  <th style={{ width: 120 }}>Due Date</th>
                  <th style={{ width: 120 }}>Source</th>
                  <th style={{ width: 140 }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => {
                  const days = daysUntil(item.dueDate)
                  const isOverdue = days !== null && days < 0 && item.status !== 'done'
                  const srcMeeting = meetings.find(m => m.id === item.sourceMeetingId)
                  return (
                    <tr key={item.id}>
                      <td>
                        <div style={{ fontSize: 13 }}>{item.item}</div>
                        {isOverdue && <div style={{ fontSize: 11, color: 'var(--color-danger)', marginTop: 2 }}>⚠ Overdue by {Math.abs(days)} day{Math.abs(days) === 1 ? '' : 's'}</div>}
                      </td>
                      <td style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>{item.owner}</td>
                      <td style={{ fontSize: 12 }}>{formatDate(item.dueDate)}</td>
                      <td style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                        {srcMeeting ? srcMeeting.title.substring(0, 25) + (srcMeeting.title.length > 25 ? '…' : '') : '—'}
                      </td>
                      <td>
                        <select
                          className="form-select"
                          style={{ padding: '4px 8px', fontSize: 12 }}
                          value={item.status}
                          onChange={e => updateActionItem(item.id, { status: e.target.value })}
                        >
                          <option value="pending">Pending</option>
                          <option value="in-progress">In Progress</option>
                          <option value="done">Done</option>
                        </select>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>
  )
}

// ==============================
// NOTICES TAB
// ==============================

function NoticesTab({ notices, updateNotice, addNotice }) {
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ title: '', content: '' })
  const [errors, setErrors] = useState({})

  function validate() {
    const e = {}
    if (!form.title.trim()) e.title = 'Title is required'
    if (!form.content.trim()) e.content = 'Content is required'
    return e
  }

  function handleAdd() {
    const e = validate()
    if (Object.keys(e).length > 0) { setErrors(e); return }
    addNotice({ ...form, date: new Date().toISOString().split('T')[0] })
    setForm({ title: '', content: '' })
    setErrors({})
    setShowAdd(false)
  }

  const sorted = [...notices].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1
    if (!a.pinned && b.pinned) return 1
    return (b.date || '') > (a.date || '') ? 1 : -1
  })

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <button className="btn btn-primary" onClick={() => setShowAdd(v => !v)}>+ Add Notice</button>
      </div>

      {showAdd && (
        <div className="card card-body" style={{ marginBottom: 16 }}>
          <FormField label="Title" required error={errors.title}>
            <input className={`form-input ${errors.title ? 'error' : ''}`} value={form.title}
              onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Notice title…" />
          </FormField>
          <FormField label="Content" required error={errors.content}>
            <textarea className={`form-textarea ${errors.content ? 'error' : ''}`} value={form.content}
              onChange={e => setForm(p => ({ ...p, content: e.target.value }))} placeholder="Notice content…" />
          </FormField>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button className="btn btn-secondary btn-sm" onClick={() => setShowAdd(false)}>Cancel</button>
            <button className="btn btn-primary btn-sm" onClick={handleAdd}>Post Notice</button>
          </div>
        </div>
      )}

      {sorted.length === 0
        ? <EmptyState icon="📌" title="No notices" subtitle="Post a notice to share with your department." />
        : sorted.map(n => (
          <div key={n.id} className="card" style={{ marginBottom: 12, opacity: n.read ? 0.85 : 1 }}
            onClick={() => updateNotice(n.id, { read: true })}>
            <div style={{ padding: '14px 16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flex: 1 }}>
                  {!n.read && <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-blue)', display: 'inline-block', flexShrink: 0 }} />}
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{n.title}</span>
                  {n.pinned && <Badge variant="orange">📌 Pinned</Badge>}
                </div>
                <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                  <button className="btn-icon btn-sm" title={n.pinned ? 'Unpin' : 'Pin'}
                    onClick={e => { e.stopPropagation(); updateNotice(n.id, { pinned: !n.pinned }) }}>
                    {n.pinned ? '📌' : '📍'}
                  </button>
                </div>
              </div>
              <div style={{ fontSize: 13, color: 'var(--color-text-muted)', lineHeight: 1.6 }}>{n.content}</div>
              <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 8 }}>
                {formatDate(n.date)} {n.read ? '· Read' : '· Unread — click to mark as read'}
              </div>
            </div>
          </div>
        ))
      }
    </div>
  )
}

// ==============================
// ACADEMIC DOCS TAB
// ==============================

function AddDocEntryForm({ type, courses, onSave, onClose }) {
  const isCqi = type === 'cqi'
  const [form, setForm] = useState(
    isCqi
      ? { courseId: courses[0]?.id || '', issueIdentified: '', improvementAction: '', evidence: '', status: 'draft' }
      : { programmeOutcome: '', evidenceDescription: '', fileReference: '', status: 'draft' }
  )
  const [errors, setErrors] = useState({})

  function validate() {
    const e = {}
    if (isCqi) {
      if (!form.courseId) e.courseId = 'Course is required'
      if (!form.issueIdentified.trim()) e.issueIdentified = 'Issue description is required'
      if (!form.improvementAction.trim()) e.improvementAction = 'Improvement action is required'
    } else {
      if (!form.programmeOutcome.trim()) e.programmeOutcome = 'Programme outcome is required'
      if (!form.evidenceDescription.trim()) e.evidenceDescription = 'Evidence description is required'
    }
    return e
  }

  function handleSubmit() {
    const e = validate()
    if (Object.keys(e).length > 0) { setErrors(e); return }
    onSave(form)
    onClose()
  }

  return (
    <Modal title={isCqi ? 'Add CQI Entry' : 'Add ETAC Evidence'} onClose={onClose} footer={
      <>
        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={handleSubmit}>Save</button>
      </>
    }>
      {isCqi ? (
        <>
          <FormField label="Course" required error={errors.courseId}>
            <select className={`form-select ${errors.courseId ? 'error' : ''}`} value={form.courseId}
              onChange={e => setForm(p => ({ ...p, courseId: e.target.value }))}>
              {courses.map(c => <option key={c.id} value={c.id}>{c.code} — {c.name}</option>)}
            </select>
          </FormField>
          <FormField label="Issue Identified" required error={errors.issueIdentified}>
            <textarea className={`form-textarea ${errors.issueIdentified ? 'error' : ''}`} value={form.issueIdentified}
              onChange={e => setForm(p => ({ ...p, issueIdentified: e.target.value }))} placeholder="Describe the issue…" />
          </FormField>
          <FormField label="Improvement Action" required error={errors.improvementAction}>
            <textarea className={`form-textarea ${errors.improvementAction ? 'error' : ''}`} value={form.improvementAction}
              onChange={e => setForm(p => ({ ...p, improvementAction: e.target.value }))} placeholder="What was done to address the issue?" />
          </FormField>
          <FormField label="Evidence">
            <input className="form-input" value={form.evidence}
              onChange={e => setForm(p => ({ ...p, evidence: e.target.value }))} placeholder="e.g. Quiz marks, student feedback" />
          </FormField>
          <FormField label="Status">
            <select className="form-select" value={form.status}
              onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
              <option value="draft">Draft</option>
              <option value="submitted">Submitted</option>
              <option value="approved">Approved</option>
            </select>
          </FormField>
        </>
      ) : (
        <>
          <FormField label="Programme Outcome" required error={errors.programmeOutcome}>
            <input className={`form-input ${errors.programmeOutcome ? 'error' : ''}`} value={form.programmeOutcome}
              onChange={e => setForm(p => ({ ...p, programmeOutcome: e.target.value }))} placeholder="e.g. PO1 — Engineering Knowledge" />
          </FormField>
          <FormField label="Evidence Description" required error={errors.evidenceDescription}>
            <textarea className={`form-textarea ${errors.evidenceDescription ? 'error' : ''}`} value={form.evidenceDescription}
              onChange={e => setForm(p => ({ ...p, evidenceDescription: e.target.value }))} placeholder="Describe the evidence…" />
          </FormField>
          <FormField label="File Reference">
            <input className="form-input" value={form.fileReference}
              onChange={e => setForm(p => ({ ...p, fileReference: e.target.value }))} placeholder="e.g. document.pdf" />
          </FormField>
          <FormField label="Status">
            <select className="form-select" value={form.status}
              onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
              <option value="draft">Draft</option>
              <option value="submitted">Submitted</option>
              <option value="approved">Approved</option>
            </select>
          </FormField>
        </>
      )}
    </Modal>
  )
}

function AcademicDocsTab({ admin, courses, updateCqiEntry, addCqiEntry, updateEtacEntry, addEtacEntry }) {
  const [docTab, setDocTab] = useState('cqi')
  const [showAddForm, setShowAddForm] = useState(false)
  const statusVariant = { draft: 'orange', submitted: 'blue', approved: 'green' }

  return (
    <div>
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 0, border: '1px solid var(--color-border)', borderRadius: 4, overflow: 'hidden' }}>
          <button style={{ padding: '6px 16px', background: docTab === 'cqi' ? 'var(--color-blue)' : '#fff', color: docTab === 'cqi' ? '#fff' : 'var(--color-text)', border: 'none', cursor: 'pointer', fontSize: 13 }}
            onClick={() => { setDocTab('cqi'); setShowAddForm(false) }}>CQI Log</button>
          <button style={{ padding: '6px 16px', background: docTab === 'etac' ? 'var(--color-blue)' : '#fff', color: docTab === 'etac' ? '#fff' : 'var(--color-text)', border: 'none', cursor: 'pointer', fontSize: 13, borderLeft: '1px solid var(--color-border)' }}
            onClick={() => { setDocTab('etac'); setShowAddForm(false) }}>ETAC Evidence</button>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowAddForm(true)}>
          + Add {docTab === 'cqi' ? 'CQI Entry' : 'ETAC Evidence'}
        </button>
      </div>

      {showAddForm && (
        <AddDocEntryForm
          type={docTab}
          courses={courses}
          onSave={docTab === 'cqi' ? addCqiEntry : addEtacEntry}
          onClose={() => setShowAddForm(false)}
        />
      )}

      {docTab === 'cqi' && (
        admin.cqiEntries.length === 0
          ? <EmptyState icon="📄" title="No CQI entries" subtitle="Add a CQI record to track course improvements." />
          : <div className="card">
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: 100 }}>Course</th>
                    <th>Issue Identified</th>
                    <th>Improvement Action</th>
                    <th style={{ width: 120 }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {admin.cqiEntries.map(e => {
                    const course = courses.find(c => c.id === e.courseId)
                    return (
                      <tr key={e.id}>
                        <td><Badge variant="navy">{course?.code || e.courseId}</Badge></td>
                        <td style={{ fontSize: 12 }}>{e.issueIdentified}</td>
                        <td style={{ fontSize: 12 }}>{e.improvementAction}</td>
                        <td>
                          <select className="form-select" style={{ padding: '4px 8px', fontSize: 12 }}
                            value={e.status} onChange={ev => updateCqiEntry(e.id, { status: ev.target.value })}>
                            <option value="draft">Draft</option>
                            <option value="submitted">Submitted</option>
                            <option value="approved">Approved</option>
                          </select>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
      )}

      {docTab === 'etac' && (
        admin.etacEntries.length === 0
          ? <EmptyState icon="📋" title="No ETAC evidence" subtitle="Add evidence items to track programme outcomes." />
          : <div className="card">
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Programme Outcome</th>
                    <th>Evidence Description</th>
                    <th style={{ width: 160 }}>File Reference</th>
                    <th style={{ width: 120 }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {admin.etacEntries.map(e => (
                    <tr key={e.id}>
                      <td style={{ fontSize: 12 }}>{e.programmeOutcome}</td>
                      <td style={{ fontSize: 12 }}>{e.evidenceDescription}</td>
                      <td style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{e.fileReference || '—'}</td>
                      <td>
                        <select className="form-select" style={{ padding: '4px 8px', fontSize: 12 }}
                          value={e.status} onChange={ev => updateEtacEntry(e.id, { status: ev.target.value })}>
                          <option value="draft">Draft</option>
                          <option value="submitted">Submitted</option>
                          <option value="approved">Approved</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
      )}
    </div>
  )
}

// ==============================
// MAIN PAGE
// ==============================

export default function AdminPage() {
  const { data, addMeeting, updateMeeting, addActionItem, updateActionItem, addNotice, updateNotice,
    addCqiEntry, updateCqiEntry, addEtacEntry, updateEtacEntry } = useLocalData()
  const { admin, courses } = data

  const [tab, setTab] = useState('meetings')

  return (
    <div className="page">
      <div className="page-title">Academic & Administration</div>
      <div className="page-subtitle">Manage meetings, action items, notices and academic documentation.</div>

      <div className="tabs">
        <button className={`tab-btn ${tab === 'meetings' ? 'active' : ''}`} onClick={() => setTab('meetings')}>
          📅 Meetings ({admin.meetings.length})
        </button>
        <button className={`tab-btn ${tab === 'actions' ? 'active' : ''}`} onClick={() => setTab('actions')}>
          ✅ Action Items ({admin.actionItems.filter(a => a.status !== 'done').length} pending)
        </button>
        <button className={`tab-btn ${tab === 'notices' ? 'active' : ''}`} onClick={() => setTab('notices')}>
          📌 Notices ({admin.notices.filter(n => !n.read).length} unread)
        </button>
        <button className={`tab-btn ${tab === 'docs' ? 'active' : ''}`} onClick={() => setTab('docs')}>
          📄 Academic Docs
        </button>
      </div>

      {tab === 'meetings' && (
        <MeetingsTab
          meetings={admin.meetings} updateMeeting={updateMeeting}
          actionItems={admin.actionItems} addActionItem={addActionItem}
          addMeeting={addMeeting} courses={courses}
        />
      )}
      {tab === 'actions' && (
        <ActionItemsTab
          actionItems={admin.actionItems} meetings={admin.meetings}
          updateActionItem={updateActionItem} addActionItem={addActionItem}
        />
      )}
      {tab === 'notices' && (
        <NoticesTab notices={admin.notices} updateNotice={updateNotice} addNotice={addNotice} />
      )}
      {tab === 'docs' && (
        <AcademicDocsTab
          admin={admin} courses={courses}
          updateCqiEntry={updateCqiEntry} addCqiEntry={addCqiEntry}
          updateEtacEntry={updateEtacEntry} addEtacEntry={addEtacEntry}
        />
      )}
    </div>
  )
}
