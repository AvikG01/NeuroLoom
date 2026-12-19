// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import MainPage from './components/MainPage';
import AuthForm from './components/AuthForm';
import Test from './components/test';
import Profile from './components/profile';
import Treatment from './components/Treatment.jsx';

function App() {
    return (
        <AuthProvider>
            <Router>
                <Routes>
                    {/* Publicly Accessible Views */}
                    <Route path="/" element={<MainPage />} />
                    <Route path="/signin" element={<AuthForm />} />
                    <Route path="/signup" element={<AuthForm />} />

                    {/* Secure Protected Routes Guarded by ProtectedRoute */}
                    <Route
                        path="/test"
                        element={
                            <ProtectedRoute>
                                <Test />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/profile"
                        element={
                            <ProtectedRoute>
                                <Profile />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/treatment"
                        element={
                            <ProtectedRoute>
                                <Treatment />
                            </ProtectedRoute>
                        }
                    />

                    {/* Catch-all route to prevent unhandled routing state */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </Router>
        </AuthProvider>
    );
}

export default App;
