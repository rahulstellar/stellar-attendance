import React from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { Download, FileText, Table } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

const Reports = () => {
    const { user } = useAuth();
    const { attendance } = useData();

    const isAdmin = user.role === 'admin';
    const myAttendance = isAdmin ? attendance : attendance.filter(r => r.username === user.username);

    const downloadPDF = () => {
        const doc = new jsPDF();
        doc.text('Stellar Attendance Report', 14, 15);
        doc.setFontSize(10);
        doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 22);

        const tableColumn = ["Date", "Name", "Batch", "Topic", "In", "Out", "Status"];
        const tableRows = [];

        myAttendance.forEach(record => {
            const recordData = [
                new Date(record.clockInTime).toLocaleDateString(),
                record.name,
                record.batch,
                record.topic,
                new Date(record.clockInTime).toLocaleTimeString(),
                record.clockOutTime ? new Date(record.clockOutTime).toLocaleTimeString() : '-',
                record.clockOutTime ? 'Completed' : 'Active'
            ];
            tableRows.push(recordData);
        });

        doc.autoTable(tableColumn, tableRows, { startY: 30 });
        doc.save(`stellar_report_${Date.now()}.pdf`);
    };

    const downloadExcel = () => {
        const ws = XLSX.utils.json_to_sheet(myAttendance.map(r => ({
            Date: new Date(r.clockInTime).toLocaleDateString(),
            Name: r.name,
            Batch: r.batch,
            Topic: r.topic,
            ClockIn: new Date(r.clockInTime).toLocaleTimeString(),
            ClockOut: r.clockOutTime ? new Date(r.clockOutTime).toLocaleTimeString() : '-',
            Status: r.clockOutTime ? 'Completed' : 'Active'
        })));
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Attendance");
        XLSX.writeFile(wb, `stellar_report_${Date.now()}.xlsx`);
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <header>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>Reports</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Download attendance records</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                <div
                    className="card"
                    onClick={downloadPDF}
                    style={{ cursor: 'pointer', transition: 'all 0.2s', border: '1px solid #e2e8f0' }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#f87171'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.transform = 'translateY(0)'; }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: 'var(--radius-lg)', color: '#f87171' }}>
                            <FileText size={32} />
                        </div>
                        <div>
                            <h3 style={{ fontWeight: 'bold', fontSize: '1.125rem', color: 'var(--text-main)' }}>Export as PDF</h3>
                            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Download a printable document format</p>
                        </div>
                        <Download style={{ marginLeft: 'auto', color: 'var(--text-secondary)' }} />
                    </div>
                </div>

                <div
                    className="card"
                    onClick={downloadExcel}
                    style={{ cursor: 'pointer', transition: 'all 0.2s', border: '1px solid #e2e8f0' }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#10b981'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.transform = 'translateY(0)'; }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ padding: '1rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: 'var(--radius-lg)', color: '#10b981' }}>
                            <Table size={32} />
                        </div>
                        <div>
                            <h3 style={{ fontWeight: 'bold', fontSize: '1.125rem', color: 'var(--text-main)' }}>Export as Excel</h3>
                            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Download spreadsheet for analysis</p>
                        </div>
                        <Download style={{ marginLeft: 'auto', color: 'var(--text-secondary)' }} />
                    </div>
                </div>
            </div>

            <div className="card" style={{ marginTop: '1rem' }}>
                <h3 className="card-title" style={{ marginBottom: '1rem' }}>Preview</h3>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                        <thead>
                            <tr style={{ color: 'var(--text-secondary)', borderBottom: '1px solid #e2e8f0' }}>
                                <th style={{ padding: '0.75rem' }}>Date</th>
                                <th style={{ padding: '0.75rem' }}>Name</th>
                                <th style={{ padding: '0.75rem' }}>Batch</th>
                                <th style={{ padding: '0.75rem' }}>Topic</th>
                                <th style={{ padding: '0.75rem' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {myAttendance.slice(-5).reverse().map(r => (
                                <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                    <td style={{ padding: '0.75rem' }}>{new Date(r.clockInTime).toLocaleDateString()}</td>
                                    <td style={{ padding: '0.75rem' }}>{r.name}</td>
                                    <td style={{ padding: '0.75rem' }}>{r.batch}</td>
                                    <td style={{ padding: '0.75rem' }}>{r.topic}</td>
                                    <td style={{ padding: '0.75rem' }}>
                                        <span style={{
                                            padding: '0.25rem 0.5rem',
                                            borderRadius: '4px',
                                            fontSize: '0.75rem',
                                            backgroundColor: r.clockOutTime ? '#f1f5f9' : 'rgba(16, 185, 129, 0.1)',
                                            color: r.clockOutTime ? 'var(--text-secondary)' : 'var(--success)'
                                        }}>
                                            {r.clockOutTime ? 'Completed' : 'Active'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Reports;
