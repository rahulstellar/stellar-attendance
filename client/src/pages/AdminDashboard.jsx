import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Users, Clock, CheckCircle, MapPin, Eye, X } from 'lucide-react';

const AdminDashboard = () => {
    const { attendance, batches, requests } = useData();
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedBatch, setSelectedBatch] = useState('All');
    const [selectedRecord, setSelectedRecord] = useState(null);
    const [showPhotoModal, setShowPhotoModal] = useState(false);

    const handleViewPhotos = (record) => {
        setSelectedRecord(record);
        setShowPhotoModal(true);
    };

    const closePhotoModal = () => {
        setShowPhotoModal(false);
        setSelectedRecord(null);
    };

    const filteredAttendance = attendance.filter(record => {
        const matchesDate = new Date(record.clockInTime).toDateString() === new Date(selectedDate).toDateString();
        const matchesBatch = selectedBatch === 'All' || record.batch === selectedBatch;
        return matchesDate && matchesBatch;
    });

    const pendingRequests = requests.filter(r => r.status === 'Pending').length;

    const stats = {
        // Fix: Count unique users instead of total sessions for "Total Present"
        total: new Set(filteredAttendance.map(r => r.username)).size,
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
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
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

                <div className="card" style={{ background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.05), rgba(249, 115, 22, 0.1))', border: '1px solid rgba(249, 115, 22, 0.2)' }}>
                    <a href="/admin/requests" style={{ textDecoration: 'none', color: 'inherit' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{ padding: '0.75rem', background: 'rgba(249, 115, 22, 0.2)', borderRadius: 'var(--radius-md)', color: 'var(--warning)' }}>
                                <CheckCircle size={24} /> {/* Reusing CheckCircle, ideally Import FileText/Bell */}
                            </div>
                            <div>
                                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Pending Requests</p>
                                <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{pendingRequests}</p>
                            </div>
                        </div>
                    </a>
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
                                <th style={{ padding: '1rem', textAlign: 'center', fontWeight: 600 }}>Photos</th>
                            </tr>
                        </thead>
                        <tbody style={{ fontSize: '0.875rem' }}>
                            {filteredAttendance.length === 0 ? (
                                <tr>
                                    <td colSpan="7" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                        No records found for this date.
                                    </td>
                                </tr>
                            ) : (
                                filteredAttendance.map((record) => (
                                    <tr key={record._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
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
                                                    style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--primary)', textDecoration: 'none', fontWeight: 500 }}
                                                    title="View on Google Maps"
                                                >
                                                    <MapPin size={16} /> View Map
                                                </a>
                                            ) : (
                                                <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>Not Available</span>
                                            )}
                                        </td>
                                        <td style={{ padding: '1rem', textAlign: 'center' }}>
                                            <button
                                                onClick={() => handleViewPhotos(record)}
                                                style={{
                                                    padding: '0.5rem',
                                                    borderRadius: 'var(--radius-md)',
                                                    background: 'rgba(79, 70, 229, 0.1)',
                                                    color: 'var(--primary)',
                                                    border: 'none',
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '0.25rem',
                                                    margin: '0 auto'
                                                }}
                                                title="View Photos"
                                            >
                                                <Eye size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Photo Modal */}
            {showPhotoModal && selectedRecord && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0, 0, 0, 0.7)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    padding: '1rem'
                }} onClick={closePhotoModal}>
                    <div className="card" style={{
                        width: '100%',
                        maxWidth: '900px',
                        maxHeight: '90vh',
                        overflow: 'auto',
                        position: 'relative'
                    }} onClick={(e) => e.stopPropagation()}>
                        <button
                            onClick={closePhotoModal}
                            style={{
                                position: 'absolute',
                                top: '1rem',
                                right: '1rem',
                                color: 'var(--text-secondary)',
                                background: 'var(--bg-surface)',
                                border: '1px solid var(--neutral-200)',
                                borderRadius: '50%',
                                width: '32px',
                                height: '32px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                zIndex: 1
                            }}
                        >
                            <X size={20} />
                        </button>

                        <h3 className="card-title" style={{ marginBottom: '1rem' }}>
                            Attendance Photos - {selectedRecord.name}
                        </h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
                            {new Date(selectedRecord.clockInTime).toLocaleDateString()} • {selectedRecord.batch}
                        </p>

                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                            gap: '1.5rem'
                        }}>
                            {/* Clock In Photo */}
                            <div>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    marginBottom: '0.75rem'
                                }}>
                                    <Clock size={18} style={{ color: 'var(--success)' }} />
                                    <h4 style={{ fontWeight: 600, color: 'var(--text-main)' }}>Clock In</h4>
                                </div>
                                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                                    {new Date(selectedRecord.clockInTime).toLocaleTimeString()}
                                </p>
                                {selectedRecord.clockInPhoto ? (
                                    <img
                                        src={`http://localhost:5000/${selectedRecord.clockInPhoto.replace(/\\/g, '/')}`}
                                        alt="Clock In"
                                        style={{
                                            width: '100%',
                                            borderRadius: 'var(--radius-md)',
                                            border: '1px solid var(--neutral-200)',
                                            objectFit: 'cover',
                                            maxHeight: '400px'
                                        }}
                                    />
                                ) : (
                                    <div style={{
                                        width: '100%',
                                        height: '200px',
                                        borderRadius: 'var(--radius-md)',
                                        border: '1px dashed var(--neutral-300)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'var(--text-secondary)',
                                        fontSize: '0.875rem'
                                    }}>
                                        No photo available
                                    </div>
                                )}
                            </div>

                            {/* Clock Out Photo */}
                            <div>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    marginBottom: '0.75rem'
                                }}>
                                    <Clock size={18} style={{ color: 'var(--danger)' }} />
                                    <h4 style={{ fontWeight: 600, color: 'var(--text-main)' }}>Clock Out</h4>
                                </div>
                                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                                    {selectedRecord.clockOutTime ? new Date(selectedRecord.clockOutTime).toLocaleTimeString() : 'Not clocked out yet'}
                                </p>
                                {selectedRecord.clockOutPhoto ? (
                                    <img
                                        src={`http://localhost:5000/${selectedRecord.clockOutPhoto.replace(/\\/g, '/')}`}
                                        alt="Clock Out"
                                        style={{
                                            width: '100%',
                                            borderRadius: 'var(--radius-md)',
                                            border: '1px solid var(--neutral-200)',
                                            objectFit: 'cover',
                                            maxHeight: '400px'
                                        }}
                                    />
                                ) : (
                                    <div style={{
                                        width: '100%',
                                        height: '200px',
                                        borderRadius: 'var(--radius-md)',
                                        border: '1px dashed var(--neutral-300)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'var(--text-secondary)',
                                        fontSize: '0.875rem'
                                    }}>
                                        {selectedRecord.clockOutTime ? 'No photo available' : 'Not clocked out yet'}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
