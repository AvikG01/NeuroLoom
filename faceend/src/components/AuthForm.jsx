import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import apiClient from "../services/apiClient";
import "./AuthForm.css";

const AuthForm = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { login, user, logout, theme, toggleTheme, isAuthenticated } = useAuth();

    // Default mode based on route: /signup vs /signin
    const [isSignUp, setIsSignUp] = useState(() => location.pathname === "/signup");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [statusMessage, setStatusMessage] = useState({ text: "", type: "" });
    const [loading, setLoading] = useState(false);

    const fromDestination = location.state?.from?.pathname || "/profile";

    const handleSubmit = async (e) => {
        e.preventDefault();
        const trimmedUser = username.trim();
        const trimmedPass = password.trim();

        // Client-side defensive input validation
        if (!trimmedUser || trimmedUser.length < 3) {
            setStatusMessage({ text: "Citizen Identifier must be at least 3 characters.", type: "error" });
            return;
        }
        if (!trimmedPass || trimmedPass.length < 6) {
            setStatusMessage({ text: "Security Credential must be at least 6 characters.", type: "error" });
            return;
        }

        setLoading(true);
        setStatusMessage({ text: "", type: "" });

        try {
            let data;
            if (isSignUp) {
                data = await apiClient.signup(trimmedUser, trimmedPass);
                setStatusMessage({ text: "Citizen ID registered successfully. Initializing session...", type: "success" });
            } else {
                data = await apiClient.login(trimmedUser, trimmedPass);
                setStatusMessage({ text: "Identity verified. Initializing secure session...", type: "success" });
            }

            if (data?.user) {
                const ok = login(data.user);
                if (ok) {
                    setTimeout(() => {
                        navigate(fromDestination, { replace: true });
                    }, 350);
                }
            }
        } catch (err) {
            setStatusMessage({
                text: err.message || "Authentication rejected by Node 5555. Please check credentials.",
                type: "error"
            });
        } finally {
            setLoading(false);
        }
    };

    const handleDemoFill = () => {
        setUsername("demo_user");
        setPassword("password123");
        setIsSignUp(false);
        setStatusMessage({ text: "Populated with validated demo credentials (demo_user).", type: "info" });
    };

    const handleSecureSignOut = () => {
        logout(() => navigate("/signin"));
        setStatusMessage({ text: "Session flushed. You have been securely logged out.", type: "info" });
    };

    return (
        <div className={`auth-page ${theme}`}>
            {/* UNESCO Telemetry Header */}
            <header className="grid-header">
                <div className="header-brand" onClick={() => navigate("/")}>
                    <div className="brand-emblem">
                        <span className="emblem-glyph">✦</span>
                    </div>
                    <div className="brand-text">
                        <span className="brand-title">NeuroLoom</span>
                        <span className="brand-sub">UNESCO Mental Health Grid</span>
                    </div>
                </div>

                <nav className="header-nav">
                    <button className="nav-link" onClick={() => navigate("/")}>Overview</button>
                    {isAuthenticated ? (
                        <>
                            <button className="nav-btn-secondary" onClick={() => navigate('/profile')}>
                                <span>Patient Dossier</span>
                            </button>
                            <button className="nav-btn-secondary" onClick={handleSecureSignOut}>
                                <span>Secure Logout</span>
                            </button>
                        </>
                    ) : (
                        <button className="nav-btn-secondary active" onClick={() => navigate('/signin')}>
                            <span>Node Access</span>
                        </button>
                    )}
                    <button 
                        className="theme-switch" 
                        onClick={toggleTheme} 
                        aria-label="Toggle Circadian Mode"
                        title={theme === "light" ? "Switch to Dark Telemetry" : "Switch to Clinical Light"}
                    >
                        {theme === 'light' ? '☀' : '☾'}
                    </button>
                </nav>
            </header>

            {/* Main Auth Container */}
            <main className="auth-stage">
                <div className="auth-card-wrapper">
                    {/* Telemetry Status Bar */}
                    <div className="node-status-bar">
                        <span className="status-indicator"></span>
                        <span className="node-id">NODE 5555 • SECURE GATEWAY</span>
                        <span className="security-badge">TLS 1.3 ENCRYPTION</span>
                    </div>

                    <div className="auth-card-glass">
                        {isAuthenticated ? (
                            /* Already Authenticated Active Session View */
                            <div className="auth-card-body active-session-view">
                                <div className="active-user-glyph">✓</div>
                                <h2>Active Session Authenticated</h2>
                                <p className="auth-card-desc">
                                    You are currently authenticated as <strong>{user?.username}</strong>. 
                                    Your patient dossier is synchronized with Node 5555.
                                </p>
                                <div className="active-session-actions" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', width: '100%' }}>
                                    <button className="btn-primary" onClick={() => navigate('/profile')}>
                                        Proceed to Patient Dossier →
                                    </button>
                                    <button className="btn-secondary" onClick={handleSecureSignOut}>
                                        Sign Out from this Node
                                    </button>
                                </div>
                            </div>
                        ) : (
                            /* Unauthenticated Gateway View */
                            <>
                                <div className="auth-tab-group">
                                    <button
                                        type="button"
                                        className={`auth-tab ${!isSignUp ? "active" : ""}`}
                                        onClick={() => { setIsSignUp(false); setStatusMessage({ text: "", type: "" }); }}
                                    >
                                        Access Node (Sign In)
                                    </button>
                                    <button
                                        type="button"
                                        className={`auth-tab ${isSignUp ? "active" : ""}`}
                                        onClick={() => { setIsSignUp(true); setStatusMessage({ text: "", type: "" }); }}
                                    >
                                        Register Citizen ID
                                    </button>
                                </div>

                                <div className="auth-card-body">
                                    <h2>{isSignUp ? "Create UNESCO Citizen ID" : "Biometric Gateway Access"}</h2>
                                    <p className="auth-card-desc">
                                        {isSignUp
                                            ? "Register on the sovereign mental health grid to initialize your clinical dossier."
                                            : location.state?.from ? (
                                                <span style={{ color: 'var(--terracotta-600)', fontWeight: 600 }}>
                                                    Protected Area: Please authenticate to access {location.state.from.pathname}.
                                                </span>
                                            ) : (
                                                "Enter your registered credentials to access clinical assessments and cognitive recovery dossiers."
                                            )}
                                    </p>

                                    <form onSubmit={handleSubmit} className="auth-form-fields">
                                        <div className="input-group">
                                            <label htmlFor="username">Citizen Identifier (Min 3 chars)</label>
                                            <div className="input-field-wrap">
                                                <span className="input-icon">👤</span>
                                                <input
                                                    id="username"
                                                    type="text"
                                                    placeholder="e.g. demo_user"
                                                    value={username}
                                                    onChange={(e) => setUsername(e.target.value)}
                                                    required
                                                    autoComplete="username"
                                                    disabled={loading}
                                                />
                                            </div>
                                        </div>

                                        <div className="input-group">
                                            <label htmlFor="password">Security Credential (Min 6 chars)</label>
                                            <div className="input-field-wrap">
                                                <span className="input-icon">🔒</span>
                                                <input
                                                    id="password"
                                                    type="password"
                                                    placeholder="Enter security key"
                                                    value={password}
                                                    onChange={(e) => setPassword(e.target.value)}
                                                    required
                                                    autoComplete={isSignUp ? "new-password" : "current-password"}
                                                    disabled={loading}
                                                />
                                            </div>
                                        </div>

                                        {statusMessage.text && (
                                            <div className={`status-banner ${statusMessage.type}`}>
                                                <span className="banner-icon">
                                                    {statusMessage.type === "success" ? "✓" : statusMessage.type === "info" ? "ℹ" : "⚠"}
                                                </span>
                                                <span>{statusMessage.text}</span>
                                            </div>
                                        )}

                                        <button type="submit" className="btn-primary auth-submit-btn" disabled={loading}>
                                            {loading ? (
                                                <span>Verifying Credentials...</span>
                                            ) : (
                                                <span>{isSignUp ? "Authorize & Register ID" : "Authenticate to Grid"}</span>
                                            )}
                                        </button>
                                    </form>

                                    {/* Demo Quick Fill Helper */}
                                    <div className="demo-helper-box">
                                        <span className="helper-label">Pre-seeded Evaluator:</span>
                                        <button type="button" className="demo-fill-btn" onClick={handleDemoFill}>
                                            Load Demo Account (demo_user)
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}

                        <div className="auth-card-footer">
                            <span className="footer-note">
                                NeuroLoom adheres to UNESCO Ethical AI & Cognitive Equity Frameworks.
                            </span>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default AuthForm;
