import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { Check, X, Clock, Calendar, FileText } from 'lucide-react';

const Requests = () => {
    const { user } = useAuth();
    const { requests, addRequest, updateRequestStatus } = useData();
    const [type, setType] = useState('Leave');
    const [reason, setReason] = useState('');
    const [dates, setDates] = useState('');

    const isAdmin = user.role === 'admin';

    const myRequests = isAdmin ? requests : requests.filter(r => r.username === user.username);
    const pendingRequests = isAdmin ? requests.filter(r => r.status === 'Pending') : [];

    const handleSubmit = (e) => {
        e.preventDefault();
        addRequest({
            username: user.username,
            name: user.name,
            type,
            reason,
            dates,
        });
        setReason('');
        setDates('');
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <header>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
                    {isAdmin ? 'Manage Requests' : 'My Requests'}
                </h1>
                <p style={{ color: 'var(--text-secondary)' }}>
                    {isAdmin ? 'Approve or deny employee requests' : 'Apply for leave or permission'}
                </p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: isAdmin ? '1fr' : 'repeat(3, 1fr)', gap: '1.5rem' }}>
                {/* Request Form (Employee Only) */}
                {!isAdmin && (
                    <div style={{ gridColumn: 'span 1' }}>
                        <div className="card" style={{ position: 'sticky', top: '1.5rem' }}>
                            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                                <FileText style={{ color: 'var(--primary)' }} size={20} />
                                New Request
                            </h3>
                            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div className="form-group">
                                    <label className="label">Type</label>
                                    <select
                                        className="input"
                                        value={type}
                                        onChange={(e) => setType(e.target.value)}
                                    >
                                        <option value="Leave">Leave</option>
                                        <option value="Permission">Permission</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="label">Date(s)</label>
                                    <input
                                        type="text"
                                        className="input"
                                        placeholder="e.g. 2023-10-25"
                                        value={dates}
                                        onChange={(e) => setDates(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="label">Reason</label>
                                    <textarea
                                        className="input"
                                        style={{ minHeight: '100px', resize: 'vertical' }}
                                        placeholder="Reason for request..."
                                        value={reason}
                                        onChange={(e) => setReason(e.target.value)}
                                        required
                                    />
                                </div>
                                <button type="submit" className="btn btn-primary w-full">
                                    Submit Request
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {/* Request List */}
                <div style={{ gridColumn: isAdmin ? 'span 1' : 'span 2' }}>
                    <div className="card">
                        <h3 className="card-title" style={{ marginBottom: '1.5rem' }}>Request History</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {myRequests.length === 0 ? (
                                <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>No requests found.</p>
                            ) : (
                                myRequests.slice().reverse().map((req) => (
                                    <div key={req._id} style={{
                                        background: '#f8fafc',
                                        padding: '1rem',
                                        borderRadius: 'var(--radius-md)',
                                        border: '1px solid #e2e8f0',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '1rem'
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                                                    <span style={{
                                                        padding: '0.125rem 0.5rem',
                                                        borderRadius: '4px',
                                                        fontSize: '0.75rem',
                                                        fontWeight: 500,
                                                        backgroundColor: req.type === 'Leave' ? 'rgba(249, 115, 22, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                                                        color: req.type === 'Leave' ? '#f97316' : '#3b82f6'
                                                    }}>
                                                        {req.type}
                                                    </span>
                                                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>•</span>
                                                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{new Date(req.createdAt).toLocaleDateString()}</span>
                                                    {isAdmin && (
                                                        <>
                                                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>•</span>
                                                            <span style={{ color: 'var(--text-main)', fontWeight: 500, fontSize: '0.875rem' }}>{req.name}</span>
                                                        </>
                                                    )}
                                                </div>
                                                <p style={{ color: 'var(--text-main)', fontWeight: 500, marginBottom: '0.25rem' }}>{req.reason}</p>
                                                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                    <Calendar size={12} /> {req.dates}
                                                </p>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                {isAdmin && req.status === 'Pending' ? (
                                                    <>
                                                        <button
                                                            onClick={() => updateRequestStatus(req._id, 'Approved')}
                                                            style={{ padding: '0.5rem', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', transition: 'background 0.2s' }}
                                                            title="Approve"
                                                        >
                                                            <Check size={18} />
                                                        </button>
                                                        <button
                                                            onClick={() => updateRequestStatus(req._id, 'Denied')}
                                                            style={{ padding: '0.5rem', borderRadius: '50%', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', transition: 'background 0.2s' }}
                                                            title="Deny"
                                                        >
                                                            <X size={18} />
                                                        </button>
                                                    </>
                                                ) : (
                                                    <span style={{
                                                        padding: '0.25rem 0.75rem',
                                                        borderRadius: '9999px',
                                                        fontSize: '0.75rem',
                                                        fontWeight: 500,
                                                        border: '1px solid',
                                                        backgroundColor: req.status === 'Approved' ? 'rgba(16, 185, 129, 0.1)' : req.status === 'Denied' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(234, 179, 8, 0.1)',
                                                        color: req.status === 'Approved' ? 'var(--success)' : req.status === 'Denied' ? 'var(--danger)' : 'var(--warning)',
                                                        borderColor: req.status === 'Approved' ? 'rgba(16, 185, 129, 0.2)' : req.status === 'Denied' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(234, 179, 8, 0.2)'
                                                    }}>
                                                        {req.status}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Requests;
