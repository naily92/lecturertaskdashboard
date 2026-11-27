import React from 'react'
import Sidebar from './Sidebar'
import Header from './Header'
import './AppShell.css'

export default function AppShell({ children }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-content">
        <Header />
        <main className="main-area">
          {children}
        </main>
      </div>
    </div>
  )
}
