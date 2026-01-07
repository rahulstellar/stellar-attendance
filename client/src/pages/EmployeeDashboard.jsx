import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { Camera, MapPin, Clock, CheckCircle, AlertCircle, LogIn, LogOut } from 'lucide-react';

const EmployeeDashboard = () => {
    const { user } = useAuth();
    const { attendance, addAttendance, updateAttendance, notices } = useData();
    const [activeSession, setActiveSession] = useState(null);
    const [showCamera, setShowCamera] = useState(false);
    const [location, setLocation] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const videoRef = useRef(null);
    const canvasRef = useRef(null);

    useEffect(() => {
        // Check for active session today
        const today = new Date().toDateString();
        const currentSession = attendance.find(a =>
            a.username === user.username &&
            new Date(a.clockInTime).toDateString() === today &&
            !a.clockOutTime
        );
        if (currentSession) setActiveSession(currentSession);
    }, [attendance, user]);

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
        } catch (err) {
            setError('Camera access denied');
            throw err;
        }
    };

    const stopCamera = () => {
        const stream = videoRef.current?.srcObject;
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
    };

    const capturePhoto = () => {
        const context = canvasRef.current.getContext('2d');
        context.drawImage(videoRef.current, 0, 0, 320, 240);
        return canvasRef.current.toDataURL('image/jpeg');
    };

    const getLocation = () => {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject('Geolocation not supported by this browser.');
                return;
            }

            // 1. Try High Accuracy first
            console.log('Attempting High Accuracy Location...');
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    console.log('High Accuracy Success');
                    resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude });
                },
                (err) => {
                    console.warn('High Accuracy failed, trying Low Accuracy...', err.message);

                    // 2. Fallback to Low Accuracy (better for indoors/weak GPS)
                    navigator.geolocation.getCurrentPosition(
                        (pos) => {
                            console.log('Low Accuracy Success');
                            resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude });
                        },
                        (errFinal) => {
                            let errorMessage = 'Location access denied.';
                            switch (errFinal.code) {
                                case errFinal.PERMISSION_DENIED:
                                    errorMessage = 'User denied Geolocation. Please reset permissions in browser settings.';
                                    break;
                                case errFinal.POSITION_UNAVAILABLE:
                                    errorMessage = 'Location signal weak or unavailable. Try moving outdoors.';
                                    break;
                                case errFinal.TIMEOUT:
                                    errorMessage = 'Location request timed out. Please check your GPS settings.';
                                    break;
                                default:
                                    errorMessage = 'An unknown error occurred fetching location.';
                                    break;
                            }
                            console.error('Geolocation Final Error:', errFinal);
                            reject(errorMessage);
                        },
                        {
                            enableHighAccuracy: false, // Accept WiFi/Cell location
                            timeout: 30000,           // Give it 30 seconds (very generous)
                            maximumAge: Infinity      // Accept any cached location to avoid timeout
                        }
                    );
                },
                {
                    enableHighAccuracy: true,
                    timeout: 5000, // Short timeout for high accuracy before giving up
                    maximumAge: 0
                }
            );
        });
    };

    const handleClockIn = async () => {
        setLoading(true);
        setError('');
        setShowCamera(true);

        try {
            await startCamera();
            // Try to get location, but don't block if it fails
            try {
                const loc = await getLocation();
                setLocation(loc);
            } catch (locErr) {
                console.warn('Location failed, proceeding without it:', locErr);
                setLocation({ lat: 0, lng: 0, error: 'Location Unavailable' });
                // Optional: set a warning notice if you want
                // setError('Warning: Location could not be captured.');
            }
        } catch (err) {
            setError('Camera access failed: ' + err.toString());
            setLoading(false);
            stopCamera();
            setShowCamera(false);
        }
    };

    const confirmClockIn = () => {
        const photo = capturePhoto();
        const record = {
            username: user.username,
            name: user.name,
            batch: 'N/A',
            topic: 'Daily Attendance',
            clockInTime: new Date().toISOString(),
            clockInLocation: location,
            clockInPhoto: photo,
            status: 'Present'
        };
        addAttendance(record);
        stopCamera();
        setShowCamera(false);
        setLoading(false);
        setActiveSession(record);
    };

    const handleClockOut = async () => {
        setLoading(true);
        setShowCamera(true);

        try {
            await startCamera();
            try {
                const loc = await getLocation();
                setLocation(loc);
            } catch (locErr) {
                console.warn('Location failed, proceeding without it:', locErr);
                setLocation({ lat: 0, lng: 0, error: 'Location Unavailable' });
            }
        } catch (err) {
            setError('Camera access failed: ' + err.toString());
            setLoading(false);
            stopCamera();
            setShowCamera(false);
        }
    };

    const confirmClockOut = () => {
        const photo = capturePhoto();
        updateAttendance(activeSession._id, {
            clockOutTime: new Date().toISOString(),
            clockOutLocation: location,
            clockOutPhoto: photo
        });
        stopCamera();
        setShowCamera(false);
        setLoading(false);
        setActiveSession(null);
    };

    const cancelCamera = () => {
        stopCamera();
        setShowCamera(false);
        setLoading(false);
        setLocation(null);
    };

    // Calculate session duration
    const getSessionDuration = () => {
        if (!activeSession) return '0h 0m';
        const start = new Date(activeSession.clockInTime);
        const now = new Date();
        const diff = Math.floor((now - start) / 1000 / 60); // minutes
        const hours = Math.floor(diff / 60);
        const minutes = diff % 60;
        return `${hours}h ${minutes}m`;
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>Welcome back, {user.name}</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Ready to start your session?</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: '1.875rem', fontFamily: 'monospace', color: 'var(--primary)' }}>
                        {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{new Date().toDateString()}</p>
                </div>
            </header>

            {/* Notices */}
            {notices.length > 0 && (
                <div style={{
                    background: 'linear-gradient(to right, rgba(79, 70, 229, 0.1), rgba(124, 58, 237, 0.1))',
                    border: '1px solid rgba(79, 70, 229, 0.2)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem'
                }}>
                    <div style={{ background: 'rgba(79, 70, 229, 0.1)', padding: '0.5rem', borderRadius: 'var(--radius-md)' }}>
                        <AlertCircle size={24} style={{ color: 'var(--primary)' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                        <h3 style={{ fontWeight: 600, color: 'var(--primary-dark)' }}>Latest Notice</h3>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{notices[notices.length - 1].content}</p>
                    </div>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {/* Clock In/Out Card */}
                <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', top: 0, right: 0, padding: '1rem', opacity: 0.05 }}>
                        <Clock size={120} />
                    </div>

                    <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                        <Clock style={{ color: 'var(--primary)' }} />
                        Attendance
                    </h2>

                    {error && (
                        <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--danger)', padding: '0.75rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem', fontSize: '0.875rem' }}>
                            {error}
                        </div>
                    )}

                    {!showCamera ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {activeSession ? (
                                <>
                                    <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                            <CheckCircle size={20} style={{ color: 'var(--success)' }} />
                                            <span style={{ fontWeight: 600, color: 'var(--success)' }}>Active Session</span>
                                        </div>
                                        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                            Clocked in at {new Date(activeSession.clockInTime).toLocaleTimeString()}
                                        </p>
                                        <p style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--text-main)', marginTop: '0.5rem' }}>
                                            Duration: {getSessionDuration()}
                                        </p>
                                    </div>
                                    <button
                                        onClick={handleClockOut}
                                        disabled={loading}
                                        className="btn"
                                        style={{
                                            background: 'var(--danger)',
                                            color: 'white',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '0.5rem'
                                        }}
                                    >
                                        <LogOut size={20} />
                                        {loading ? 'Processing...' : 'Clock Out'}
                                    </button>
                                </>
                            ) : (
                                <button
                                    onClick={handleClockIn}
                                    disabled={loading}
                                    className="btn btn-primary"
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '0.5rem'
                                    }}
                                >
                                    <LogIn size={20} />
                                    {loading ? 'Processing...' : 'Clock In'}
                                </button>
                            )}
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div style={{ position: 'relative', borderRadius: 'var(--radius-md)', overflow: 'hidden', background: '#000' }}>
                                <video
                                    ref={videoRef}
                                    autoPlay
                                    style={{ width: '100%', height: 'auto', display: 'block' }}
                                />
                                <canvas ref={canvasRef} width="320" height="240" style={{ display: 'none' }} />

                                {location && (
                                    <div style={{
                                        position: 'absolute',
                                        top: '0.5rem',
                                        right: '0.5rem',
                                        background: 'rgba(16, 185, 129, 0.9)',
                                        color: 'white',
                                        padding: '0.5rem',
                                        borderRadius: 'var(--radius-md)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.25rem',
                                        fontSize: '0.75rem'
                                    }}>
                                        <MapPin size={14} />
                                        Location captured
                                    </div>
                                )}
                            </div>

                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button
                                    onClick={activeSession ? confirmClockOut : confirmClockIn}
                                    disabled={!location}
                                    className="btn btn-primary"
                                    style={{ flex: 1 }}
                                >
                                    <Camera size={18} style={{ marginRight: '0.5rem' }} />
                                    Capture & {activeSession ? 'Clock Out' : 'Clock In'}
                                </button>
                                <button
                                    onClick={cancelCamera}
                                    className="btn"
                                    style={{ background: 'var(--neutral-200)', color: 'var(--text-main)' }}
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Today's Stats */}
                <div className="card">
                    <h2 className="card-title" style={{ marginBottom: '1.5rem' }}>Today's Summary</h2>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: '#f8fafc', borderRadius: 'var(--radius-md)' }}>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Status</span>
                            <span style={{
                                fontWeight: 600,
                                color: activeSession ? 'var(--success)' : 'var(--text-secondary)',
                                fontSize: '0.875rem'
                            }}>
                                {activeSession ? 'Clocked In' : 'Not Clocked In'}
                            </span>
                        </div>

                        {activeSession && (
                            <>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: '#f8fafc', borderRadius: 'var(--radius-md)' }}>
                                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Clock In Time</span>
                                    <span style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.875rem' }}>
                                        {new Date(activeSession.clockInTime).toLocaleTimeString()}
                                    </span>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: '#f8fafc', borderRadius: 'var(--radius-md)' }}>
                                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Duration</span>
                                    <span style={{ fontWeight: 600, color: 'var(--primary)', fontSize: '0.875rem' }}>
                                        {getSessionDuration()}
                                    </span>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EmployeeDashboard;
