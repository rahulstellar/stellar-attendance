import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI, userAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check for stored token and validate
        const token = localStorage.getItem('stellar_token');
        const storedUser = localStorage.getItem('stellar_user');

        if (token && storedUser) {
            setUser(JSON.parse(storedUser));
            // Optionally verify token with backend
            authAPI.getMe()
                .then(({ data }) => {
                    setUser(data);
                    localStorage.setItem('stellar_user', JSON.stringify(data));
                })
                .catch(() => {
                    // Token invalid, clear storage
                    localStorage.removeItem('stellar_token');
                    localStorage.removeItem('stellar_user');
                    setUser(null);
                })
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        // Fetch employees if user is admin
        if (user && user.role === 'admin') {
            fetchEmployees();
        }
    }, [user]);

    const fetchEmployees = async () => {
        try {
            const { data } = await userAPI.getAll();
            setEmployees(data);
        } catch (error) {
            console.error('Error fetching employees:', error);
        }
    };

    const login = async (username, password, role) => {
        try {
            const { data } = await authAPI.login(username, password, role);

            // Store token and user data
            localStorage.setItem('stellar_token', data.token);
            localStorage.setItem('stellar_user', JSON.stringify(data));

            setUser(data);
            return true;
        } catch (error) {
            console.error('Login error:', error);
            const message = error.response?.data?.message || error.message || 'Login failed';
            throw new Error(message);
        }
    };

    const logout = () => {
        setUser(null);
        setEmployees([]);
        localStorage.removeItem('stellar_token');
        localStorage.removeItem('stellar_user');
    };

    const addEmployee = async (employeeData) => {
        try {
            const { data } = await userAPI.create(employeeData);
            setEmployees([...employees, data]);
            return data;
        } catch (error) {
            console.error('Error adding employee:', error);
            throw error;
        }
    };

    const updateEmployee = async (id, updates) => {
        try {
            const { data } = await userAPI.update(id, updates);
            setEmployees(employees.map(emp => emp._id === id ? data : emp));
            return data;
        } catch (error) {
            console.error('Error updating employee:', error);
            throw error;
        }
    };

    const deleteEmployee = async (id) => {
        try {
            await userAPI.delete(id);
            setEmployees(employees.filter(emp => emp._id !== id));
        } catch (error) {
            console.error('Error deleting employee:', error);
            throw error;
        }
    };

    if (loading) {
        return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
            <p>Loading...</p>
        </div>;
    }

    return (
        <AuthContext.Provider value={{
            user,
            login,
            logout,
            employees,
            addEmployee,
            updateEmployee,
            deleteEmployee,
            refreshEmployees: fetchEmployees
        }}>
            {children}
        </AuthContext.Provider>
    );
};
