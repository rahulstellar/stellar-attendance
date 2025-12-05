import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { attendanceAPI, requestAPI, noticeAPI } from '../services/api';

const DataContext = createContext();

export const useData = () => useContext(DataContext);

export const DataProvider = ({ children }) => {
    const { user } = useAuth();
    const [attendance, setAttendance] = useState([]);
    const [requests, setRequests] = useState([]);
    const [notices, setNotices] = useState([]);
    const [batches, setBatches] = useState(['Batch A', 'Batch B', 'Batch C']);
    const [loading, setLoading] = useState(false);

    // Fetch data when user logs in
    useEffect(() => {
        if (user) {
            fetchAllData();
        } else {
            // Clear data on logout
            setAttendance([]);
            setRequests([]);
            setNotices([]);
        }
    }, [user]);

    const fetchAllData = async () => {
        setLoading(true);
        try {
            await Promise.all([
                fetchAttendance(),
                fetchRequests(),
                fetchNotices()
            ]);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchAttendance = async () => {
        try {
            const { data } = await attendanceAPI.getAll();
            setAttendance(data);
        } catch (error) {
            console.error('Error fetching attendance:', error);
        }
    };

    const fetchRequests = async () => {
        try {
            const { data } = await requestAPI.getAll();
            setRequests(data);
        } catch (error) {
            console.error('Error fetching requests:', error);
        }
    };

    const fetchNotices = async () => {
        try {
            const { data } = await noticeAPI.getAll();
            setNotices(data);
        } catch (error) {
            console.error('Error fetching notices:', error);
        }
    };

    const addAttendance = async (record) => {
        try {
            // Create FormData for file upload
            const formData = new FormData();

            // Convert base64 photo to blob if exists
            if (record.clockInPhoto) {
                const blob = await fetch(record.clockInPhoto).then(r => r.blob());
                formData.append('photo', blob, 'clockin.jpg');
            }

            formData.append('batch', record.batch);
            formData.append('topic', record.topic);
            formData.append('location', JSON.stringify(record.clockInLocation));

            const { data } = await attendanceAPI.clockIn(formData);
            setAttendance(prev => [data, ...prev]);
            return data;
        } catch (error) {
            console.error('Error adding attendance:', error);
            throw error;
        }
    };

    const updateAttendance = async (id, updates) => {
        try {
            // Create FormData for clock out
            const formData = new FormData();

            if (updates.clockOutPhoto) {
                const blob = await fetch(updates.clockOutPhoto).then(r => r.blob());
                formData.append('photo', blob, 'clockout.jpg');
            }

            formData.append('location', JSON.stringify(updates.clockOutLocation));

            const { data } = await attendanceAPI.clockOut(id, formData);
            setAttendance(prev => prev.map(item => item._id === id ? data : item));
            return data;
        } catch (error) {
            console.error('Error updating attendance:', error);
            throw error;
        }
    };

    const addRequest = async (request) => {
        try {
            const { data } = await requestAPI.create(request);
            setRequests(prev => [data, ...prev]);
            return data;
        } catch (error) {
            console.error('Error adding request:', error);
            throw error;
        }
    };

    const updateRequestStatus = async (id, status) => {
        try {
            const { data } = await requestAPI.update(id, status);
            setRequests(prev => prev.map(item => item._id === id ? data : item));
            return data;
        } catch (error) {
            console.error('Error updating request:', error);
            throw error;
        }
    };

    const addNotice = async (content) => {
        try {
            const { data } = await noticeAPI.create(content);
            setNotices(prev => [data, ...prev]);
            return data;
        } catch (error) {
            console.error('Error adding notice:', error);
            throw error;
        }
    };

    const deleteNotice = async (id) => {
        try {
            await noticeAPI.delete(id);
            setNotices(prev => prev.filter(item => item._id !== id));
        } catch (error) {
            console.error('Error deleting notice:', error);
            throw error;
        }
    };

    const addBatch = (batchName) => {
        if (!batches.includes(batchName)) setBatches(prev => [...prev, batchName]);
    };

    const removeBatch = (batchName) => {
        setBatches(prev => prev.filter(b => b !== batchName));
    };

    return (
        <DataContext.Provider value={{
            attendance, addAttendance, updateAttendance, refreshAttendance: fetchAttendance,
            requests, addRequest, updateRequestStatus, refreshRequests: fetchRequests,
            notices, addNotice, deleteNotice, refreshNotices: fetchNotices,
            batches, addBatch, removeBatch,
            loading, refreshAll: fetchAllData
        }}>
            {children}
        </DataContext.Provider>
    );
};
