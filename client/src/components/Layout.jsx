import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { authAPI } from '../services/api';
import { LogOut, LayoutDashboard, FileText, Users, Bell, BarChart3, Calendar, Moon, Sun, Lock, X, Menu } from 'lucide-react';
import logo from '../assets/logo/logo.png';

const Layout = () => {
    const { user, logout } = useAuth();
    const { isDark, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();

    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handlePasswordUpdate = async (e) => {
        e.preventDefault();
        setPasswordError('');
        setPasswordSuccess('');

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setPasswordError('New passwords do not match');
            return;
        }

        if (passwordData.newPassword.length < 6) {
            setPasswordError('Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        try {
            await authAPI.updatePassword(passwordData.currentPassword, passwordData.newPassword);
            setPasswordSuccess('Password updated successfully');
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
            setTimeout(() => {
                setIsPasswordModalOpen(false);
                setPasswordSuccess('');
            }, 2000);
        } catch (error) {
            setPasswordError(error.response?.data?.message || 'Failed to update password');
        } finally {
            setLoading(false);
        }
    };

    const NavItem = ({ to, icon: Icon, label }) => {
        const isActive = location.pathname === to;
        return (
            <a
                href="#"
                onClick={(e) => {
                    e.preventDefault();
                    navigate(to);
                    setIsSidebarOpen(false); // Close sidebar on mobile when navigating
                }}
                className={`nav-item ${isActive ? 'active' : ''}`}
            >
                <Icon size={20} />
                <span>{label}</span>
            </a>
        );
    };

    return (
        <div className="app-container">
            {/* Mobile Header */}
            <div className="mobile-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <img src={logo} alt="Stellar Academy" style={{ height: '32px', width: 'auto' }} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <button onClick={handleLogout} style={{ color: 'var(--danger)', display: 'flex', alignItems: 'center' }} title="Logout">
                        <LogOut size={20} />
                    </button>
                    <button onClick={() => setIsSidebarOpen(true)} style={{ color: 'var(--text-main)', display: 'flex', alignItems: 'center' }}>
                        <Menu size={24} />
                    </button>
                </div>
            </div>

            {/* Sidebar Overlay */}
            <div
                className={`sidebar-overlay ${isSidebarOpen ? 'visible' : ''}`}
                onClick={() => setIsSidebarOpen(false)}
            />

            {/* Sidebar */}
            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="brand">
                    <img src={logo} alt="Stellar Academy" style={{ height: '40px', width: 'auto' }} />
                    {/* Close button for mobile inside sidebar */}
                    <button
                        onClick={() => setIsSidebarOpen(false)}
                        style={{ marginLeft: 'auto', color: 'white', display: 'none' }} // Visible via CSS if needed, but overlay handles close mostly
                        className="mobile-close-btn"
                    >
                        <X size={20} />
                    </button>
                </div>

                <nav className="nav-menu">
                    {user?.role === 'employee' ? (
                        <>
                            <NavItem to="/employee" icon={LayoutDashboard} label="Dashboard" />
                            <NavItem to="/employee/statistics" icon={BarChart3} label="Statistics" />
                            <NavItem to="/employee/calendar" icon={Calendar} label="Calendar" />
                            <NavItem to="/employee/requests" icon={FileText} label="Requests" />
                            <NavItem to="/employee/reports" icon={FileText} label="My Reports" />
                        </>
                    ) : (
                        <>
                            <NavItem to="/admin" icon={LayoutDashboard} label="Dashboard" />
                            <NavItem to="/admin/statistics" icon={BarChart3} label="Statistics" />
                            <NavItem to="/admin/employees" icon={Users} label="Employees" />
                            <NavItem to="/admin/requests" icon={FileText} label="Requests" />
                            <NavItem to="/admin/notices" icon={Bell} label="Notices" />
                            <NavItem to="/admin/reports" icon={FileText} label="Reports" />
                            <NavItem to="/admin/profile" icon={Users} label="Profile" />
                        </>
                    )}
                </nav>

                <div style={{ marginTop: 'auto', padding: '0 1rem 1rem' }}>
                    <button
                        onClick={toggleTheme}
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            marginBottom: '0.5rem',
                            background: 'rgba(79, 70, 229, 0.1)',
                            border: '1px solid rgba(79, 70, 229, 0.2)',
                            borderRadius: 'var(--radius-md)',
                            color: 'var(--primary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem',
                            cursor: 'pointer',
                        }}
                        title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                    >
                        {isDark ? <Sun size={18} /> : <Moon size={18} />}
                        <span style={{ fontSize: '0.875rem' }}>{isDark ? 'Light' : 'Dark'}</span>
                    </button>

                    <button
                        onClick={() => setIsPasswordModalOpen(true)}
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            background: 'transparent',
                            border: '1px solid var(--neutral-300)',
                            borderRadius: 'var(--radius-md)',
                            color: 'var(--text-secondary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem',
                            cursor: 'pointer',
                        }}
                    >
                        <Lock size={18} />
                        <span style={{ fontSize: '0.875rem' }}>Password</span>
                    </button>
                </div>

                <div className="user-profile">
                    <div className="avatar">
                        {user?.username[0].toUpperCase()}
                    </div>
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                        <p style={{ fontSize: '0.9rem', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</p>
                        <p style={{ fontSize: '0.75rem', opacity: 0.7, textTransform: 'capitalize' }}>{user?.role}</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        style={{ color: '#f87171', padding: '4px' }}
                        title="Logout"
                    >
                        <LogOut size={18} />
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="main-content">
                <Outlet />
            </main>

            {/* Change Password Modal */}
            {isPasswordModalOpen && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0, 0, 0, 0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div className="card" style={{ width: '100%', maxWidth: '400px', position: 'relative' }}>
                        <button
                            onClick={() => setIsPasswordModalOpen(false)}
                            style={{ position: 'absolute', top: '1rem', right: '1rem', color: 'var(--text-secondary)' }}
                        >
                            <X size={20} />
                        </button>

                        <h3 className="card-title" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Lock style={{ color: 'var(--primary)' }} size={20} />
                            Change Password
                        </h3>

                        {passwordError && (
                            <div style={{ padding: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: 'var(--radius-md)', marginBottom: '1rem', fontSize: '0.875rem' }}>
                                {passwordError}
                            </div>
                        )}

                        {passwordSuccess && (
                            <div style={{ padding: '0.75rem', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', borderRadius: 'var(--radius-md)', marginBottom: '1rem', fontSize: '0.875rem' }}>
                                {passwordSuccess}
                            </div>
                        )}

                        <form onSubmit={handlePasswordUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div className="form-group">
                                <label className="label">Current Password</label>
                                <input
                                    type="password"
                                    className="input"
                                    value={passwordData.currentPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="label">New Password</label>
                                <input
                                    type="password"
                                    className="input"
                                    value={passwordData.newPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                    required
                                    minLength={6}
                                />
                            </div>
                            <div className="form-group">
                                <label className="label">Confirm New Password</label>
                                <input
                                    type="password"
                                    className="input"
                                    value={passwordData.confirmPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                    required
                                    minLength={6}
                                />
                            </div>
                            <button type="submit" className="btn btn-primary" disabled={loading}>
                                {loading ? 'Updating...' : 'Update Password'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Layout;
