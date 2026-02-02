import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

const API_BASE_URL = '/api';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoadingAuth, setIsLoadingAuth] = useState(true);
    const [authError, setAuthError] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem('base44_access_token');
        if (token) {
            checkUserAuth(token);
        } else {
            setIsLoadingAuth(false);
        }
    }, []);

    const checkUserAuth = async (token) => {
        try {
            setIsLoadingAuth(true);
            const response = await axios.get(`${API_BASE_URL}/auth/me/`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUser(response.data);
            setIsAuthenticated(true);
        } catch (error) {
            console.error('User auth check failed:', error);
            localStorage.removeItem('base44_access_token');
            setIsAuthenticated(false);
            setUser(null);
        } finally {
            setIsLoadingAuth(false);
        }
    };

    const login = async (username, password) => {
        try {
            setAuthError(null);
            const response = await axios.post(`${API_BASE_URL}/auth/login/`, { username, password });
            const { accessToken, user: userData } = response.data;

            localStorage.setItem('base44_access_token', accessToken);
            setUser(userData);
            setIsAuthenticated(true);
            return true;
        } catch (error) {
            console.error('Login failed:', error);
            setAuthError({
                type: 'invalid_credentials',
                message: 'Invalid username or password'
            });
            return false;
        }
    };

    const logout = () => {
        localStorage.removeItem('base44_access_token');
        setUser(null);
        setIsAuthenticated(false);
    };

    const navigateToLogin = () => {
        // In this MVP, we might just show the role selection or a login modal
        // For now, we'll just sign out
        logout();
    };

    return (
        <AuthContext.Provider value={{
            user,
            isAuthenticated,
            isLoadingAuth,
            authError,
            login,
            logout,
            navigateToLogin,
            checkUserAuth
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
