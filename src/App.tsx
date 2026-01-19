import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext'; // Kept for context if needed
import ProtectedRoute from './components/common/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import AdminAccessPage from './pages/auth/AdminAccessPage';
import StudentDashboard from './pages/student/StudentDashboard';
import ApplyLeave from './pages/student/ApplyLeave';
import LeaveHistory from './pages/student/LeaveHistory';
import StudentProfile from './pages/student/StudentProfile';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import TeacherManagementDashboard from './pages/admin/TeacherManagementDashboard';
import TeacherAnalyticsDashboard from './pages/admin/TeacherAnalyticsDashboard';
import NotificationManagement from './pages/admin/NotificationManagement';
import InstitutionManagement from './components/admin/InstitutionManagement';
import InstitutionAnalytics from './components/admin/InstitutionAnalytics';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import HodDashboard from './pages/hod/HodDashboard';
import HodStudentManagement from './pages/hod/HodStudentManagement';
import HodTeacherManagement from './pages/hod/HodTeacherManagement';
import HodLeaveManagement from './pages/hod/HodLeaveManagement';
import HodAnalytics from './pages/hod/HodAnalytics';
import HodProfile from './pages/hod/HodProfile';
import HodAnnouncements from './pages/hod/HodAnnouncements';
import HodCalendar from './pages/hod/HodCalendar';
import HodManagement from './components/admin/HodManagement';
import PrincipalDashboard from './pages/principal/PrincipalDashboard';
import HeadmasterDashboard from './pages/headmaster/HeadmasterDashboard';
import NotFound from './pages/NotFound';
import MarketingAssets from './pages/MarketingAssets';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-right" />
        <Routes>
          {/* Landing Page */}
          <Route path="/" element={<LandingPage />} />

          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
          <Route path="/admin-access" element={<AdminAccessPage />} />
          <Route path="/marketing" element={<MarketingAssets />} />

          {/* Student Routes (Now Public) */}
          <Route path="/student" element={<StudentDashboard />} />
          <Route path="/student/apply" element={<ApplyLeave />} />
          <Route path="/student/history" element={<LeaveHistory />} />
          <Route path="/student/profile" element={<StudentProfile />} />

          {/* Admin Routes (Now Public) */}
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<ManageUsers />} />
          <Route path="/admin/notifications" element={<NotificationManagement />} />
          <Route path="/admin/teacher-management" element={<TeacherManagementDashboard />} />
          <Route path="/admin/teacher-analytics" element={<TeacherAnalyticsDashboard />} />
          <Route
            path="/admin/institutions"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <InstitutionManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/institution-analytics"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <InstitutionAnalytics />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/hod-management"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <HodManagement />
              </ProtectedRoute>
            }
          />

          {/* HOD Routes */}
          <Route
            path="/hod"
            element={
              <ProtectedRoute allowedRoles={['hod']}>
                <HodDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hod/dashboard"
            element={
              <ProtectedRoute allowedRoles={['hod']}>
                <HodDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hod/students"
            element={
              <ProtectedRoute allowedRoles={['hod']}>
                <HodStudentManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hod/teachers"
            element={
              <ProtectedRoute allowedRoles={['hod']}>
                <HodTeacherManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hod/leaves"
            element={
              <ProtectedRoute allowedRoles={['hod']}>
                <HodLeaveManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hod/analytics"
            element={
              <ProtectedRoute allowedRoles={['hod']}>
                <HodAnalytics />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hod/profile"
            element={
              <ProtectedRoute allowedRoles={['hod']}>
                <HodProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hod/announcements"
            element={
              <ProtectedRoute allowedRoles={['hod']}>
                <HodAnnouncements />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hod/calendar"
            element={
              <ProtectedRoute allowedRoles={['hod']}>
                <HodCalendar />
              </ProtectedRoute>
            }
          />

          {/* Teacher Routes (Now Public) */}
          <Route path="/teacher" element={<TeacherDashboard />} />
          <Route path="/teacher/dashboard" element={<TeacherDashboard />} />

          {/* Principal Routes (Now Public) */}
          <Route path="/principal/dashboard" element={<PrincipalDashboard />} />

          {/* Headmaster Routes (Now Public) */}
          <Route path="/headmaster/dashboard" element={<HeadmasterDashboard />} />

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

