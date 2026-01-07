import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Users, Plus, Edit2, Trash2, Mail, User, Lock, X, Check } from 'lucide-react';

const Employees = () => {
    const { employees, addEmployee, updateEmployee, deleteEmployee } = useAuth();
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        username: '',
        password: '',
        email: ''
    });
    const [error, setError] = useState('');

    const resetForm = () => {
        setFormData({ name: '', username: '', password: '', email: '' });
        setEditingId(null);
        setShowForm(false);
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            if (editingId) {
                // Update existing employee
                await updateEmployee(editingId, formData);
            } else {
                // Add new employee
                await addEmployee(formData);
            }

            resetForm();
        } catch (err) {
            console.error('Failed to save employee:', err);
            setError(err.response?.data?.message || 'Failed to save employee');
        }
    };

    const handleEdit = (employee) => {
        setFormData({
            name: employee.name,
            username: employee.username,
            password: employee.password,
            email: employee.email,
            batch: employee.batch || 'Batch A' // Default if missing
        });
        setEditingId(employee._id);
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this employee?')) {
            try {
                await deleteEmployee(id);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to delete employee');
            }
        }
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>Employee Management</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Create and manage employee accounts</p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="btn btn-primary"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                    {showForm ? <X size={18} /> : <Plus size={18} />}
                    {showForm ? 'Cancel' : 'Add Employee'}
                </button>
            </header>

            {/* Add/Edit Form */}
            {showForm && (
                <div className="card">
                    <h3 className="card-title" style={{ marginBottom: '1.5rem' }}>
                        {editingId ? 'Edit Employee' : 'Add New Employee'}
                    </h3>

                    {error && (
                        <div style={{
                            background: 'rgba(239, 68, 68, 0.1)',
                            border: '1px solid rgba(239, 68, 68, 0.2)',
                            color: 'var(--danger)',
                            padding: '0.75rem',
                            borderRadius: 'var(--radius-md)',
                            marginBottom: '1rem',
                            fontSize: '0.875rem'
                        }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                        <div className="form-group">
                            <label className="label">
                                <User size={16} style={{ marginRight: '0.25rem' }} />
                                Full Name
                            </label>
                            <input
                                type="text"
                                className="input"
                                placeholder="John Doe"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="label">
                                <User size={16} style={{ marginRight: '0.25rem' }} />
                                Username
                            </label>
                            <input
                                type="text"
                                className="input"
                                placeholder="johndoe"
                                value={formData.username}
                                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="label">
                                <Users size={16} style={{ marginRight: '0.25rem' }} />
                                Batch
                            </label>
                            <select
                                className="input"
                                value={formData.batch || 'Batch A'}
                                onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
                            >
                                <option value="Batch A">Batch A</option>
                                <option value="Batch B">Batch B</option>
                                <option value="Batch C">Batch C</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="label">
                                <Lock size={16} style={{ marginRight: '0.25rem' }} />
                                Password
                            </label>
                            <input
                                type="text"
                                className="input"
                                placeholder="password123"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="label">
                                <Mail size={16} style={{ marginRight: '0.25rem' }} />
                                Email
                            </label>
                            <input
                                type="email"
                                className="input"
                                placeholder="john@example.com"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                required
                            />
                        </div>

                        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                            <button
                                type="button"
                                onClick={resetForm}
                                className="btn"
                                style={{ background: 'var(--neutral-200)', color: 'var(--text-main)' }}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="btn btn-primary"
                                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                            >
                                <Check size={18} />
                                {editingId ? 'Update Employee' : 'Create Employee'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Employees List */}
            <div className="card">
                <h3 className="card-title" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Users style={{ color: 'var(--primary)' }} size={20} />
                    All Employees ({employees.length})
                </h3>

                {employees.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                        <Users size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
                        <p>No employees yet. Click "Add Employee" to create one.</p>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid #e2e8f0', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>ID</th>
                                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Name</th>
                                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Username</th>
                                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Email</th>
                                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Password</th>
                                    <th style={{ padding: '1rem', textAlign: 'right', fontWeight: 600 }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {employees.map((employee) => (
                                    <tr key={employee._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                        <td style={{ padding: '1rem' }}>
                                            <span style={{
                                                background: 'rgba(79, 70, 229, 0.1)',
                                                color: 'var(--primary)',
                                                padding: '0.25rem 0.5rem',
                                                borderRadius: '4px',
                                                fontSize: '0.75rem',
                                                fontWeight: 600
                                            }}>
                                                {employee.employeeId}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <div style={{
                                                    width: '32px',
                                                    height: '32px',
                                                    borderRadius: '50%',
                                                    background: '#e2e8f0',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontWeight: 'bold',
                                                    color: 'var(--text-secondary)'
                                                }}>
                                                    {employee.name[0]}
                                                </div>
                                                <span style={{ fontWeight: 500, color: 'var(--text-main)' }}>{employee.name}</span>
                                            </div>
                                        </td>
                                        <td style={{ padding: '1rem', color: 'var(--text-main)' }}>{employee.username}</td>
                                        <td style={{ padding: '1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{employee.email}</td>
                                        <td style={{ padding: '1rem', fontFamily: 'monospace', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                            {employee.password}
                                        </td>
                                        <td style={{ padding: '1rem', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                                <button
                                                    onClick={() => handleEdit(employee)}
                                                    style={{
                                                        padding: '0.5rem',
                                                        borderRadius: 'var(--radius-md)',
                                                        background: 'rgba(14, 165, 233, 0.1)',
                                                        color: 'var(--secondary)',
                                                        border: 'none',
                                                        cursor: 'pointer'
                                                    }}
                                                    title="Edit"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(employee._id)}
                                                    style={{
                                                        padding: '0.5rem',
                                                        borderRadius: 'var(--radius-md)',
                                                        background: 'rgba(239, 68, 68, 0.1)',
                                                        color: 'var(--danger)',
                                                        border: 'none',
                                                        cursor: 'pointer'
                                                    }}
                                                    title="Delete"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Employees;
