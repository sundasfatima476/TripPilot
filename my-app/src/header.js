import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import Logo from './images/logo3.png';
import './App.css';
import { FaBell } from 'react-icons/fa';
import { IoNotificationsOutline } from 'react-icons/io5';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const { currentUser, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const baseURL = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '';

  // Fetch notifications from MongoDB
  useEffect(() => {
    if (!isAuthenticated || !currentUser?.email) return;

    const fetchNotifications = async () => {
      try {
        // New API endpoint that fetches user-specific notifications from MongoDB
        const res = await fetch(`${baseURL}/api/notifications/user/${currentUser.email}?limit=10`);
        const data = await res.json();
        
        if (data.success) {
          setNotifications(data.notifications || []);
          setUnreadCount(data.unreadCount || 0);
          
          // Keep existing localStorage functionality for backward compatibility
          if (data.notifications && data.notifications.length > 0) {
            localStorage.setItem('lastSeenNotif', data.notifications[0]._id);
          }
        }
      } catch (err) { 
        console.error('Error fetching notifications:', err); 
      }
    };

    fetchNotifications();
    
    // Keep existing interval for polling
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [isAuthenticated, currentUser?.email, baseURL]);

  // Mark single notification as read
  const markAsRead = async (notificationId, e) => {
    e.stopPropagation();
    try {
      const res = await fetch(`${baseURL}/api/notifications/mark-read`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          notificationId, 
          userEmail: currentUser.email 
        })
      });

      const data = await res.json();
      
      if (data.success) {
        setNotifications(prev => 
          prev.map(n => 
            n._id === notificationId ? { ...n, isRead: true } : n
          )
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  // Mark all as read
  const markAllAsRead = async (e) => {
    e.stopPropagation();
    try {
      const res = await fetch(`${baseURL}/api/notifications/mark-all-read`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userEmail: currentUser.email })
      });

      const data = await res.json();
      
      if (data.success) {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        setUnreadCount(0);
      }
    } catch (err) {
      console.error('Error marking all as read:', err);
    }
  };

  // Handle notification click
  const handleNotificationClick = (notification, e) => {
    e.stopPropagation();
    
    // Mark as read if unread
    if (!notification.isRead) {
      markAsRead(notification._id, e);
    }
    
    // Navigate based on type (keep existing navigation)
    if (notification.type === 'booking') {
      navigate('/mytrips');
    } else {
      navigate('/usernotification');
    }
    
    setShowDropdown(false);
  };

  // Toggle dropdown
  const toggleDropdown = (e) => {
    e.stopPropagation();
    setShowDropdown(!showDropdown);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.notification-wrapper')) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <header className='App-header'>
      <div className='header-logo'>
        <img src={Logo} alt='Logo' />
        <div className='logo-name'>TripPilot</div>
      </div>

      <div className={`header-nav ${isMenuOpen ? 'active' : ''}`}>
        <ul className='nav-menu'>
          <li><Link to="/" onClick={() => setIsMenuOpen(false)}>Home</Link></li>
          <li><Link to="/recommendation" onClick={() => setIsMenuOpen(false)}>Recommendation</Link></li>
          {isAuthenticated && (
            <li><Link to="/mytrips" onClick={() => setIsMenuOpen(false)}>My Trips</Link></li>
          )}
          <li><Link to="/productdelivery" onClick={() => setIsMenuOpen(false)}>Products</Link></li>
        </ul>
      </div>
      
      {/* Bell Icon with Dropdown - Keeps existing navigation + adds dropdown */}
      {isAuthenticated && (
        <div className="notification-wrapper">
          <div
            className="notif-bell"
            onClick={toggleDropdown}
          >
            <IoNotificationsOutline />
            {unreadCount > 0 && (
              <span className="notif-badge">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </div>

          {/* Notification Dropdown - New feature without removing existing functionality */}
          {showDropdown && (
            <div className="notification-dropdown" onClick={e => e.stopPropagation()}>
              <div className="notification-header">
                <h3>Notifications</h3>
                <div className="header-actions">
                  {unreadCount > 0 && (
                    <button onClick={markAllAsRead} className="mark-all-read">
                      Mark all read
                    </button>
                  )}
                  <button 
                    onClick={() => {
                      navigate('/usernotification');
                      setShowDropdown(false);
                    }} 
                    className="view-all"
                  >
                    View all
                  </button>
                </div>
              </div>
              
              <div className="notification-list">
                {notifications.length === 0 ? (
                  <div className="no-notifications">
                    <p>No notifications</p>
                  </div>
                ) : (
                  notifications.slice(0, 5).map(notification => (
                    <div
                      key={notification._id}
                      className={`notification-item ${!notification.isRead ? 'unread' : ''} ${notification.priority || 'normal'}`}
                      onClick={(e) => handleNotificationClick(notification, e)}
                    >
                      <div className="notification-content">
                        <h4>{notification.title}</h4>
                        <p>{notification.message}</p>
                        <span className="notification-time">
                          {new Date(notification.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      {!notification.isRead && <span className="unread-dot"></span>}
                    </div>
                  ))
                )}
              </div>
              
              {notifications.length > 5 && (
                <div className="notification-footer">
                  <button onClick={() => {
                    navigate('/usernotification');
                    setShowDropdown(false);
                  }}>
                    See all {notifications.length} notifications
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div className='header-login'>
        <Link to="/booking" className="link">Book Now</Link>

        {!isAuthenticated && (
          <Link className='link' to='/login'>Login</Link>
        )}
      </div>

      <div className={`nav-toggle ${isMenuOpen ? 'active' : ''}`} onClick={() => setIsMenuOpen(!isMenuOpen)}>
        <span className="bar"></span>
        <span className="bar"></span>
        <span className="bar"></span>
      </div>
    </header>
  );
};

export default Header;