import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import AdminDashboard from './pages/AdminDashboard';
import OfficerDashboard from './pages/OfficerDashboard';
import EmployerDashboard from './pages/EmployerDashboard';
import JobPortal from './pages/JobPortal';
import ComplaintForm from './pages/ComplaintForm';
import BuildingPermit from './pages/BuildingPermit';
import WasteManagement from './pages/WasteManagement';
import WeatherAlerts from './pages/WeatherAlerts';
import CalamityReport from './pages/CalamityReport';
import CertificateRequest from './pages/CertificateRequest';
import AdminUsers from './pages/AdminUsers';
import AdminAnalytics from './pages/AdminAnalytics';
import OfficerComplaints from './pages/OfficerComplaints';
import OfficerPermits from './pages/OfficerPermits';
import OfficerWaste from './pages/OfficerWaste';
import EmployerJobs from './pages/EmployerJobs';
import EmployerApplications from './pages/EmployerApplications';
import Coco from './components/Coco';
import { useEffect } from 'react';

function App() {
  useEffect(() => {
    // Register service worker for PWA (optional)
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  return (
    <AuthProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <div style={{ minHeight: '100vh' }}>
          <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Citizen Routes */}
          <Route
            path="/home"
            element={
              <ProtectedRoute allowedRoles={['citizen']}>
                <Home />
              </ProtectedRoute>
            }
          />
          <Route
            path="/jobs"
            element={
              <ProtectedRoute allowedRoles={['citizen']}>
                <JobPortal />
              </ProtectedRoute>
            }
          />
          <Route
            path="/complaints"
            element={
              <ProtectedRoute allowedRoles={['citizen']}>
                <ComplaintForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/building-permit"
            element={
              <ProtectedRoute allowedRoles={['citizen']}>
                <BuildingPermit />
              </ProtectedRoute>
            }
          />
          <Route
            path="/waste"
            element={
              <ProtectedRoute allowedRoles={['citizen']}>
                <WasteManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/weather"
            element={
              <ProtectedRoute allowedRoles={['citizen']}>
                <WeatherAlerts />
              </ProtectedRoute>
            }
          />
          <Route
            path="/calamity"
            element={
              <ProtectedRoute allowedRoles={['citizen']}>
                <CalamityReport />
              </ProtectedRoute>
            }
          />
          <Route
            path="/certificates"
            element={
              <ProtectedRoute allowedRoles={['citizen']}>
                <CertificateRequest />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminUsers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminAnalytics />
              </ProtectedRoute>
            }
          />

          {/* Officer Routes */}
          <Route
            path="/officer"
            element={
              <ProtectedRoute allowedRoles={['officer']}>
                <OfficerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/officer/complaints"
            element={
              <ProtectedRoute allowedRoles={['officer']}>
                <OfficerComplaints />
              </ProtectedRoute>
            }
          />
          <Route
            path="/officer/permits"
            element={
              <ProtectedRoute allowedRoles={['officer']}>
                <OfficerPermits />
              </ProtectedRoute>
            }
          />
          <Route
            path="/officer/waste"
            element={
              <ProtectedRoute allowedRoles={['officer']}>
                <OfficerWaste />
              </ProtectedRoute>
            }
          />

          {/* Employer Routes */}
          <Route
            path="/employer"
            element={
              <ProtectedRoute allowedRoles={['employer']}>
                <EmployerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employer/jobs"
            element={
              <ProtectedRoute allowedRoles={['employer']}>
                <EmployerJobs />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employer/applications"
            element={
              <ProtectedRoute allowedRoles={['employer']}>
                <EmployerApplications />
              </ProtectedRoute>
            }
          />

          <Route path="/" element={<Navigate to="/login" replace />} />
          </Routes>
          <ToastContainer position="top-right" autoClose={3000} />
          <Coco />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
