import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; // Import useAuth to update context
import { authAPI } from '../services/api';
import { Mail, Key, CheckCircle, ArrowRight } from 'lucide-react';
import logo from '../assets/logo/logo.png';

const ForgotPasswordOTP = () => {
    const [step, setStep] = useState(1); // 1: User & Email, 2: OTP, 3: New Password
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();
    const { login: contextLogin } = useAuth(); // rename to avoid conflict if we had a local function

    const handleSendOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            // Only username is required now. System fetches email automatically.
            if (!username) {
                throw new Error('Please provide your username');
            }

            // We pass null/empty for email, backend will find it from username
            const { data } = await authAPI.sendOtp(username, null);

            // Backend should return the email it sent to, so we can display it
            if (data.email) {
                setEmail(data.email); // Set email state so we show it in Step 2 info
            }

            setStep(2);
            setSuccess('OTP sent to your registered email.');
        } catch (err) {
            setError(err.response?.data?.message || err.message || 'Failed to send OTP');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await authAPI.verifyOtp(email, otp);
            setStep(3);
            setSuccess('OTP Verified! Please enter your new password.');
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid or expired OTP');
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            return setError('Passwords do not match');
        }
        setLoading(true);
        setError('');
        try {
            const { data } = await authAPI.resetPasswordWithOtp(email, otp, newPassword);
            setSuccess('Password updated successfully! Logging in...');

            // After reset, the backend returns the user data and token directly
            contextLogin(data, data.token);

            setTimeout(() => {
                navigate('/');
            }, 1000);

        } catch (err) {
            setError(err.response?.data?.message || 'Failed to reset password');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-header">
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
                        <img src={logo} alt="Stellar Academy" style={{ height: '60px', width: 'auto' }} />
                    </div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                        Reset Password
                    </h1>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        {step === 1 && "Enter your username and registered email"}
                        {step === 2 && `Enter the 6-digit OTP sent to ${email}`}
                        {step === 3 && "Create a new secure password for your account"}
                    </p>
                </div>

                {error && <div className="p-3 mb-4 bg-red-100 text-red-700 rounded-md text-sm text-center">{error}</div>}
                {success && <div className="p-3 mb-4 bg-green-100 text-green-700 rounded-md text-sm text-center">{success}</div>}

                {step === 1 && (
                    <form onSubmit={handleSendOtp}>
                        <div className="form-group">
                            <label className="label">Username</label>
                            <div style={{ position: 'relative' }}>
                                <Mail size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
                                <input
                                    type="text"
                                    className="input"
                                    style={{ paddingLeft: '2.5rem' }}
                                    placeholder="Enter your username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                        {/* Email is now automatically fetched from the profile based on the username */}

                        <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                            {loading ? 'Validating...' : 'Send OTP'} <ArrowRight size={16} className="ml-2" />
                        </button>
                    </form>
                )}

                {step === 2 && (
                    <form onSubmit={handleVerifyOtp}>
                        <div className="form-group">
                            <label className="label">OTP Code</label>
                            <div style={{ position: 'relative' }}>
                                <Key size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
                                <input
                                    type="text"
                                    className="input"
                                    style={{ paddingLeft: '2.5rem', letterSpacing: '0.2rem' }}
                                    placeholder="123456"
                                    maxLength={6}
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                        <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                            {loading ? 'Verifying...' : 'Verify OTP'} <ArrowRight size={16} className="ml-2" />
                        </button>
                        <button
                            type="button"
                            className="w-full mt-3 text-sm text-blue-600 hover:text-blue-800"
                            onClick={() => setStep(1)}
                        >
                            Change Email Address
                        </button>
                    </form>
                )}

                {step === 3 && (
                    <form onSubmit={handleResetPassword}>
                        <div className="form-group">
                            <label className="label">New Password</label>
                            <div style={{ position: 'relative' }}>
                                <Key size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
                                <input
                                    type="password"
                                    className="input"
                                    style={{ paddingLeft: '2.5rem' }}
                                    placeholder="Enter new password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="label">Confirm New Password</label>
                            <div style={{ position: 'relative' }}>
                                <Key size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
                                <input
                                    type="password"
                                    className="input"
                                    style={{ paddingLeft: '2.5rem' }}
                                    placeholder="Confirm new password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                        <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                            {loading ? 'Updating...' : 'Reset Password & Login'} <CheckCircle size={16} className="ml-2" />
                        </button>
                    </form>
                )}

                <div className="mt-6 text-center">
                    <Link to="/login" className="text-sm text-gray-500 hover:text-gray-700">
                        Back to Password Login
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ForgotPasswordOTP;
