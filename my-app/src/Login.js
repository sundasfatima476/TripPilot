import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser, signupUser } from './api';
import './Login.css';

function LoginSignup() {
    
const [showPassword, setShowPassword] = useState(false);
const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        otp: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [emailError, setEmailError] = useState('');

    
    
    // States for OTP verification
    const [otpSent, setOtpSent] = useState(false);
    const [otpVerified, setOtpVerified] = useState(false);
    const [otpLoading, setOtpLoading] = useState(false);
    const [otpError, setOtpError] = useState('');
    const [otpSuccess, setOtpSuccess] = useState('');
    const [resendCooldown, setResendCooldown] = useState(0);
    const [showPasswordFields, setShowPasswordFields] = useState(false);
    
    const { login } = useAuth();
    const navigate = useNavigate();

    const toggleForm = () => {
        setIsLogin(!isLogin);
        setError('');
        setEmailError('');
        setOtpError('');
        setOtpSuccess('');
        setOtpSent(false);
        setOtpVerified(false);
        setShowPasswordFields(false);
        setFormData({ email: '', password: '', confirmPassword: '', otp: '' });
    };

    // Toggle password visibility
const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
};

// Toggle confirm password visibility
const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
};

    // Email validation function
    const isValidEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    // Password validation function
    const isValidPassword = (password) => {
        const passwordRegex = /^(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        return passwordRegex.test(password);
    };

    // Form input handle
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        if (name === 'email') {
            if (value === '') {
                setEmailError('');
            } else if (!isValidEmail(value)) {
                setEmailError('Please enter a valid email address');
            } else {
                setEmailError('');
            }
            setOtpSent(false);
            setOtpVerified(false);
            setShowPasswordFields(false);
            setOtpError('');
            setOtpSuccess('');
        }
        
        if (error) setError('');
    };

    // Send OTP for signup
    const handleSendOTP = async () => {
        if (!formData.email) {
            setOtpError('Please enter your email address');
            return;
        }

        if (!isValidEmail(formData.email)) {
            setOtpError('Please enter a valid email address');
            return;
        }

        setOtpLoading(true);
        setOtpError('');
        setOtpSuccess('');

        try {
            const response = await fetch('http://localhost:5000/api/auth/send-signup-otp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email: formData.email })
            });

            const data = await response.json();

            if (data.success) {
                setOtpSent(true);
                setOtpSuccess('OTP sent to your email! Please check your inbox.');
                setOtpError('');
                
                setResendCooldown(60);
                const interval = setInterval(() => {
                    setResendCooldown(prev => {
                        if (prev <= 1) {
                            clearInterval(interval);
                            return 0;
                        }
                        return prev - 1;
                    });
                }, 1000);
            } else {
                setOtpError(data.message || 'Failed to send OTP');
            }
        } catch (error) {
            console.error('Send OTP error:', error);
            setOtpError('Network error. Please try again.');
        } finally {
            setOtpLoading(false);
        }
    };

    // Verify OTP
    const handleVerifyOTP = async () => {
        if (!formData.otp) {
            setOtpError('Please enter the OTP');
            return;
        }

        setOtpLoading(true);
        setOtpError('');
        setOtpSuccess('');

        try {
            const response = await fetch('http://localhost:5000/api/auth/verify-signup-otp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    email: formData.email,
                    otp: formData.otp 
                })
            });

            const data = await response.json();

            if (data.success) {
                setOtpVerified(true);
                setShowPasswordFields(true);
                setOtpSuccess('Email verified successfully! Now set your password.');
                setOtpError('');
            } else {
                setOtpError(data.message || 'Invalid OTP');
            }
        } catch (error) {
            console.error('Verify OTP error:', error);
            setOtpError('Network error. Please try again.');
        } finally {
            setOtpLoading(false);
        }
    };

    // LOGIN FUNCTION
    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        if (!formData.email || !formData.password) {
            setError('Please fill all fields');
            setLoading(false);
            return;
        }

        if (!isValidEmail(formData.email)) {
            setError('Please enter a valid email address');
            setLoading(false);
            return;
        }

        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters');
            setLoading(false);
            return;
        }

        try {
            console.log('  Attempting login...');
            
            const response = await loginUser(formData.email, formData.password);
            
            console.log('  Login API Response:', response);
            
            setError('');
            setEmailError('');
            
            login(response.user);
            
            await new Promise(resolve => setTimeout(resolve, 100));
            
            const savedUser = localStorage.getItem('currentUser');
            
            if (savedUser) {
                const parsedUser = JSON.parse(savedUser);
                const redirectPath = parsedUser.role === 'admin' ? '/admindashboard' : '/';
                navigate(redirectPath, { replace: true });
            } else {
                setError('Login succeeded but session not created. Please try again.');
            }
            
        } catch (error) {
            console.error('  Login error:', error);
            setError(error.error || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    // SIGNUP FUNCTION
    const handleSignup = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        if (!otpVerified) {
            setError('Please verify your email with OTP first');
            setLoading(false);
            return;
        }
        
        if (!formData.email || !formData.password || !formData.confirmPassword) {
            setError('Please fill all fields');
            setLoading(false);
            return;
        }

        if (!isValidEmail(formData.email)) {
            setError('Please enter a valid email address');
            setLoading(false);
            return;
        }

        if (!isValidPassword(formData.password)) {
            setError('Password must be at least 8 characters with one special character');
            setLoading(false);
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            setLoading(false);
            return;
        }

        try {
            const response = await fetch('http://localhost:5000/signup', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password
                })
            });

            const data = await response.json();

            if (!data.success) {
                throw new Error(data.error || 'Signup failed');
            }
            
            setError('');
            setEmailError('');
            
            const loginResponse = await loginUser(formData.email, formData.password);
            login(loginResponse.user);
            
            const redirectPath = loginResponse.user.role === 'admin' ? '/admindashboard' : '/';
            navigate(redirectPath);
            
        } catch (error) {
            setError(error.message || 'Signup failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsLogin(true);
        }, 200);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="login-body">
            <div className={`container ${isLogin ? 'log-in' : 'sign-up'}`}>
                <div className="row">

                    {/* Sign Up Form */}
                    <div className="col sign-up">
                        <div className="form-wrapper">
                            <form className="form sign-up" onSubmit={handleSignup}>
                                <div className="signup">
                                    <h2>Signup</h2>
                                </div>

                                {/* Email Field */}
                                <div className="input-group">
                                    <i className='bx bx-mail-send'></i>
                                    <input 
                                        type="email" 
                                        name="email"
                                        placeholder="Email" 
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        required
                                        className={emailError ? 'input-error' : ''}
                                        disabled={otpVerified}
                                    />
                                </div>
                                {emailError && <div className="email-error-message">{emailError}</div>}
                                
                                {/* OTP Section - Only show if email is valid and not verified */}
                                {!otpVerified && isValidEmail(formData.email) && (
                                    <div className="Otp-Section">
                                        {!otpSent ? (
                                            <button 
                                                type="button"
                                                onClick={handleSendOTP}
                                                disabled={otpLoading || !isValidEmail(formData.email)}
                                                className="send-otp-btn"
                                            >
                                                {otpLoading ? 'Sending...' : 'Send OTP'}
                                            </button>
                                        ) : (
                                            <>
                                                <div className="input-group">
                                                    <i className='bx bx-key'></i>
                                                    <input 
                                                        type="text" 
                                                        name="otp"
                                                        placeholder="Enter OTP" 
                                                        value={formData.otp}
                                                        onChange={handleInputChange}
                                                        maxLength="6"
                                                    />
                                                </div>
                                                <div className="otp-actions">
                                                    <button 
                                                        type="button"
                                                        onClick={handleVerifyOTP}
                                                        disabled={otpLoading || !formData.otp}
                                                        className="verify-otp-btn"
                                                    >
                                                        {otpLoading ? 'Verifying...' : 'Verify OTP'}
                                                    </button>
                                                    <button 
                                                        type="button"
                                                        onClick={handleSendOTP}
                                                        disabled={resendCooldown > 0 || otpLoading}
                                                        className="resend-otp-btn"
                                                    >
                                                        {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend OTP'}
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                        
                                        {otpError && <div className="otp-error-message">{otpError}</div>}
                                        {otpSuccess && <div className="otp-success-message">{otpSuccess}</div>}
                                    </div>
                                )}

                                {/* Password Fields - Only show after OTP verification */}
                                {showPasswordFields && (
                                    <>
                            
                                    {/* Signup Password Field with Font Awesome Eye Icon */}
<div className="input-group">
  
    <input 
        type={showPassword ? "text" : "password"} 
        name="password"
        placeholder="Password (min 8 chars with special char)" 
        value={formData.password}
        onChange={handleInputChange}
        required
    />
    <i 
        className={showPassword ? "fas fa-eye-slash" : "fas fa-eye"}
        onClick={togglePasswordVisibility}
    ></i>
</div>
                                
                                    {/* Confirm Password Field with Font Awesome Eye Icon */}
<div className="input-group">
  
    <input 
        type={showConfirmPassword ? "text" : "password"} 
        name="confirmPassword"
        placeholder="Confirm password" 
        value={formData.confirmPassword}
        onChange={handleInputChange}
        required
    />
    <i 
        className={showConfirmPassword ? "fas fa-eye-slash" : "fas fa-eye"}
        onClick={toggleConfirmPasswordVisibility}
    ></i>
</div>
                                    </>
                                )}
                               
                                {error && <div className="error-message">{error}</div>}
                               
                                {/*   Signup Button - ONLY show when password fields are visible */}
                                {showPasswordFields && (
                                    <button type="submit" disabled={loading || emailError || !otpVerified}>
                                        {loading ? 'Creating Account...' : 'Sign up'}
                                    </button>
                                )}
                                
                                <div className="login-signup">
                                    <span>If you have an account? </span>
                                    <b onClick={toggleForm} className="pointer">Log in here</b>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* Log In Form */}
                    <div className="col log-in">
                        <div className="form-wrapper">
                            <form className="form log-in" onSubmit={handleLogin}>
                                <div className="login">
                                    <h2>Login</h2>
                                </div>
                                <div className="input-group">
                                    <i className='bx bx-mail-send'></i>
                                    <input 
                                        type="email" 
                                        name="email"
                                        placeholder="Email" 
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        required
                                        className={emailError ? 'input-error' : ''}
                                    />
                                </div>
                                {emailError && <div className="email-error-message">{emailError}</div>}
                                
                           
                              {/* Login Password Field  */}
<div className="input-group">

    <input 
        type={showPassword ? "text" : "password"} 
        name="password"
        placeholder="Password" 
        value={formData.password}
        onChange={handleInputChange}
        required
    />
    <i 
        className={showPassword ? "bi bi-eye-slash" : "bi bi-eye"}
        onClick={togglePasswordVisibility}
    ></i>
</div>
                                
                                <div className="forgot-password">
                                    <Link to="/forgotpass">Forgot password?</Link>
                                </div>
                                
                                {error && <div className="error-message">{error}</div>}
                                
                                <button type="submit" disabled={loading || emailError}>
                                    {loading ? 'Logging in...' : 'Log in'}
                                </button>
                                <div className="login-signup">
                                    <span>If you don't have an account? </span>
                                    <b onClick={toggleForm} className="pointer">Sign up here</b>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Content Section */}
                <div className="row content-row">
                    <div className="col">
                        <div className="text log-in">
                            <h2>Welcome to TripPilot</h2>
                            <p>Your journey begins here. Login to continue your adventure.</p>
                        </div>
                    </div>
                    <div className="col">
                        <div className="text sign-up">
                            <h2>Join with us</h2>
                            <p>Create an account and start planning your next trip with TripPilot.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default LoginSignup;