import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Sidebar from '@/components/layout/Sidebar'
import TopBar from '@/components/layout/TopBar'
import ErrorBoundary from '@/components/ui/ErrorBoundary'
import Dashboard from '@/pages/Dashboard'
import Accounts from '@/pages/Accounts'
import Scenarios from '@/pages/Scenarios'
import Projections from '@/pages/Projections'
import TaxPlanning from '@/pages/TaxPlanning'
import LifeEvents from '@/pages/LifeEvents'
import Settings from '@/pages/Settings'

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <Sidebar mobileOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <TopBar onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto p-6">
          <Routes>
            <Route path="/" element={<ErrorBoundary fallbackTitle="Dashboard error"><Dashboard /></ErrorBoundary>} />
            <Route path="/accounts" element={<ErrorBoundary fallbackTitle="Accounts error"><Accounts /></ErrorBoundary>} />
            <Route path="/scenarios" element={<ErrorBoundary fallbackTitle="Scenarios error"><Scenarios /></ErrorBoundary>} />
            <Route path="/projections" element={<ErrorBoundary fallbackTitle="Projections error"><Projections /></ErrorBoundary>} />
            <Route path="/tax-planning" element={<ErrorBoundary fallbackTitle="Tax Planning error"><TaxPlanning /></ErrorBoundary>} />
            <Route path="/life-events" element={<ErrorBoundary fallbackTitle="Life Events error"><LifeEvents /></ErrorBoundary>} />
            <Route path="/settings" element={<ErrorBoundary fallbackTitle="Settings error"><Settings /></ErrorBoundary>} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

export default App
