import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from './components/layout/PublicLayout';
import HomePage from './pages/Home/Index';

// Admin Views
import AdminLayout from './admin/layouts/AdminLayout';
import AdminLoginPage from './admin/pages/AdminLogin';
import DashboardOverview from './admin/pages/DashboardOverview';
import ModerationQueuePage from './admin/pages/ModerationQueue';
import ListingsManagementPage from './admin/pages/ListingsManagement';
import LeadManagementPage from './admin/pages/LeadManagement';
import SiteVisitsManagementPage from './admin/pages/SiteVisitsManagement';
import AgentsManagementPage from './admin/pages/AgentsManagement';
import SettingsManagementPage from './admin/pages/SettingsManagement';
import AuditLogsPage from './admin/pages/AuditLogs';
import ProtectedRoute from './components/common/ProtectedRoute';
import ScrollToTop from './components/common/ScrollToTop';

import { useAuthStore } from './store/useAuthStore';

function App() {
  const { fetchCurrentUser, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated) {
      fetchCurrentUser();
    }
  }, [isAuthenticated, fetchCurrentUser]);

  return (
    <>
      <ScrollToTop />
      <Routes>
      {/* Public Informative Landing Page */}
      <Route path="/" element={<PublicLayout />}>
        <Route index element={<HomePage />} />
      </Route>

      {/* Admin Login */}
      <Route path="/admin/login" element={<AdminLoginPage />} />

      {/* Staff Admin Portal (Protected) */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute
            allowedRoles={['SUPER_ADMIN', 'MODERATOR', 'CRM_MANAGER', 'CONTENT_EDITOR', 'AGENT']}
          />
        }
      >
        <Route element={<AdminLayout />}>
          <Route path="dashboard" element={<DashboardOverview />} />
          <Route path="moderation" element={<ModerationQueuePage />} />
          <Route path="listings" element={<ListingsManagementPage />} />
          <Route path="leads" element={<LeadManagementPage />} />
          <Route path="site-visits" element={<SiteVisitsManagementPage />} />
          <Route path="agents" element={<AgentsManagementPage />} />
          <Route path="settings" element={<SettingsManagementPage />} />
          <Route path="audit-logs" element={<AuditLogsPage />} />
        </Route>
      </Route>

      {/* Redirect any unknown public path to informative landing page */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </>
  );
}

export default App;
