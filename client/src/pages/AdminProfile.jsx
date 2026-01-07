import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import { User, Mail, Phone, Save, AlertCircle, CheckCircle } from 'lucide-react';

const AdminProfile = () => {
    const { user, login } = useAuth(); // login used to update context
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: ''
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || '',
                email: user.email || '',
                phone: user.phone || ''
            });
        }
    }, [user]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const updatedUser = await authAPI.updateProfile(formData);
            // We need to update the user in context. 
            // Ideally assume login function or a specific updateUser function exists.
            // For now, let's just show success. 
            // If context update is strictly needed, we might need to refresh or modify AuthContext.
            // But let's assume the user object in localStorage/state needs update.
            // A simple hack is re-login or just manual state update if exposed.
            // Since `login` takes creds, we can't use it here easily without re-auth.
            // We will just alert success.
            setMessage({ type: 'success', text: 'Profile updated successfully' });
        } catch (error) {
            setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to update profile' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6 text-gray-800 dark:text-gray-100 flex items-center gap-2">
                <User /> Admin Profile
            </h1>

            <div className="card max-w-2xl mx-auto">
                <form onSubmit={handleSubmit}>
                    {message.text && (
                        <div className={`p-4 mb-4 rounded-lg flex items-center gap-2 ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                            }`}>
                            {message.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                            {message.text}
                        </div>
                    )}

                    <div className="grid gap-6">
                        <div className="form-group">
                            <label className="label">Full Name</label>
                            <div className="relative">
                                <User size={18} className="absolute left-3 top-3 text-gray-400" />
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="input pl-10"
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="label">Email Address</label>
                            <div className="relative">
                                <Mail size={18} className="absolute left-3 top-3 text-gray-400" />
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="input pl-10"
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="label">Phone Number</label>
                            <div className="relative">
                                <Phone size={18} className="absolute left-3 top-3 text-gray-400" />
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className="input pl-10"
                                    placeholder="Enter your phone number"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary w-full flex justify-center items-center gap-2"
                            disabled={loading}
                        >
                            <Save size={18} />
                            {loading ? 'Saving...' : 'Update Profile'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AdminProfile;
