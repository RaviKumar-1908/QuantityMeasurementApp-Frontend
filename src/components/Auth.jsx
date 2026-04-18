import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';

/**
 * Auth Component
 * Handles user login and registration flows communicating directly with Spring Boot over Axios.
 */
const Auth = () => {
    const [authMode, setAuthMode] = useState('login');
    const [showPassword, setShowPassword] = useState(false); // Toggle explicitly handling visibility mapping
    const navigate = useNavigate();
    const location = useLocation();

    // Catch OAuth2 Redirect tokens mapped intrinsically into URL variables systematically
    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const token = queryParams.get('token');
        if (token) {
            localStorage.setItem('jwt_token', token);
            toast.success('Google OAuth successful natively!');
            navigate('/dashboard');
        }
    }, [location, navigate]);

    // Form states binding strictly to input elements
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        fullName: '',
        mobile: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleGoogleOAuth = () => {
        // Redirect completely natively towards Backend OAuth2 flow implicitly handling configurations
        window.location.href = 'http://localhost:8080/oauth2/authorization/google';
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        try {
            if (authMode === 'signup') {
                await api.post('/auth/register', {
                    username: formData.username,
                    password: formData.password
                });
                toast.success('Account created successfully! Switching to Login.');
                setAuthMode('login'); 
            } else {
                const response = await api.post('/auth/login', {
                    username: formData.username,
                    password: formData.password
                });

                // Fixed exactly targeting correct property mapping cleanly
                const token = response.data.token;

                if (token) {
                    localStorage.setItem('jwt_token', token);
                    toast.success('Logged in successfully!');
                    navigate('/dashboard');
                }
            }
        } catch (error) {
            const errorMsg = error.response?.data?.message || error.response?.data || error.message;
            toast.error(typeof errorMsg === 'string' ? errorMsg : 'Authentication failed internally!');
            console.error(error);
        }
    };

    return (
        <div id="auth-page" className="centreDiv">
            <div className="leftBannerDiv">
                <div className="banner-circle">
                    <img src="/logo.png" alt="Illustration" />
                </div>
                <h1>Quantity Measurement App</h1>
            </div>

            <div className="auth-container">
                <div className="tabs">
                    <div className={`tab ${authMode === 'login' ? 'active' : ''}`} onClick={() => setAuthMode('login')}>
                        LOGIN
                    </div>
                    <div className={`tab ${authMode === 'signup' ? 'active' : ''}`} onClick={() => setAuthMode('signup')}>
                        SIGNUP
                    </div>
                </div>

                <form id="auth-form" onSubmit={handleSubmit}>
                    {authMode === 'signup' && (                 //conditional rendering for full name
                        <div className="input-group" id="name-group">
                            <label>Full Name</label>
                            <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} />
                        </div>
                    )}

                    <div className="input-group">
                        <label>Email Id / Username</label>
                        <input type="text" name="username" value={formData.username} onChange={handleChange} required />
                    </div>

                    <div className="input-group">
                        <label>Password</label>
                        <div className="password-wrapper">
                            <input 
                                type={showPassword ? 'text' : 'password'} 
                                name="password"
                                value={formData.password} 
                                onChange={handleChange} 
                                required 
                            />
                            {/* Functional visibility toggle explicitly implemented natively */}
                            <span className="eye-icon" onClick={() => setShowPassword(!showPassword)} style={{ cursor: 'pointer' }}>
                                {showPassword ? '👁️' : '👁️‍🗨️'}
                            </span>
                        </div>
                    </div>

                    {authMode === 'signup' && (                         //conditional rendering for mobile number
                        <div className="input-group" id="mobile-group">
                            <label>Mobile Number</label>
                            <input type="tel" name="mobile" value={formData.mobile} onChange={handleChange} />
                        </div>
                    )}

                    <button type="submit" className="submit-btn" id="submit-btn">
                        {authMode === 'login' ? 'Login' : 'Signup'}
                    </button>

                    {/* OAuth Button implicitly delegating to backend architectures explicitly */}
                    <div style={{ textAlign: 'center', margin: '20px 0 10px' }}>
                        <span style={{ color: '#888', fontSize: '0.9rem' }}>OR</span>
                    </div>
                    <button type="button" onClick={handleGoogleOAuth} className="submit-btn" style={{ background: '#4285F4', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
                        <img src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg" alt="Google" style={{ width: '20px', height: '20px', background: 'white', borderRadius: '50%', padding: '2px' }} />
                        Continue with Google
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Auth;