import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Bell, Trash2, Plus } from 'lucide-react';

const Notices = () => {
    const { notices, addNotice, deleteNotice } = useData();
    const [content, setContent] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!content.trim()) return;
        addNotice({ content });
        setContent('');
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <header>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>Notice Board</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Manage announcements for employees</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                <div style={{ gridColumn: 'span 1' }}>
                    <div className="card">
                        <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                            <Plus style={{ color: 'var(--primary)' }} size={20} />
                            Post Notice
                        </h3>
                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div className="form-group">
                                <label className="label">Announcement</label>
                                <textarea
                                    className="input"
                                    style={{ minHeight: '150px', resize: 'vertical' }}
                                    placeholder="Write your announcement here..."
                                    value={content}
                                    onChange={(e) => setContent(e.target.value)}
                                    required
                                />
                            </div>
                            <button type="submit" className="btn btn-primary w-full">
                                Post Notice
                            </button>
                        </form>
                    </div>
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                    <div className="card">
                        <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                            <Bell style={{ color: 'var(--primary)' }} size={20} />
                            Active Notices
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {notices.length === 0 ? (
                                <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>No notices posted.</p>
                            ) : (
                                notices.slice().reverse().map((notice) => (
                                    <div key={notice.id} style={{
                                        background: '#f8fafc',
                                        padding: '1rem',
                                        borderRadius: 'var(--radius-md)',
                                        border: '1px solid #e2e8f0',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'flex-start',
                                        gap: '1rem'
                                    }}>
                                        <div>
                                            <p style={{ color: 'var(--text-main)', whiteSpace: 'pre-wrap' }}>{notice.content}</p>
                                            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                                                Posted on {new Date(notice.createdAt).toLocaleDateString()} at {new Date(notice.createdAt).toLocaleTimeString()}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => deleteNotice(notice.id)}
                                            style={{ color: 'var(--text-secondary)', padding: '0.25rem', cursor: 'pointer' }}
                                            title="Delete"
                                        >
                                            <Trash2 size={18} />
                                        </button>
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

export default Notices;
