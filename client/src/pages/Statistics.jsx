import React, { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Users, Calendar, Clock, Award, Target } from 'lucide-react';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isWithinInterval, startOfMonth, endOfMonth } from 'date-fns';

const Statistics = () => {
    const { user, employees } = useAuth();
    const { attendance } = useData();
    const isAdmin = user.role === 'admin';

    // Calculate statistics
    const stats = useMemo(() => {
        const now = new Date();
        const thisWeekStart = startOfWeek(now, { weekStartsOn: 1 });
        const thisWeekEnd = endOfWeek(now, { weekStartsOn: 1 });
        const thisMonthStart = startOfMonth(now);
        const thisMonthEnd = endOfMonth(now);

        if (isAdmin) {
            // Admin statistics
            const todayAttendance = attendance.filter(a =>
                new Date(a.clockInTime).toDateString() === now.toDateString()
            );

            const thisWeekAttendance = attendance.filter(a =>
                isWithinInterval(new Date(a.clockInTime), { start: thisWeekStart, end: thisWeekEnd })
            );

            const attendanceRate = employees.length > 0
                ? ((todayAttendance.length / employees.length) * 100).toFixed(1)
                : 0;

            // Weekly trend data
            const weekDays = eachDayOfInterval({ start: thisWeekStart, end: thisWeekEnd });
            const weeklyTrend = weekDays.map(day => ({
                day: format(day, 'EEE'),
                count: attendance.filter(a =>
                    new Date(a.clockInTime).toDateString() === day.toDateString()
                ).length
            }));

            // Employee attendance breakdown
            const employeeStats = employees.map(emp => {
                const empAttendance = attendance.filter(a => a.username === emp.username);
                return {
                    name: emp.name.split(' ')[0],
                    days: empAttendance.length
                };
            }).sort((a, b) => b.days - a.days).slice(0, 5);

            return {
                totalEmployees: employees.length,
                todayPresent: todayAttendance.length,
                attendanceRate,
                weeklyTrend,
                topEmployees: employeeStats,
                thisWeekTotal: thisWeekAttendance.length
            };
        } else {
            // Employee statistics
            const myAttendance = attendance.filter(a => a.username === user.username);
            const thisMonthAttendance = myAttendance.filter(a =>
                isWithinInterval(new Date(a.clockInTime), { start: thisMonthStart, end: thisMonthEnd })
            );

            // Calculate average session duration
            const completedSessions = myAttendance.filter(a => a.clockOutTime);
            const avgDuration = completedSessions.length > 0
                ? completedSessions.reduce((sum, a) => {
                    const duration = new Date(a.clockOutTime) - new Date(a.clockInTime);
                    return sum + duration;
                }, 0) / completedSessions.length / (1000 * 60 * 60) // Convert to hours
                : 0;

            // Monthly trend
            const monthDays = eachDayOfInterval({ start: thisMonthStart, end: thisMonthEnd });
            const monthlyTrend = monthDays.slice(0, Math.min(monthDays.length, 15)).map(day => ({
                day: format(day, 'dd'),
                present: myAttendance.some(a => new Date(a.clockInTime).toDateString() === day.toDateString()) ? 1 : 0
            }));

            // Calculate streak
            let streak = 0;
            const sortedDates = [...new Set(myAttendance.map(a => new Date(a.clockInTime).toDateString()))].sort((a, b) => new Date(b) - new Date(a));
            for (let i = 0; i < sortedDates.length; i++) {
                const currentDate = new Date(sortedDates[i]);
                const expectedDate = new Date(now);
                expectedDate.setDate(expectedDate.getDate() - i);
                if (currentDate.toDateString() === expectedDate.toDateString()) {
                    streak++;
                } else {
                    break;
                }
            }

            return {
                totalDays: myAttendance.length,
                thisMonth: thisMonthAttendance.length,
                avgDuration: avgDuration.toFixed(1),
                streak,
                monthlyTrend,
                attendanceRate: ((thisMonthAttendance.length / monthDays.length) * 100).toFixed(1)
            };
        }
    }, [attendance, employees, user, isAdmin]);

    const COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444'];

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <header>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
                    {isAdmin ? 'Attendance Analytics' : 'My Statistics'}
                </h1>
                <p style={{ color: 'var(--text-secondary)' }}>
                    {isAdmin ? 'Overview of attendance trends and insights' : 'Your personal attendance insights'}
                </p>
            </header>

            {isAdmin ? (
                <>
                    {/* Admin Stats Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                        <div className="card" style={{ background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.1), rgba(79, 70, 229, 0.05))' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{ padding: '0.75rem', background: 'rgba(79, 70, 229, 0.2)', borderRadius: 'var(--radius-md)' }}>
                                    <Users size={24} style={{ color: 'var(--primary)' }} />
                                </div>
                                <div>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Total Employees</p>
                                    <p style={{ fontSize: '1.875rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{stats.totalEmployees}</p>
                                </div>
                            </div>
                        </div>

                        <div className="card" style={{ background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(16, 185, 129, 0.05))' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{ padding: '0.75rem', background: 'rgba(16, 185, 129, 0.2)', borderRadius: 'var(--radius-md)' }}>
                                    <Target size={24} style={{ color: 'var(--success)' }} />
                                </div>
                                <div>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Today Present</p>
                                    <p style={{ fontSize: '1.875rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{stats.todayPresent}</p>
                                </div>
                            </div>
                        </div>

                        <div className="card" style={{ background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.1), rgba(14, 165, 233, 0.05))' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{ padding: '0.75rem', background: 'rgba(14, 165, 233, 0.2)', borderRadius: 'var(--radius-md)' }}>
                                    <TrendingUp size={24} style={{ color: 'var(--secondary)' }} />
                                </div>
                                <div>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Attendance Rate</p>
                                    <p style={{ fontSize: '1.875rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{stats.attendanceRate}%</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Charts */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
                        {/* Weekly Trend */}
                        <div className="card">
                            <h3 className="card-title" style={{ marginBottom: '1rem' }}>Weekly Attendance Trend</h3>
                            <ResponsiveContainer width="100%" height={250}>
                                <LineChart data={stats.weeklyTrend}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--neutral-200)" />
                                    <XAxis dataKey="day" stroke="var(--text-secondary)" />
                                    <YAxis stroke="var(--text-secondary)" />
                                    <Tooltip contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--neutral-200)' }} />
                                    <Line type="monotone" dataKey="count" stroke="var(--primary)" strokeWidth={2} dot={{ fill: 'var(--primary)' }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Top Employees */}
                        <div className="card">
                            <h3 className="card-title" style={{ marginBottom: '1rem' }}>Top Attendees</h3>
                            <ResponsiveContainer width="100%" height={250}>
                                <BarChart data={stats.topEmployees}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--neutral-200)" />
                                    <XAxis dataKey="name" stroke="var(--text-secondary)" />
                                    <YAxis stroke="var(--text-secondary)" />
                                    <Tooltip contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--neutral-200)' }} />
                                    <Bar dataKey="days" fill="var(--primary)" radius={[8, 8, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </>
            ) : (
                <>
                    {/* Employee Stats Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                        <div className="card" style={{ background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.1), rgba(79, 70, 229, 0.05))' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{ padding: '0.75rem', background: 'rgba(79, 70, 229, 0.2)', borderRadius: 'var(--radius-md)' }}>
                                    <Calendar size={24} style={{ color: 'var(--primary)' }} />
                                </div>
                                <div>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>This Month</p>
                                    <p style={{ fontSize: '1.875rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{stats.thisMonth}</p>
                                </div>
                            </div>
                        </div>

                        <div className="card" style={{ background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(16, 185, 129, 0.05))' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{ padding: '0.75rem', background: 'rgba(16, 185, 129, 0.2)', borderRadius: 'var(--radius-md)' }}>
                                    <Award size={24} style={{ color: 'var(--success)' }} />
                                </div>
                                <div>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Streak</p>
                                    <p style={{ fontSize: '1.875rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{stats.streak} days</p>
                                </div>
                            </div>
                        </div>

                        <div className="card" style={{ background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.1), rgba(14, 165, 233, 0.05))' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{ padding: '0.75rem', background: 'rgba(14, 165, 233, 0.2)', borderRadius: 'var(--radius-md)' }}>
                                    <Clock size={24} style={{ color: 'var(--secondary)' }} />
                                </div>
                                <div>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Avg Duration</p>
                                    <p style={{ fontSize: '1.875rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{stats.avgDuration}h</p>
                                </div>
                            </div>
                        </div>

                        <div className="card" style={{ background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(245, 158, 11, 0.05))' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{ padding: '0.75rem', background: 'rgba(245, 158, 11, 0.2)', borderRadius: 'var(--radius-md)' }}>
                                    <TrendingUp size={24} style={{ color: 'var(--warning)' }} />
                                </div>
                                <div>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Attendance Rate</p>
                                    <p style={{ fontSize: '1.875rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{stats.attendanceRate}%</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Monthly Trend Chart */}
                    <div className="card">
                        <h3 className="card-title" style={{ marginBottom: '1rem' }}>Monthly Attendance Pattern</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={stats.monthlyTrend}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--neutral-200)" />
                                <XAxis dataKey="day" stroke="var(--text-secondary)" />
                                <YAxis stroke="var(--text-secondary)" />
                                <Tooltip contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--neutral-200)' }} />
                                <Bar dataKey="present" fill="var(--success)" radius={[8, 8, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </>
            )}
        </div>
    );
};

export default Statistics;
