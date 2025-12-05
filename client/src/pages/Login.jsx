import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { User, Shield, Lock, BookOpen } from 'lucide-react';

const Login = () => {
    const [isEmployee, setIsEmployee] = useState(true);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();
        const role = isEmployee ? 'employee' : 'admin';
        const success = login(username, password, role);
        if (success) {
            navigate('/');
        } else {
            setError('Invalid credentials');
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-header">
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
                        <div style={{
                            width: '48px',
                            height: '48px',
                            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                            borderRadius: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white'
                        }}>
                            <BookOpen size={28} />
                        </div>
                    </div>
                    <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                        Stellar
                    </h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Attendance & Management</p>
                </div>

                <div className="role-switch">
                    <button
                        className={`role-btn ${isEmployee ? 'active' : ''}`}
                        onClick={() => setIsEmployee(true)}
                    >
                        Employee
                    </button>
                    <button
                        className={`role-btn ${!isEmployee ? 'active' : ''}`}
                        onClick={() => setIsEmployee(false)}
                    >
                        Admin
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="label">Username</label>
                        <div style={{ position: 'relative' }}>
                            <User size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
                            <input
                                type="text"
                                className="input"
                                style={{ paddingLeft: '2.5rem' }}
                                placeholder={isEmployee ? "emp" : "admin"}
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="label">Password</label>
                        <div style={{ position: 'relative' }}>
                            <Lock size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
                            <input
                                type="password"
                                className="input"
                                style={{ paddingLeft: '2.5rem' }}
                                placeholder={isEmployee ? "emp" : "admin"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    {error && <p style={{ color: 'var(--danger)', fontSize: '0.875rem', textAlign: 'center', marginBottom: '1rem' }}>{error}</p>}

                    <button type="submit" className="btn btn-primary w-full" style={{ gap: '0.5rem' }}>
                        {isEmployee ? <User size={18} /> : <Shield size={18} />}
                        Login as {isEmployee ? 'Employee' : 'Admin'}
                    </button>
                </form>

                <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    <p style={{ marginBottom: '0.25rem' }}>Demo Credentials:</p>
                    <p>Employee: emp / emp</p>
                    <p>Admin: admin / admin</p>
                </div>
            </div>
        </div>
    );
};

export default Login;
