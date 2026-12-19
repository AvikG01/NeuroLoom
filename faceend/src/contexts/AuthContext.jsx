// src/contexts/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext();

// Security Helper: Validate and sanitize stored user data
const validateStoredUser = (rawData) => {
    if (!rawData) return null;
    try {
        const parsed = JSON.parse(rawData);
        if (
            parsed &&
            typeof parsed === 'object' &&
            typeof parsed.id === 'string' &&
            parsed.id.trim().length > 0 &&
            typeof parsed.username === 'string' &&
            parsed.username.trim().length > 0
        ) {
            // Return only sanitized expected properties to avoid prototype pollution
            return {
                id: parsed.id.trim(),
                username: parsed.username.trim(),
            };
        }
        // Corrupted schema detected; purge invalid key
        localStorage.removeItem('user');
        return null;
    } catch {
        localStorage.removeItem('user');
        return null;
    }
};

// Security Helper: Validate theme tokens
const validateTheme = (rawTheme) => {
    return rawTheme === 'dark' ? 'dark' : 'light';
};

export function AuthProvider({ children }) {
    // Session State
    const [user, setUser] = useState(() => {
        try {
            return validateStoredUser(localStorage.getItem('user'));
        } catch {
            return null;
        }
    });

    // Loading State for initial hydration
    const [loading, setLoading] = useState(false);

    // Circadian Theme State: "light" or "dark"
    const [theme, setTheme] = useState(() => {
        try {
            return validateTheme(localStorage.getItem('theme'));
        } catch {
            return 'light';
        }
    });

    // Theme synchronization with DOM attributes
    useEffect(() => {
        try {
            localStorage.setItem('theme', theme);
            document.documentElement.setAttribute('data-theme', theme);
            if (theme === 'dark') {
                document.documentElement.classList.add('dark');
                document.body.classList.add('dark');
            } else {
                document.documentElement.classList.remove('dark');
                document.body.classList.remove('dark');
            }
        } catch (err) {
            console.warn('Failed to synchronize theme to storage:', err);
        }
    }, [theme]);

    const toggleTheme = useCallback(() => {
        setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
    }, []);

    // Secure Login Handler
    const login = useCallback((userData) => {
        if (!userData || !userData.id || !userData.username) {
            console.error('Invalid user credentials provided to login handler.');
            return false;
        }

        const sanitizedUser = {
            id: String(userData.id).trim(),
            username: String(userData.username).trim(),
        };

        setUser(sanitizedUser);
        try {
            localStorage.setItem('user', JSON.stringify(sanitizedUser));
        } catch (err) {
            console.error('LocalStorage write failed:', err);
        }
        return true;
    }, []);

    // Unified Secure Logout Handler
    const logout = useCallback((redirectFn) => {
        setUser(null);
        try {
            localStorage.removeItem('user');
        } catch (err) {
            console.error('Failed to flush user from localStorage:', err);
        }

        if (typeof redirectFn === 'function') {
            redirectFn('/signin');
        }
    }, []);

    const isAuthenticated = !!(user && user.id);

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                isAuthenticated,
                login,
                logout,
                theme,
                toggleTheme,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be invoked within an AuthProvider subtree.');
    }
    return context;
};

export default AuthContext;
