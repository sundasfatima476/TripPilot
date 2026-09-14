import React, { useState } from 'react';
import { useAuth } from './AuthContext';
import './forgotpass.css';

const ForgotPassword = () => {
  const { 
    sendOTP, 
    verifyOTP, 
    resetPassword, 
    resendOTP,
    checkUserExists 
  } = useAuth();

  // State management
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password

  // Step 1: Send OTP to email
  const handleSendOTP = async (e) => {
    e.preventDefault();
    
    if (!email) {
      setMessage('Please enter your email address');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      setMessage('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      // First check if user exists
      const userCheck = await checkUserExists(email);
      if (!userCheck.exists) {
        setMessage('No account found with this email address');
        setIsLoading(false);
        return;
      }

      // Send OTP
      const result = await sendOTP(email);
      
      if (result.success) {
        setMessage('OTP has been sent to your email!');
        setStep(2); // Move to OTP verification step
      } else {
        setMessage(result.message || 'Error sending OTP');
      }
    } catch (error) {
      setMessage('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    
    if (!otp) {
      setMessage('Please enter the OTP');
      return;
    }

    if (otp.length !== 6) {
      setMessage('OTP must be 6 digits');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      const result = await verifyOTP(email, otp);
      
      if (result.success) {
        setMessage('OTP verified successfully!');
        setStep(3); // Move to password reset step
      } else {
        setMessage(result.message || 'Invalid OTP');
      }
    } catch (error) {
      setMessage('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 3: Reset Password
  const handleResetPassword = async (e) => {
  e.preventDefault();
  
  if (!newPassword || !confirmPassword) {
    setMessage('Please fill in all fields');
    return;
  }

  if (newPassword !== confirmPassword) {
    setMessage('Passwords do not match');
    return;
  }

  if (newPassword.length < 6) {
    setMessage('Password must be at least 6 characters long');
    return;
  }

  setIsLoading(true);
  setMessage('');

  try {
    // IMPORTANT: Pass OTP as third parameter
    const result = await resetPassword(email, newPassword, otp);
    
    if (result.success) {
      setMessage('Password reset successfully! You can now login with your new password.');
      setEmail('');
      setOtp('');
      setNewPassword('');
      setConfirmPassword('');
      
      setTimeout(() => {
        window.location.href = '/login';
      }, 3000);
    } else {
      setMessage(result.message || 'Error resetting password');
    }
  } catch (error) {
    setMessage('An error occurred. Please try again.');
  } finally {
    setIsLoading(false);
  }
};

  // Resend OTP
  const handleResendOTP = async () => {
    setIsLoading(true);
    setMessage('');

    try {
      const result = await resendOTP(email);
      
      if (result.success) {
        setMessage('New OTP sent to your email!');
      } else {
        setMessage(result.message || 'Error resending OTP');
      }
    } catch (error) {
      setMessage('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Render step indicator
  const renderStepIndicator = () => (
    <div className="step-indicator">
      <div className={`step ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}>1</div>
      <div className={`step ${step >= 2 ? 'active' : ''} ${step > 2 ? 'completed' : ''}`}>2</div>
      <div className={`step ${step >= 3 ? 'active' : ''}`}>3</div>
    </div>
  );

  // Render different forms based on current step
  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <form onSubmit={handleSendOTP} className="forgot-password-form">
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email"
                required
              />
            </div>
            
            <button 
              type="submit" 
              className="submit-btn" 
              disabled={isLoading}
            >
              {isLoading ? 'Sending...' : 'Send OTP'}
            </button>
          </form>
        );

      case 2:
        return (
          <form onSubmit={handleVerifyOTP} className="forgot-password-form">
            <div className="form-group">
              <label htmlFor="otp">Enter OTP</label>
              <input
                type="text"
                id="otp"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="Enter 6-digit OTP"
                maxLength="6"
                className="otp-input"
                required
              />
              <small>Check your email for the OTP code</small>
            </div>
            
            <button 
              type="submit" 
              className="submit-btn" 
              disabled={isLoading}
            >
              {isLoading ? 'Verifying...' : 'Verify OTP'}
            </button>
            
            <div className="resend-otp">
              <p>Didn't receive OTP? 
                <button type="button" onClick={handleResendOTP} disabled={isLoading}>
                  {isLoading ? 'Resending...' : 'Resend OTP'}
                </button>
              </p>
            </div>
          </form>
        );

      case 3:
        return (
          <form onSubmit={handleResetPassword} className="forgot-password-form">
            <div className="form-group">
              <label htmlFor="newPassword">New Password</label>
              <input
                type="password"
                id="newPassword"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password (min. 6 characters)"
                minLength="6"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                minLength="6"
                required
              />
            </div>
            
            <button 
              type="submit" 
              className="submit-btn" 
              disabled={isLoading}
            >
              {isLoading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        );

      default:
        return null;
    }
  };

  return (
    <div className="forgot-password-container">
      <div className="logo"></div>
      <div className="left-image"></div>
      
      <div className="forgot-password-card">
        <div className="forgot-password-header">
          <h2>
            {step === 1 && 'Reset Your Password'}
            {step === 2 && 'Verify OTP'}
            {step === 3 && 'Create New Password'}
          </h2>
          <p>
            {step === 1 && 'Enter your email address and we\'ll send you OTP Code.'}
            {step === 2 && 'Enter the 6-digit OTP sent to your email.'}
            {step === 3 && 'Create a new password for your account.'}
          </p>
        </div>
        
        {renderStepIndicator()}
        {renderStep()}
        
        {message && (
          <div className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>
            {message}
          </div>
        )}
        
        <div className="back-to-login">
          <a href="/login">← Back to Login</a>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;