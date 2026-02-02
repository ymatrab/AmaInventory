import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '@/lib/AuthContext';

const AppContext = createContext(null);
const API_BASE_URL = '/api';

export function AppProvider({ children }) {
    const { user: authUser, isAuthenticated, logout: authLogout } = useAuth();
    const [currentRole, setCurrentRole] = useState('ADMIN');
    const [stores, setStores] = useState([]);
    const [skus, setSKUs] = useState([]);
    const [sessions, setSessions] = useState([]);
    const [snapshots, setSnapshots] = useState([]);
    const [counters, setCounters] = useState([]);

    const getHeaders = () => {
        const token = localStorage.getItem('base44_access_token');
        return token ? { Authorization: `Bearer ${token}` } : {};
    };

    const fetchData = async () => {
        try {
            const headers = getHeaders();
            if (!headers.Authorization) {
                // Clear state if no token
                setStores([]);
                setSKUs([]);
                setSessions([]);
                return;
            }

            const [storesRes, skusRes, sessionsRes] = await Promise.all([
                axios.get(`${API_BASE_URL}/stores/`, { headers }),
                axios.get(`${API_BASE_URL}/skus/`, { headers }),
                axios.get(`${API_BASE_URL}/sessions/`, { headers }),
            ]);

            setStores(storesRes.data);
            setSKUs(skusRes.data);
            setSessions(sessionsRes.data);
        } catch (error) {
            console.error('Error fetching data:', error);
            if (error.response?.status === 401) {
                // Token expired or invalid
                authLogout();
            }
        }
    };

    useEffect(() => {
        if (isAuthenticated) {
            fetchData();
        } else {
            setStores([]);
            setSKUs([]);
            setSessions([]);
        }
    }, [isAuthenticated]);

    // Sync role when user changes
    useEffect(() => {
        if (authUser && authUser.role) {
            setCurrentRole(authUser.role);
        }
    }, [authUser]);

    const logout = () => {
        authLogout();
    };

    const addStore = async (store) => {
        try {
            const res = await axios.post(`${API_BASE_URL}/stores/`, store, { headers: getHeaders() });
            setStores(prev => [...prev, res.data]);
        } catch (error) {
            console.error('Error adding store:', error);
        }
    };

    const addSKU = async (sku) => {
        try {
            const res = await axios.post(`${API_BASE_URL}/skus/`, sku, { headers: getHeaders() });
            setSKUs(prev => [...prev, res.data]);
        } catch (error) {
            console.error('Error adding SKU:', error);
        }
    };

    const addSession = async (session) => {
        try {
            const res = await axios.post(`${API_BASE_URL}/sessions/`, session, { headers: getHeaders() });
            setSessions(prev => [res.data, ...prev]);
            return res.data.id;
        } catch (error) {
            console.error('Error adding session:', error);
        }
    };

    const updateSessionStatus = async (sessionId, action, role = null) => {
        try {
            const headers = getHeaders();
            let endpoint = `${API_BASE_URL}/sessions/${sessionId}/${action}/`;
            const payload = role ? { role } : {};

            const res = await axios.post(endpoint, payload, { headers });
            setSessions(prev => prev.map(s => s.id === sessionId ? res.data : s));
        } catch (error) {
            console.error(`Error performing ${action} on session:`, error);
        }
    };

    const updateCounts = async (sessionId, lines) => {
        try {
            await axios.put(`${API_BASE_URL}/lines/bulk/`, {
                session_id: sessionId,
                lines: lines.map(l => ({
                    sku_code: l.sku_code,
                    physical_qty: l.physical_qty,
                    note: l.note || ''
                }))
            }, { headers: getHeaders() });

            // Refresh sessions to get updated data
            fetchData();
        } catch (error) {
            console.error('Error updating counts:', error);
        }
    };

    const signSession = (sessionId, role) => {
        updateSessionStatus(sessionId, 'sign', role);
    };

    return (
        <AppContext.Provider value={{
            isLoggedIn: isAuthenticated,
            currentRole,
            setCurrentRole,
            currentUser: authUser,
            stores,
            skus,
            sessions,
            snapshots,
            counters,
            logout,
            addStore,
            addSKU,
            addSession,
            updateSessionStatus,
            signSession,
            updateCounts,
        }}>
            {children}
        </AppContext.Provider>
    );
}

export const useApp = () => {
    const context = useContext(AppContext);
    if (!context) throw new Error('useApp must be used within AppProvider');
    return context;
};