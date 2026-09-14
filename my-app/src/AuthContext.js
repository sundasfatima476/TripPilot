import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tempUser, setTempUser] = useState(null); // For OTP verification process

  //   Check for existing user session
//   Update the initial useEffect (line 15-26):
useEffect(() => {
  const userData = localStorage.getItem('currentUser');
  if (userData) {
    try {
      const parsedData = JSON.parse(userData);
      // Ensure backward compatibility with role
      const userWithRole = {
        ...parsedData,
        role: parsedData.role || 'user'
      };
      setCurrentUser(userWithRole);
    } catch (error) {
      console.error('Error parsing user data:', error);
      localStorage.removeItem('currentUser');
    }
  }
  setLoading(false);
}, []);

  // Login function
  const login = (userData) => {

      console.log('======== AUTH CONTEXT LOGIN ========');
  console.log('  Received userData:', userData);
  console.log('  Role in userData:', userData?.role);
  console.log('  Email:', userData?.email);

 ;
    const userWithRole = {
      ...userData,
      role :userData.role || 'user'
    
  };


  console.log('Storing user with role:', userWithRole.role);
  console.log(' Complete user object:', userWithRole);
  setCurrentUser(userWithRole);
  localStorage.setItem('currentUser',JSON.stringify(userWithRole));


  console.log('  Data saved to localStorage');
  console.log('  Verify localStorage:', localStorage.getItem('currentUser'));
};

// Combined function - verify OTP and reset password in one call
const verifyAndResetPassword = async (email, otp, newPassword) => {
  try {
    const response = await fetch('http://localhost:5000/api/auth/verify-reset-otp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, otp, newPassword }),
    });

    const data = await response.json();
    console.log('Verify and reset response:', data);
    
    if (data.success) {
      clearTempData();
      return { success: true, message: 'Password reset successfully!' };
    }
    return { success: false, message: data.message || 'Error' };
  } catch (error) {
    console.error('Error:', error);
    return { success: false, message: 'Network error' };
  }
};



  // Logout function
  const logout = () => {
    setCurrentUser(null);
    setTempUser(null);
    localStorage.removeItem('currentUser');
    localStorage.removeItem('tempUser');
    localStorage.removeItem('passwordResetToken');
    window.location.href='/';
    return true;
  };

  // Forgot Password - Store temp user data during OTP process
  const initiatePasswordReset = (userData) => {
    setTempUser(userData);
    localStorage.setItem('tempUser', JSON.stringify(userData));
  };

  // Store OTP verification token
  const setPasswordResetToken = (token) => {
    localStorage.setItem('passwordResetToken', token);
  };

  // Get OTP verification token
  const getPasswordResetToken = () => {
    return localStorage.getItem('passwordResetToken');
  };

  // Clear temp data after password reset
  const clearTempData = () => {
    setTempUser(null);
    localStorage.removeItem('tempUser');
    localStorage.removeItem('passwordResetToken');
  };

  // Update user password (for after successful reset)
  const updateUserPassword = (newUserData) => {
    if (currentUser) {
      const updatedUser = { ...currentUser, ...newUserData };
      setCurrentUser(updatedUser);
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    }
  };

  // Check if user exists (for forgot password)
  const checkUserExists = async (email) => {
    try {
     
      const response = await fetch('http://localhost:5000/api/auth/check-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        const data = await response.json();
        return { exists: data.exists, user: data.user };
      }
      return { exists: false, user: null };
    } catch (error) {
      console.error('Error checking user:', error);
      return { exists: false, user: null };
    }
  };

  // Send OTP for password reset
  const sendOTP = async (email) => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();
      return { success: response.ok, message: data.message };
    } catch (error) {
      console.error('Error sending OTP:', error);
      return { success: false, message: 'Network error' };
    }
  };

  // Verify OTP
  const verifyOTP = async (email, otp) => {
  try {
    const response = await fetch('http://localhost:5000/api/auth/verify-payment-otp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, otp }),
    });

    const data = await response.json();
    
    if (data.success) {
      sessionStorage.setItem('otpVerified', 'true');
      sessionStorage.setItem('resetEmail', email);
      return { success: true, message: 'OTP verified successfully!' };
    }
    return { success: false, message: data.message || 'Invalid OTP' };
  } catch (error) {
    console.error('Error verifying OTP:', error);
    return { success: false, message: 'Network error' };
  }
};
  // Reset password
  const resetPassword = async (email, newPassword, otp) => {
  try {
    const response = await fetch('http://localhost:5000/api/auth/verify-reset-otp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, otp, newPassword }),
    });

    const data = await response.json();

    if (data.success) {
      sessionStorage.removeItem('otpVerified');
      sessionStorage.removeItem('resetEmail');
      clearTempData();
      return { success: true, message: 'Password reset successfully!' };
    }
    return { success: false, message: data.message || 'Error resetting password' };
  } catch (error) {
    console.error('Error resetting password:', error);
    return { success: false, message: 'Network error' };
  }
};

  // Resend OTP
  const resendOTP = async (email) => {
  try {
    const response = await fetch('http://localhost:5000/api/auth/forgot-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();
    return { success: data.success, message: data.message || 'OTP resent successfully!' };
  } catch (error) {
    console.error('Error resending OTP:', error);
    return { success: false, message: 'Network error' };
  }
};

  const value = {
    // User state
    currentUser,
    tempUser,
    loading,
    
    // Authentication status
    isAuthenticated: !!currentUser,
    
    // Core auth functions
    login,
    logout,
    
    // Password reset functions
     verifyAndResetPassword,
    initiatePasswordReset,
    setPasswordResetToken,
    getPasswordResetToken,
    clearTempData,
    updateUserPassword,
    
    // API functions
    checkUserExists,
    sendOTP,
    verifyOTP,
    resetPassword,
    resendOTP,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};