
import React, { useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from './store';
import { UserRole } from './types';
import { Layout } from './components/ui/Layout';
import { LoginPage } from './pages/LoginPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { StaffDashboard } from './pages/StaffDashboard';
import { CustomerList } from './pages/CustomerList';
import { JobDetail } from './pages/JobDetail';
import { JobList } from './pages/JobList';

// Simple Unauthorized Page
const Unauthorized = () => (
  <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
    <div className="inline-flex p-5 bg-red-50 rounded-3xl mb-6 shadow-sm">
      <svg className="h-16 w-16 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    </div>
    <h1 className="text-4xl font-black text-slate-900 mb-2 tracking-tight">Access Restricted</h1>
    <p className="text-slate-500 font-medium mb-8 max-w-md mx-auto leading-relaxed">The page you're looking for doesn't exist or requires elevated permissions you currently don't have.</p>
    <button 
      onClick={() => window.history.back()}
      className="px-8 py-3 bg-slate-900 text-white font-black rounded-2xl shadow-xl hover:bg-slate-800 active:scale-95 transition-all text-sm uppercase tracking-widest"
    >
      Return to Safety
    </button>
  </div>
);

// Private Route Helper
const PrivateRoute = ({ children, allowedRoles }: { children?: React.ReactNode; allowedRoles: UserRole[] }) => {
  const { currentUser, isLoading } = useStore();
  
  if (isLoading) return (
    <div className="flex flex-col h-screen items-center justify-center bg-slate-50">
      <div className="animate-spin h-10 w-10 border-4 border-indigo-600 border-t-transparent rounded-full mb-4"></div>
      <p className="text-xs font-black text-slate-400 uppercase tracking-widest animate-pulse">Synchronizing Data...</p>
    </div>
  );
  
  if (!currentUser) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) return <Navigate to="/unauthorized" replace />;
  
  return <Layout>{children}</Layout>;
};

export default function App() {
  const { currentUser, initialize } = useStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        
        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={
          <PrivateRoute allowedRoles={[UserRole.ADMIN]}>
            <AdminDashboard />
          </PrivateRoute>
        } />
        
        {/* Staff Routes */}
        <Route path="/staff/my-jobs" element={
          <PrivateRoute allowedRoles={[UserRole.STAFF]}>
            <StaffDashboard />
          </PrivateRoute>
        } />

        {/* Coordinator Routes */}
        <Route path="/coordinator/dashboard" element={
          <PrivateRoute allowedRoles={[UserRole.COORDINATOR]}>
            <AdminDashboard />
          </PrivateRoute>
        } />

        {/* Shared Routes */}
        <Route path="/customers" element={
          <PrivateRoute allowedRoles={[UserRole.ADMIN, UserRole.COORDINATOR]}>
            <CustomerList />
          </PrivateRoute>
        } />
        
        <Route path="/jobs" element={
          <PrivateRoute allowedRoles={[UserRole.ADMIN, UserRole.COORDINATOR]}>
            <JobList />
          </PrivateRoute>
        } />

        <Route path="/jobs/:id" element={
          <PrivateRoute allowedRoles={[UserRole.ADMIN, UserRole.COORDINATOR, UserRole.STAFF]}>
            <JobDetail />
          </PrivateRoute>
        } />

        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Catch-all Route for 404/Unauthorized */}
        <Route path="*" element={<Navigate to="/unauthorized" replace />} />

        {/* Default Redirect */}
        <Route path="/" element={
          currentUser ? (
            currentUser.role === UserRole.ADMIN ? <Navigate to="/admin/dashboard" /> :
            currentUser.role === UserRole.COORDINATOR ? <Navigate to="/coordinator/dashboard" /> :
            <Navigate to="/staff/my-jobs" />
          ) : <Navigate to="/login" />
        } />
      </Routes>
    </Router>
  );
}
