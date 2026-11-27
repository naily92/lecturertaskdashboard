import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import './Sidebar.css'

const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: '🏠', exact: true },
  { path: '/teaching', label: 'Teaching & Assessment', icon: '📚' },
  { path: '/fyp', label: 'FYP Supervision', icon: '🎓' },
  { path: '/admin', label: 'Academic & Admin', icon: '🗂️' },
  { path: '/assistant', label: 'Smart Assistant', icon: '🤖' },
]

const PROFILE = {
  name: 'Naily Akmal Mohd Zamri',
  role: 'Lecturer',
  dept: 'Dept. of Electrical Engineering',
  institution: 'Politeknik Sultan Idris Shah (PSIS)',
}

export default function Sidebar() {
  const location = useLocation()

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="sidebar-logo-icon">🎓</span>
        <span className="sidebar-logo-text">WorkHub</span>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map(item => {
          const isActive = item.exact
            ? location.pathname === item.path
            : location.pathname.startsWith(item.path)
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="profile-avatar">
          {PROFILE.name.charAt(0)}
        </div>
        <div className="profile-info">
          <div className="profile-name">{PROFILE.name}</div>
          <div className="profile-role">{PROFILE.role}</div>
          <div className="profile-dept">{PROFILE.dept}</div>
          <div className="profile-dept">{PROFILE.institution}</div>
        </div>
      </div>
    </aside>
  )
}
