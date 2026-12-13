import { useState } from 'react';

import Dashboard from './components/Dashboard.jsx';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import Complaints from './components/Complaints.jsx';
import InfrastructurePage from './components/InfrastructurePage.jsx';
import AIAnalysis from './components/AIAnalysis.jsx';
import Officers from './components/Officers.jsx';
import SecurityLogs from './components/SecurityLogs.jsx';
import Reports from './components/Reports.jsx';
import Settings from './components/Settings.jsx';
import FeedbackDashboard from './components/FeedbackDashboard.jsx';

import CitizenHome from './citizen/CitizenHome.jsx';

export default function App() {
  const [activePage, setActivePage] = useState('Dashboard');
  const [query, setQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Citizen Portal
  const isCitizenPortal = window.location.pathname === '/citizen';

  if (isCitizenPortal) {
    return <CitizenHome />;
  }

  // Check logged-in user
  const token = localStorage.getItem('civicguardToken');

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem('civicguardUser'));
  } catch {
    user = null;
  }

  // Admin-only access
  if (!token || user?.role !== 'admin') {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '15px',
        textAlign: 'center'
      }}>
        <h1>Access Denied</h1>

        <p>
          Only authorized administrators can access this dashboard.
        </p>

        <a href="/citizen">
          Go to Citizen Portal
        </a>
      </div>
    );
  }

  // Admin Dashboard
  return (
    <div className="app-shell">

      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-shell">

        <Topbar
          onMenu={() => setSidebarOpen(true)}
          query={query}
          onSearch={setQuery}
          activePage={activePage}
        />

        {activePage === 'Dashboard' && <Dashboard query={query} />}
        {activePage === 'Complaints' && <Complaints />}
        {activePage === 'Feedback' && <FeedbackDashboard />}
        {activePage === 'Infrastructure' && <InfrastructurePage />}
        {activePage === 'AI Analysis' && <AIAnalysis />}
        {activePage === 'Officers' && <Officers />}
        {activePage === 'Security Logs' && <SecurityLogs />}
        {activePage === 'Reports' && <Reports />}
        {activePage === 'Settings' && <Settings />}

        {![
          'Dashboard',
          'Complaints',
          'Feedback',
          'Infrastructure',
          'AI Analysis',
          'Officers',
          'Security Logs',
          'Reports',
          'Settings'
        ].includes(activePage) && (
          <main className="dashboard-content">
            <div className="page-heading">
              <div>
                <h1>{activePage}</h1>
                <p>Welcome to {activePage} management.</p>
              </div>
            </div>
          </main>
        )}

      </div>
    </div>
  );
}
