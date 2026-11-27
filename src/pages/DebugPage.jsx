import React, { useState } from 'react'
import { resetToSeed } from '../hooks/useLocalData'

export default function DebugPage() {
  const [confirmed, setConfirmed] = useState(false)

  return (
    <div className="page">
      <div className="page-title">Debug Tools</div>
      <div className="page-subtitle">Developer utilities — not for production use.</div>

      <div className="card card-body" style={{ maxWidth: 480, marginTop: 24 }}>
        <div style={{ fontWeight: 600, marginBottom: 8 }}>Reset to Seed Data</div>
        <div style={{ fontSize: 13, color: 'var(--color-text-muted)', marginBottom: 16 }}>
          This will clear all localStorage data and reload the original dummy data.
          All changes you made will be lost.
        </div>

        {!confirmed ? (
          <button className="btn btn-danger" onClick={() => setConfirmed(true)}>
            Reset All Data
          </button>
        ) : (
          <div>
            <div style={{ fontSize: 13, color: 'var(--color-danger)', marginBottom: 12, fontWeight: 600 }}>
              ⚠️ This will delete all your data. Are you sure?
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-secondary" onClick={() => setConfirmed(false)}>Cancel</button>
              <button className="btn btn-danger" onClick={resetToSeed}>Yes, Reset Now</button>
            </div>
          </div>
        )}
      </div>

      <div className="card card-body" style={{ maxWidth: 480, marginTop: 16 }}>
        <div style={{ fontWeight: 600, marginBottom: 8 }}>localStorage Inspector</div>
        <div style={{ fontSize: 13, color: 'var(--color-text-muted)', marginBottom: 12 }}>
          Current storage keys and byte sizes:
        </div>
        {['lw_courses','lw_students','lw_assessments','lw_fyp','lw_admin','lw_tasks','lw_activity'].map(key => {
          const val = localStorage.getItem(key)
          const bytes = val ? new Blob([val]).size : 0
          return (
            <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--color-border)', fontSize: 13 }}>
              <code style={{ color: 'var(--color-blue)' }}>{key}</code>
              <span style={{ color: 'var(--color-text-muted)' }}>
                {val ? `${(bytes / 1024).toFixed(1)} KB` : 'Not set'}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
