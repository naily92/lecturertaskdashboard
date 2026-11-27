import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import AppShell from './components/shell/AppShell'
import DashboardPage from './pages/DashboardPage'
import './styles/global.css'

// Placeholder pages until implemented
const TeachingPage = React.lazy(() => import('./pages/TeachingPage'))
const FypPage = React.lazy(() => import('./pages/FypPage'))
const AdminPage = React.lazy(() => import('./pages/AdminPage'))
const AssistantPage = React.lazy(() => import('./pages/AssistantPage'))
const DebugPage = React.lazy(() => import('./pages/DebugPage'))

export default function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <React.Suspense fallback={<div className="page"><p>Loading…</p></div>}>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/teaching" element={<TeachingPage />} />
            <Route path="/fyp" element={<FypPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/assistant" element={<AssistantPage />} />
            <Route path="/debug" element={<DebugPage />} />
          </Routes>
        </React.Suspense>
      </AppShell>
    </BrowserRouter>
  )
}
