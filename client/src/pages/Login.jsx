import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { User, Shield, Lock, Lightbulb } from 'lucide-react';
import logo from '../assets/logo/logo.png';

const Login = () => {
    const [isEmployee, setIsEmployee] = useState(true);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [lampGlowing, setLampGlowing] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        // Auto-turn on lamp after 5 seconds if user hasn't clicked
        const autoTimer = setTimeout(() => {
            if (!lampGlowing) {
                handleLampClick();
            }
        }, 5000);

        return () => {
            clearTimeout(autoTimer);
        };
    }, [lampGlowing]);

    const handleLampClick = () => {
        setLampGlowing(true);
        setTimeout(() => {
            setShowForm(true);
        }, 1500);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const role = isEmployee ? 'employee' : 'admin';

        try {
            await login(username, password, role);
            navigate('/');
        } catch (err) {
            console.error('Login failed', err);
            setError(err.message);
            alert(`Login Failed: ${err.message}`);
        }
    };

    return (
        <div style={{
            position: 'relative',
            width: '100vw',
            height: '100vh',
            overflow: 'hidden',
            background: 'linear-gradient(to bottom, #0f172a 0%, #1e293b 50%, #334155 100%)'
        }}>
            {/* Stars Background */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '60%',
                overflow: 'hidden'
            }}>
                {[...Array(80)].map((_, i) => {
                    const size = Math.random();
                    const starSize = size > 0.7 ? 3 : size > 0.4 ? 2 : 1;
                    return (
                        <div
                            key={i}
                            style={{
                                position: 'absolute',
                                width: starSize + 'px',
                                height: starSize + 'px',
                                background: '#fff',
                                borderRadius: '50%',
                                top: Math.random() * 100 + '%',
                                left: Math.random() * 100 + '%',
                                animation: `twinkle ${Math.random() * 4 + 3}s ease-in-out infinite`,
                                animationDelay: `${Math.random() * 3}s`,
                                boxShadow: starSize > 2 ? '0 0 6px #fff, 0 0 3px #fff' : '0 0 3px #fff',
                                opacity: Math.random() * 0.5 + 0.5
                            }}
                        />
                    );
                })}
            </div>

            {/* Road */}
            <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                width: '100%',
                height: '40%',
                background: 'linear-gradient(to bottom, #1e293b 0%, #0f172a 100%)',
                clipPath: 'polygon(0 30%, 100% 30%, 100% 100%, 0 100%)'
            }}>
                {/* Road Lines */}
                <div style={{
                    position: 'absolute',
                    bottom: '20%',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '4px',
                    height: '60px',
                    background: '#fbbf24',
                    animation: 'roadLine 1s linear infinite'
                }} />
            </div>

            {/* Hanging Lamp - Center */}
            <div style={{
                position: 'absolute',
                top: '8%',
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 10
            }}>
                {/* Ceiling attachment point */}
                <div style={{
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center'
                }}>
                    {/* Wire/Chain from ceiling */}
                    <div style={{
                        width: '2px',
                        height: '120px',
                        background: 'linear-gradient(to bottom, #1f2937, #374151)',
                        position: 'relative',
                        animation: showForm ? 'none' : 'swing 3s ease-in-out infinite'
                    }}>
                        {/* Wire segments for realism */}
                        {[...Array(6)].map((_, i) => (
                            <div key={i} style={{
                                position: 'absolute',
                                top: `${i * 20}px`,
                                left: '50%',
                                transform: 'translateX(-50%)',
                                width: '4px',
                                height: '2px',
                                background: '#4b5563',
                                borderRadius: '50%'
                            }} />
                        ))}
                    </div>

                    {/* Lamp Housing */}
                    <div style={{
                        position: 'relative',
                        width: '180px',
                        height: '180px',
                        marginTop: '-10px'
                    }}>
                        {/* Lamp Shade - Top */}
                        <div style={{
                            position: 'absolute',
                            top: '0',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            width: '140px',
                            height: '80px',
                            background: 'linear-gradient(to bottom, #111827, #1f2937)',
                            borderRadius: '70px 70px 0 0',
                            border: '3px solid #374151',
                            boxShadow: '0 -5px 20px rgba(0,0,0,0.5), inset 0 -10px 20px rgba(0,0,0,0.3)',
                            overflow: 'hidden'
                        }}>
                            {/* Shade rim */}
                            <div style={{
                                position: 'absolute',
                                bottom: '-3px',
                                left: '0',
                                width: '100%',
                                height: '8px',
                                background: 'linear-gradient(to bottom, #374151, #1f2937)',
                                borderRadius: '0 0 4px 4px'
                            }} />
                        </div>

                        {/* Light Bulb */}
                        <div style={{
                            position: 'absolute',
                            top: '60px',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            width: '75px',
                            height: '75px',
                            borderRadius: '50%',
                            background: lampGlowing
                                ? 'radial-gradient(circle at 30% 30%, #fffbeb 0%, #fef3c7 20%, #fbbf24 60%, #f59e0b 100%)'
                                : 'radial-gradient(circle at 30% 30%, #4b5563 0%, #374151 50%, #1f2937 100%)',
                            boxShadow: lampGlowing
                                ? '0 0 100px #fbbf24, 0 0 150px #f59e0b, inset -12px -12px 35px rgba(255,255,255,0.3), inset 12px 12px 25px rgba(0,0,0,0.2)'
                                : 'inset -5px -5px 15px rgba(255,255,255,0.05), inset 5px 5px 15px rgba(0,0,0,0.7)',
                            transition: 'all 1.2s ease',
                            border: lampGlowing ? '2px solid #f59e0b' : '2px solid #1f2937',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            zIndex: 5
                        }}>
                            {/* Filament */}
                            <div style={{
                                width: '2px',
                                height: '30px',
                                background: lampGlowing
                                    ? 'linear-gradient(to bottom, #fff, #fbbf24)'
                                    : '#374151',
                                borderRadius: '1px',
                                opacity: lampGlowing ? 1 : 0.3,
                                transition: 'all 1.2s ease',
                                boxShadow: lampGlowing ? '0 0 12px #fff' : 'none'
                            }} />
                        </div>

                        {/* Light Cone/Glow */}
                        {lampGlowing && (
                            <>
                                <div style={{
                                    position: 'absolute',
                                    top: '135px',
                                    left: '50%',
                                    transform: 'translateX(-50%)',
                                    width: '0',
                                    height: '0',
                                    borderLeft: '200px solid transparent',
                                    borderRight: '200px solid transparent',
                                    borderTop: '350px solid rgba(251, 191, 36, 0.25)',
                                    filter: 'blur(30px)',
                                    animation: 'lightFlicker 4s ease-in-out infinite'
                                }} />
                                {/* Inner brighter cone */}
                                <div style={{
                                    position: 'absolute',
                                    top: '135px',
                                    left: '50%',
                                    transform: 'translateX(-50%)',
                                    width: '0',
                                    height: '0',
                                    borderLeft: '120px solid transparent',
                                    borderRight: '120px solid transparent',
                                    borderTop: '250px solid rgba(251, 191, 36, 0.15)',
                                    filter: 'blur(20px)',
                                    animation: 'lightFlicker 4s ease-in-out infinite 0.5s'
                                }} />
                            </>
                        )}
                    </div>

                    {/* Pull Rope */}
                    {!lampGlowing && (
                        <div
                            onClick={handleLampClick}
                            style={{
                                position: 'absolute',
                                top: '160px',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                cursor: 'pointer',
                                animation: 'swing 2s ease-in-out infinite'
                            }}
                        >
                            {/* Rope */}
                            <div style={{
                                width: '3px',
                                height: '100px',
                                background: 'repeating-linear-gradient(to bottom, #9ca3af 0px, #9ca3af 5px, transparent 5px, transparent 10px)',
                                marginLeft: '0',
                                position: 'relative'
                            }}>
                                {/* Rope End Knot */}
                                <div style={{
                                    position: 'absolute',
                                    bottom: '-10px',
                                    left: '50%',
                                    transform: 'translateX(-50%)',
                                    width: '12px',
                                    height: '12px',
                                    background: '#6b7280',
                                    borderRadius: '50%',
                                    boxShadow: '0 2px 6px rgba(0,0,0,0.4)'
                                }} />
                            </div>

                            {/* Instruction */}
                            <p style={{
                                marginTop: '20px',
                                color: '#94a3b8',
                                fontSize: '14px',
                                fontWeight: '600',
                                textShadow: '0 2px 4px rgba(0,0,0,0.5)',
                                animation: 'pulse 2s ease-in-out infinite',
                                whiteSpace: 'nowrap',
                                textAlign: 'center'
                            }}>
                                Pull to light up
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Login Form */}
            <div
                className="login-card shadow-2xl"
                style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: showForm
                        ? 'translate(-50%, -50%) scale(1)'
                        : 'translate(-50%, -50%) scale(0.95)',
                    opacity: showForm ? 1 : 0,
                    transition: 'all 1.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
                    pointerEvents: showForm ? 'auto' : 'none',
                    zIndex: 20,
                    maxWidth: '420px',
                    width: '90%',
                    background: lampGlowing
                        ? 'linear-gradient(180deg, rgba(254, 243, 199, 0.12) 0%, rgba(15, 23, 42, 0.95) 30%, rgba(15, 23, 42, 0.98) 100%)'
                        : 'rgba(15, 23, 42, 0.95)',
                    backdropFilter: 'blur(10px)',
                    border: lampGlowing
                        ? '1px solid rgba(251, 191, 36, 0.3)'
                        : '1px solid rgba(148, 163, 184, 0.2)',
                    boxShadow: lampGlowing
                        ? '0 0 50px rgba(251, 191, 36, 0.25), 0 20px 60px rgba(0, 0, 0, 0.5)'
                        : '0 20px 60px rgba(0, 0, 0, 0.5)'
                }}
            >
                <div className="login-header">
                    <div className="flex justify-center mb-6">
                        <img src={logo} alt="Stellar Academy" style={{ height: '80px', width: 'auto' }} className="animate-fade-in" />
                    </div>
                    <p className="text-slate-500 font-medium">Attendance & Portal Management</p>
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

                    <button type="submit" className="btn btn-primary w-full">
                        {isEmployee ? <User size={18} /> : <Shield size={18} />}
                        Login as {isEmployee ? 'Employee' : 'Admin'}
                    </button>

                    <div className="mt-4 text-center">
                        <a href="/forgot-password" style={{ color: 'var(--primary)', fontSize: '0.875rem', textDecoration: 'none' }}>
                            Forgot Password?
                        </a>
                    </div>
                </form>
            </div>
        </div >
    );
};

export default Login;
