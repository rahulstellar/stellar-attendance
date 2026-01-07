import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import Login from './pages/Login';
import EmployeeDashboard from './pages/EmployeeDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Requests from './pages/Requests';
import Notices from './pages/Notices';
import Reports from './pages/Reports';
import Employees from './pages/Employees';
import Statistics from './pages/Statistics';
import AttendanceCalendar from './pages/AttendanceCalendar';
import Layout from './components/Layout';
import { ThemeProvider } from './context/ThemeContext';
import ForgotPasswordOTP from './pages/ForgotPasswordOTP';
import AdminProfile from './pages/AdminProfile';

const ProtectedRoute = ({ children, role }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return children;
};

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
      <Route path="/forgot-password" element={!user ? <ForgotPasswordOTP /> : <Navigate to="/" />} />

      <Route path="/" element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }>
        <Route index element={
          user?.role === 'admin' ? <Navigate to="/admin" /> : <Navigate to="/employee" />
        } />

        {/* Employee Routes */}
        <Route path="employee" element={
          <ProtectedRoute role="employee">
            <EmployeeDashboard />
          </ProtectedRoute>
        } />
        <Route path="employee/requests" element={
          <ProtectedRoute role="employee">
            <Requests />
          </ProtectedRoute>
        } />
        <Route path="employee/statistics" element={
          <ProtectedRoute role="employee">
            <Statistics />
          </ProtectedRoute>
        } />
        <Route path="employee/calendar" element={
          <ProtectedRoute role="employee">
            <AttendanceCalendar />
          </ProtectedRoute>
        } />
        <Route path="employee/reports" element={
          <ProtectedRoute role="employee">
            <Reports />
          </ProtectedRoute>
        } />

        {/* Admin Routes */}
        <Route path="admin" element={
          <ProtectedRoute role="admin">
            <AdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="admin/requests" element={
          <ProtectedRoute role="admin">
            <Requests />
          </ProtectedRoute>
        } />
        <Route path="admin/notices" element={
          <ProtectedRoute role="admin">
            <Notices />
          </ProtectedRoute>
        } />
        <Route path="admin/reports" element={
          <ProtectedRoute role="admin">
            <Reports />
          </ProtectedRoute>
        } />
        <Route path="admin/employees" element={
          <ProtectedRoute role="admin">
            <Employees />
          </ProtectedRoute>
        } />
        <Route path="admin/statistics" element={
          <ProtectedRoute role="admin">
            <Statistics />
          </ProtectedRoute>
        } />
        <Route path="admin/profile" element={
          <ProtectedRoute role="admin">
            <AdminProfile />
          </ProtectedRoute>
        } />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <DataProvider>
            <AppRoutes />
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
