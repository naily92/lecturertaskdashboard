import React from 'react'
import { useLocation } from 'react-router-dom'
import './Header.css'

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/teaching': 'Teaching & Assessment',
  '/fyp': 'FYP Supervision',
  '/admin': 'Academic & Administration',
  '/assistant': 'Smart Academic Assistant',
  '/debug': 'Debug Tools',
}

function getTitle(pathname) {
  for (const [key, val] of Object.entries(PAGE_TITLES)) {
    if (pathname === key || (key !== '/' && pathname.startsWith(key))) {
      return val
    }
  }
  return 'Lecturer WorkHub'
}

function formatDate(date) {
  return date.toLocaleDateString('en-MY', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  })
}

export default function Header() {
  const location = useLocation()
  const title = getTitle(location.pathname)
  const today = formatDate(new Date())

  return (
    <header className="app-header">
      <div className="header-title">{title}</div>
      <div className="header-right">
        <span className="header-date">{today}</span>
      </div>
    </header>
  )
}
