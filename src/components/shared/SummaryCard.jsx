import React from 'react'

export default function SummaryCard({ icon, label, value, accent = 'blue', subtitle }) {
  const accentMap = {
    blue: 'var(--color-blue)',
    teal: 'var(--color-teal)',
    navy: 'var(--color-navy)',
    orange: 'var(--color-warning)',
    red: 'var(--color-danger)',
    green: 'var(--color-success)',
  }
  const color = accentMap[accent] || accentMap.blue

  return (
    <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px' }}>
      <div style={{
        width: 48, height: 48, borderRadius: 12, background: `${color}18`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 22, flexShrink: 0
      }}>
        {icon}
      </div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 24, fontWeight: 700, color, lineHeight: 1.2 }}>{value}</div>
        <div style={{ fontSize: 13, color: 'var(--color-text-muted)', marginTop: 2 }}>{label}</div>
        {subtitle && <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 1 }}>{subtitle}</div>}
      </div>
    </div>
  )
}
