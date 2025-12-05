import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Users, Clock, CheckCircle, MapPin } from 'lucide-react';

const AdminDashboard = () => {
    const { attendance, batches } = useData();
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedBatch, setSelectedBatch] = useState('All');

    const filteredAttendance = attendance.filter(record => {
        const matchesDate = new Date(record.clockInTime).toDateString() === new Date(selectedDate).toDateString();
        const matchesBatch = selectedBatch === 'All' || record.batch === selectedBatch;
        return matchesDate && matchesBatch;
    });

    const stats = {
        total: filteredAttendance.length,
        active: filteredAttendance.filter(r => !r.clockOutTime).length,
        completed: filteredAttendance.filter(r => r.clockOutTime).length
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <header style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>Admin Dashboard</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Overview of daily activities</p>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <input
                        type="date"
                        className="input"
                        style={{ width: 'auto', marginBottom: 0 }}
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                    />
                    <select
                        className="input"
                        style={{ width: 'auto', marginBottom: 0 }}
                        value={selectedBatch}
                        onChange={(e) => setSelectedBatch(e.target.value)}
                    >
                        <option value="All">All Batches</option>
                        {batches.map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                </div>
            </header>

            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
                <div className="card" style={{ background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.05), rgba(79, 70, 229, 0.1))', border: '1px solid rgba(79, 70, 229, 0.2)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ padding: '0.75rem', background: 'rgba(79, 70, 229, 0.2)', borderRadius: 'var(--radius-md)', color: 'var(--primary)' }}>
                            <Users size={24} />
                        </div>
                        <div>
                            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Total Present</p>
                            <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{stats.total}</p>
                        </div>
                    </div>
                </div>

                <div className="card" style={{ background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.05), rgba(16, 185, 129, 0.1))', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ padding: '0.75rem', background: 'rgba(16, 185, 129, 0.2)', borderRadius: 'var(--radius-md)', color: 'var(--success)' }}>
                            <Clock size={24} />
                        </div>
                        <div>
                            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Active Sessions</p>
                            <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{stats.active}</p>
                        </div>
                    </div>
                </div>

                <div className="card" style={{ background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.05), rgba(14, 165, 233, 0.1))', border: '1px solid rgba(14, 165, 233, 0.2)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ padding: '0.75rem', background: 'rgba(14, 165, 233, 0.2)', borderRadius: 'var(--radius-md)', color: 'var(--secondary)' }}>
                            <CheckCircle size={24} />
                        </div>
                        <div>
                            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Completed</p>
                            <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{stats.completed}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Attendance List */}
            <div className="card" style={{ overflow: 'hidden' }}>
                <h3 className="card-title" style={{ marginBottom: '1.5rem' }}>Attendance Log</h3>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid #e2e8f0', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                                <th style={{ padding: '1rem', fontWeight: 600 }}>Employee</th>
                                <th style={{ padding: '1rem', fontWeight: 600 }}>Batch / Topic</th>
                                <th style={{ padding: '1rem', fontWeight: 600 }}>Time In</th>
                                <th style={{ padding: '1rem', fontWeight: 600 }}>Time Out</th>
                                <th style={{ padding: '1rem', fontWeight: 600 }}>Status</th>
                                <th style={{ padding: '1rem', fontWeight: 600 }}>Location</th>
                            </tr>
                        </thead>
                        <tbody style={{ fontSize: '0.875rem' }}>
                            {filteredAttendance.length === 0 ? (
                                <tr>
                                    <td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                        No records found for this date.
                                    </td>
                                </tr>
                            ) : (
                                filteredAttendance.map((record) => (
                                    <tr key={record._id || record.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-secondary)' }}>
                                                    {record.name[0]}
                                                </div>
                                                <div>
                                                    <p style={{ fontWeight: 500, color: 'var(--text-main)' }}>{record.name}</p>
                                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{record.username}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <p style={{ color: 'var(--primary)', fontWeight: 500 }}>{record.batch}</p>
                                            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{record.topic}</p>
                                        </td>
                                        <td style={{ padding: '1rem', fontFamily: 'monospace', color: 'var(--text-main)' }}>
                                            {new Date(record.clockInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                        <td style={{ padding: '1rem', fontFamily: 'monospace', color: 'var(--text-main)' }}>
                                            {record.clockOutTime ?
                                                new Date(record.clockOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) :
                                                '-'
                                            }
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <span style={{
                                                padding: '0.25rem 0.5rem',
                                                borderRadius: '9999px',
                                                fontSize: '0.75rem',
                                                fontWeight: 500,
                                                backgroundColor: !record.clockOutTime ? 'rgba(16, 185, 129, 0.1)' : '#f1f5f9',
                                                color: !record.clockOutTime ? 'var(--success)' : 'var(--text-secondary)',
                                                border: !record.clockOutTime ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid #e2e8f0'
                                            }}>
                                                {!record.clockOutTime ? 'Active' : 'Completed'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            {record.clockInLocation ? (
                                                <a
                                                    href={`https://www.google.com/maps?q=${record.clockInLocation.lat},${record.clockInLocation.lng}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--primary)', textDecoration: 'none' }}
                                                >
                                                    <MapPin size={14} /> View
                                                </a>
                                            ) : (
                                                <span style={{ color: 'var(--text-secondary)' }}>N/A</span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
