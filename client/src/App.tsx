import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { DashboardLayout } from './pages/Dashboard/DashboardLayout';
import { BoardGrid } from './pages/Dashboard/BoardGrid';
import { ProfilePage } from './pages/Dashboard/ProfilePage';
import { SettingsPage } from './pages/Dashboard/SettingsPage';
import { ProjectsPage } from './pages/Dashboard/ProjectsPage';
import { DashboardHub } from './pages/Dashboard/DashboardHub';
import { ProjectDetailPage } from './pages/Dashboard/ProjectDetailPage';
import { ReportsPage } from './pages/Dashboard/ReportsPage';
import { ArchivePage } from './pages/Dashboard/ArchivePage';
import { LoginPage } from './pages/LoginPage';
import { TeamPage } from './pages/Dashboard/TeamPage';
import { DraftsPage } from './pages/Dashboard/DraftsPage';
import { SharedPage } from './pages/Dashboard/SharedPage';
import { StarredPage } from './pages/Dashboard/StarredPage';
import { StandaloneWhiteboardPage } from './pages/StandaloneWhiteboardPage';
import { ProjectServiceProvider } from './services/ProjectService';
import { ErrorBoundary } from './components/ErrorBoundary';

function App() {
  return (
    <ErrorBoundary>
      <ProjectServiceProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            {/* DASHBOARD ROUTES */}
            <Route path="/dashboard" element={<DashboardLayout />}>
               {/* 'recent' is the main dashboard feed showing active projects */}
               <Route path="recent" element={<DashboardHub />} />
               <Route path="projects" element={<ProjectsPage />} />
               <Route path="projects/:id" element={<ProjectDetailPage />} />
               <Route path="tasks/:taskId" element={<BoardGrid />} />
               <Route path="reports" element={<ReportsPage />} />
               <Route path="drafts" element={<DraftsPage />} />
               <Route path="shared" element={<SharedPage />} />
               <Route path="starred" element={<StarredPage />} />
               <Route path="archive" element={<ArchivePage />} />
               <Route path="team" element={<TeamPage />} />
               <Route path="profile" element={<ProfilePage />} />
               <Route path="settings" element={<SettingsPage />} />
               {/* Default redirect to projects */}
               <Route index element={<Navigate to="projects" replace />} />
            </Route>

            {/* ROOT REDIRECT */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/board/:boardId" element={<StandaloneWhiteboardPage />} />
          </Routes>
        </BrowserRouter>
      </ProjectServiceProvider>
    </ErrorBoundary>
  );
}

export default App;