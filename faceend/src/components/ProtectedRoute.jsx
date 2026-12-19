import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

/**
 * Route protection guard for authenticated pages (/profile, /test, /treatment).
 * If unauthenticated, securely redirects to /signin with destination state preserved.
 */
export const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="auth-verification-fallback" style={{
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-display)',
                gap: '1rem'
            }}>
                <div style={{ fontSize: '2.5rem', color: 'var(--azure-500)' }}>✦</div>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
                    Verifying Sovereign Credentials...
                </p>
            </div>
        );
    }

    if (!isAuthenticated) {
        // Redirect to /signin, carrying attempted URL in state for post-login redirection
        return <Navigate to="/signin" state={{ from: location }} replace />;
    }

    return children;
};

export default ProtectedRoute;
