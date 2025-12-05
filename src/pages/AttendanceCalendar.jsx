import React, { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { startOfMonth, endOfMonth, eachDayOfInterval, format, isSameDay, startOfWeek, endOfWeek, addDays } from 'date-fns';
import { Calendar as CalendarIcon, CheckCircle, XCircle } from 'lucide-react';

const AttendanceCalendar = () => {
    const { user } = useAuth();
    const { attendance } = useData();

    const currentMonth = new Date();
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 });
    const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });

    const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
    const myAttendance = attendance.filter(a => a.username === user.username);

    const getDayStatus = (day) => {
        const isCurrentMonth = day.getMonth() === currentMonth.getMonth();
        const hasAttendance = myAttendance.some(a => isSameDay(new Date(a.clockInTime), day));
        const isFuture = day > new Date();

        return {
            isCurrentMonth,
            hasAttendance,
            isFuture,
            isToday: isSameDay(day, new Date())
        };
    };

    const stats = useMemo(() => {
        const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });
        const presentDays = monthDays.filter(day =>
            myAttendance.some(a => isSameDay(new Date(a.clockInTime), day))
        );
        const rate = ((presentDays.length / monthDays.length) * 100).toFixed(1);

        return {
            totalDays: monthDays.length,
            presentDays: presentDays.length,
            absentDays: monthDays.length - presentDays.length,
            rate
        };
    }, [myAttendance, monthStart, monthEnd]);

    return (
        <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <header>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
                    Attendance Calendar
                </h1>
                <p style={{ color: 'var(--text-secondary)' }}>
                    {format(currentMonth, 'MMMM yyyy')} - Visual attendance history
                </p>
            </header>

            {/* Stats Summary */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
                <div className="card" style={{ background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(16, 185, 129, 0.05))' }}>
                    <div style={{ textAlign: 'center' }}>
                        <CheckCircle size={32} style={{ color: 'var(--success)', margin: '0 auto 0.5rem' }} />
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Present</p>
                        <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{stats.presentDays}</p>
                    </div>
                </div>

                <div className="card" style={{ background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(239, 68, 68, 0.05))' }}>
                    <div style={{ textAlign: 'center' }}>
                        <XCircle size={32} style={{ color: 'var(--danger)', margin: '0 auto 0.5rem' }} />
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Absent</p>
                        <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{stats.absentDays}</p>
                    </div>
                </div>

                <div className="card" style={{ background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.1), rgba(79, 70, 229, 0.05))' }}>
                    <div style={{ textAlign: 'center' }}>
                        <CalendarIcon size={32} style={{ color: 'var(--primary)', margin: '0 auto 0.5rem' }} />
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Rate</p>
                        <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{stats.rate}%</p>
                    </div>
                </div>
            </div>

            {/* Calendar Grid */}
            <div className="card">
                <div style={{ padding: '1rem' }}>
                    {/* Weekday Headers */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                            <div key={day} style={{ textAlign: 'center', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', padding: '0.5rem' }}>
                                {day}
                            </div>
                        ))}
                    </div>

                    {/* Calendar Days */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.5rem' }}>
                        {calendarDays.map((day, index) => {
                            const status = getDayStatus(day);
                            const attendanceRecord = myAttendance.find(a => isSameDay(new Date(a.clockInTime), day));

                            return (
                                <div
                                    key={index}
                                    style={{
                                        aspectRatio: '1',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        borderRadius: 'var(--radius-md)',
                                        border: status.isToday ? '2px solid var(--primary)' : '1px solid var(--neutral-200)',
                                        background: status.hasAttendance
                                            ? 'rgba(16, 185, 129, 0.1)'
                                            : status.isFuture
                                                ? 'var(--neutral-100)'
                                                : status.isCurrentMonth
                                                    ? 'rgba(239, 68, 68, 0.05)'
                                                    : 'transparent',
                                        opacity: status.isCurrentMonth ? 1 : 0.3,
                                        cursor: attendanceRecord ? 'pointer' : 'default',
                                        transition: 'all 0.2s',
                                        position: 'relative'
                                    }}
                                    title={attendanceRecord ? `Clocked in at ${format(new Date(attendanceRecord.clockInTime), 'HH:mm')}` : ''}
                                >
                                    <span style={{
                                        fontSize: '0.875rem',
                                        fontWeight: status.isToday ? 'bold' : 'normal',
                                        color: status.hasAttendance ? 'var(--success)' : 'var(--text-main)'
                                    }}>
                                        {format(day, 'd')}
                                    </span>
                                    {status.hasAttendance && (
                                        <CheckCircle size={12} style={{ color: 'var(--success)', marginTop: '2px' }} />
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* Legend */}
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--neutral-200)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <div style={{ width: '16px', height: '16px', borderRadius: '4px', background: 'rgba(16, 185, 129, 0.2)', border: '1px solid var(--success)' }} />
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Present</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <div style={{ width: '16px', height: '16px', borderRadius: '4px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--neutral-200)' }} />
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Absent</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <div style={{ width: '16px', height: '16px', borderRadius: '4px', border: '2px solid var(--primary)' }} />
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Today</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AttendanceCalendar;
