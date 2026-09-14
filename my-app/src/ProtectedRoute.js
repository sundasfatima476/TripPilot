import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, requireAdmin = false }) => {
  console.log('  ========== PROTECTED ROUTE CHECK ==========');
  console.log('  Current Path:', window.location.pathname);
  console.log('🔧 requireAdmin:', requireAdmin);
  
  //   Get user from localStorage
  const userString = localStorage.getItem('currentUser');
  
  console.log(' Raw localStorage data:', userString);
  
  //   No user found
  if (!userString) {
    console.log('  No user in localStorage - Redirecting to /login');
    return <Navigate to="/login" replace />;
  }

  try {
    //   Parse user data
    const user = JSON.parse(userString);
    console.log('  User parsed successfully:', user);
    console.log('👤 User email:', user.email);
    console.log('  User role:', user.role);
    console.log('  Role type:', typeof user.role);
    
    //   Check if admin route
    if (requireAdmin) {
      console.log('  ADMIN CHECK REQUIRED');
      console.log('Is admin?', user.role === 'admin');
      
      if (user.role !== 'admin') {
        console.log('  ACCESS DENIED - User role:', user.role);
        console.log('Redirecting to home page');
        return <Navigate to="/" replace />;
      }
      
      console.log('  ADMIN ACCESS GRANTED!');
    } else {
      console.log('  Regular user access granted');
    }
    
    console.log('  Rendering protected content...');
    return children;
    
  } catch (error) {
    console.error('  Error parsing user:', error);
    console.error('Invalid data in localStorage:', userString);
    
    // Clear corrupted data
    localStorage.removeItem('currentUser');
    return <Navigate to="/login" replace />;
  }
};

export default ProtectedRoute;