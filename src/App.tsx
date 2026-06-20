import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { MFAPage } from './pages/auth/MFAPage';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { ContactsPage } from './pages/contacts/ContactsPage';
import { ContactDetailPage } from './pages/contacts/ContactDetailPage';
import { AccountsPage } from './pages/accounts/AccountsPage';
import { AccountDetailPage } from './pages/accounts/AccountDetailPage';
import { LeadsPage } from './pages/leads/LeadsPage';
import { PipelinePage } from './pages/pipeline/PipelinePage';
import { ActivitiesPage } from './pages/activities/ActivitiesPage';
import { TicketsPage } from './pages/tickets/TicketsPage';
import { TicketDetailPage } from './pages/tickets/TicketDetailPage';
import { CampaignsPage } from './pages/campaigns/CampaignsPage';
import { ReportsPage } from './pages/reports/ReportsPage';
import { SettingsPage } from './pages/settings/SettingsPage';
import { ShowcasePage } from './pages/showcase/ShowcasePage';
import './App.css';

// Layout wrapper for workspace routes
const WorkspaceLayout = ({ children, tab }: { children: React.ReactNode; tab: string }) => {
  const navigate = useNavigate();
  return (
    <AppLayout currentTab={tab} onTabChange={(newTab) => navigate('/' + newTab)}>
      {children}
    </AppLayout>
  );
};

// --- Page Views ---

// DashboardView removed - using DashboardPage component instead

// SettingsView removed in favor of full SettingsPage

// --- App Router Root ---

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Auth Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/mfa" element={<MFAPage />} />

        {/* Private Protected Workspace Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <WorkspaceLayout tab="dashboard">
                <DashboardPage />
              </WorkspaceLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/showcase"
          element={
            <ProtectedRoute>
              <WorkspaceLayout tab="dashboard">
                <ShowcasePage />
              </WorkspaceLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/contacts"
          element={
            <ProtectedRoute>
              <WorkspaceLayout tab="contacts">
                <ContactsPage />
              </WorkspaceLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/contacts/:id"
          element={
            <ProtectedRoute>
              <WorkspaceLayout tab="contacts">
                <ContactDetailPage />
              </WorkspaceLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/accounts"
          element={
            <ProtectedRoute>
              <WorkspaceLayout tab="accounts">
                <AccountsPage />
              </WorkspaceLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/accounts/:id"
          element={
            <ProtectedRoute>
              <WorkspaceLayout tab="accounts">
                <AccountDetailPage />
              </WorkspaceLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/leads"
          element={
            <ProtectedRoute>
              <WorkspaceLayout tab="leads">
                <LeadsPage />
              </WorkspaceLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/pipeline"
          element={
            <ProtectedRoute>
              <WorkspaceLayout tab="pipeline">
                <PipelinePage />
              </WorkspaceLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/activities"
          element={
            <ProtectedRoute>
              <WorkspaceLayout tab="activities">
                <ActivitiesPage />
              </WorkspaceLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/tickets"
          element={
            <ProtectedRoute>
              <WorkspaceLayout tab="tickets">
                <TicketsPage />
              </WorkspaceLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/tickets/:id"
          element={
            <ProtectedRoute>
              <WorkspaceLayout tab="tickets">
                <TicketDetailPage />
              </WorkspaceLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/campaigns"
          element={
            <ProtectedRoute>
              <WorkspaceLayout tab="campaigns">
                <CampaignsPage />
              </WorkspaceLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <WorkspaceLayout tab="reports">
                <ReportsPage />
              </WorkspaceLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <WorkspaceLayout tab="settings">
                <SettingsPage />
              </WorkspaceLayout>
            </ProtectedRoute>
          }
        />

        {/* Fallbacks */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
