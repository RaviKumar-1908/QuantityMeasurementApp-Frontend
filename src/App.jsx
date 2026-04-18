import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import History from './components/History';

import './App.css'; // Optional extra styling, mostly index.css drives UI

/**
 * Route protection mapping natively inspecting localized JWT caching mechanisms structurally.
 */
const PrivateRoute = ({ children }) => {
    const token = localStorage.getItem('jwt_token');
    // Forces explicit redirection cleanly rejecting unauthenticated visitors logically.
    return token ? children : <Navigate to="/login" replace />;
};

function App() {
    return (
        <Router>          {/* {alias,, it is bascially BrowserRouter} */}
            <div className="app-container">
                {/* Global toast notification system naturally overriding standard alert functionality natively */}
                <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
                
                <Routes>
                    {/* Default path inherently explicitly forces explicit redirection directly mapping login configurations */}
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />
                    
                    <Route path="/login" element={<Auth />} />
                    
                    {/* Public dashboard endpoints natively bridging explicitly verified architectural flows internally */}
                    <Route 
                        path="/dashboard" 
                        element={<Dashboard />} 
                    />

                    {/* Protected history endpoint strictly for authenticated users */}
                    <Route 
                        path="/history" 
                        element={ 
                            <PrivateRoute>
                                <History />
                            </PrivateRoute>
                        } 
                    />
                </Routes>
            </div>
        </Router>
    );
}

export default App;