import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { 
  FaBell, FaInfoCircle, FaExclamationTriangle, 
  FaCheckCircle, FaGift, FaArrowLeft, FaInbox
} from 'react-icons/fa';
import './UserNotificationPage.css';

const UserNotifications = () => {
  const baseURL = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '';
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [markingAll, setMarkingAll] = useState(false);
  const { currentUser, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const typeConfig = {
    info:    { icon: <FaInfoCircle />,            label: 'Info',    color: '#3498db', bg: '#eaf4fd' },
    warning: { icon: <FaExclamationTriangle />,   label: 'Alert',   color: '#f39c12', bg: '#fef9ec' },
    success: { icon: <FaCheckCircle />,           label: 'Success', color: '#056458', bg: '#e8f5f3' },
    promo:   { icon: <FaGift />,                  label: 'Promo',   color: '#9b59b6', bg: '#f5eefb' },
    general: { icon: <FaBell />,                   label: 'General', color: '#7f8c8d', bg: '#f0f0f0' },
  };

  // Default config for any unknown type
  const defaultConfig = {
    icon: <FaBell />,
    label: 'Notification',
    color: '#7f8c8d',
    bg: '#f0f0f0'
  };

  // Fetch notifications from MongoDB
  useEffect(() => {
    const fetchNotifications = async () => {
      if (!isAuthenticated || !currentUser?.email) {
        setLoading(false);
        return;
      }
      
      try {
        const res = await axios.get(`${baseURL}/api/notifications/user/${currentUser.email}?limit=50`);
        if (res.data.success) {
          setNotifications(res.data.notifications);
          // Update last seen in localStorage for backward compatibility
          if (res.data.notifications.length > 0) {
            localStorage.setItem('lastSeenNotif', res.data.notifications[0]._id);
          }
        }
      } catch (err) { 
        console.error('Error fetching notifications:', err); 
      } finally { 
        setLoading(false); 
      }
    };
    
    fetchNotifications();
    
    // Refresh every 30 seconds (matches header interval)
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [baseURL, isAuthenticated, currentUser?.email]);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Mark single notification as read
  const markAsRead = async (notificationId) => {
    if (!currentUser?.email) return;
    
    try {
      await axios.post(`${baseURL}/api/notifications/mark-read`, {
        notificationId,
        userEmail: currentUser.email
      });
      
      // Update local state
      setNotifications(prev => 
        prev.map(n => 
          n._id === notificationId ? { ...n, isRead: true } : n
        )
      );
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  // Mark all as read
  const markAllAsRead = async () => {
    if (!currentUser?.email || markingAll) return;
    
    setMarkingAll(true);
    try {
      await axios.post(`${baseURL}/api/notifications/mark-all-read`, {
        userEmail: currentUser.email
      });
      
      // Update local state
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error('Error marking all as read:', err);
    } finally {
      setMarkingAll(false);
    }
  };

  const filtered = filter === 'all' 
    ? notifications 
    : notifications.filter(n => n.type === filter);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const formatTime = (date) => {
    const d = new Date(date);
    const now = new Date();
    const diff = Math.floor((now - d) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="unp-page">
      {/* Header with Mark All Read button */}
      <div className="unp-header">
        <button className="unp-back" onClick={() => navigate('/mytrips')}>
          <FaArrowLeft /> Back
        </button>
        <div className="unp-title">
          <div className="unp-bell-wrap">
            <FaBell />
            {unreadCount > 0 && (
              <span className="unp-count">{unreadCount}</span>
            )}
          </div>
          <div>
            <h1>Notifications</h1>
          </div>
        </div>
        {unreadCount > 0 && (
          <button 
            className="unp-mark-all"
            onClick={markAllAsRead}
            disabled={markingAll}
          >
            {markingAll ? 'Marking...' : 'Mark all as read'}
          </button>
        )}
      </div>

      {/* Filter Tabs - Only showing all, info, success, warning, promo */}
      <div className="unp-filters">
        {['all', 'info', 'success', 'warning', 'promo'].map(f => (
          <button
            key={f}
            className={`unp-filter-btn ${filter === f ? 'active' : ''}`}
            onClick={() => setFilter(f)}
            style={filter === f && f !== 'all' ? {
              background: typeConfig[f]?.bg || defaultConfig.bg,
              color: typeConfig[f]?.color || defaultConfig.color,
              borderColor: typeConfig[f]?.color || defaultConfig.color
            } : {}}
          >
            {f === 'all' ? 'All' : (
              <>
                <span style={{ color: typeConfig[f]?.color || defaultConfig.color }}>
                  {typeConfig[f]?.icon || defaultConfig.icon}
                </span>
                {typeConfig[f]?.label || f}
              </>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <div className="unp-loading">
          <div className="unp-spinner"></div>
          <p>Loading notifications...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="unp-empty">
          <div className="unp-empty-icon"><FaInbox /></div>
          <h3>No notifications here</h3>
          <p>Check back later for updates and offers!</p>
          {filter !== 'all' && (
            <button className="unp-clear-filter" onClick={() => setFilter('all')}>
              View all notifications
            </button>
          )}
        </div>
      ) : (
        <div className="unp-list">
          {filtered.map((n, i) => {
            // Safely get config with fallback to default
            const cfg = (n.type && typeConfig[n.type]) ? typeConfig[n.type] : defaultConfig;
            
            return (
              <div 
                className={`unp-card ${!n.isRead ? 'unread' : ''}`}
                key={n._id}
                onClick={() => !n.isRead && markAsRead(n._id)}
                style={{ 
                  animationDelay: `${i * 0.06}s`,
                  cursor: !n.isRead ? 'pointer' : 'default'
                }}
              >
                <div className="unp-card-icon" style={{ background: cfg.bg, color: cfg.color }}>
                  {cfg.icon}
                </div>
                <div className="unp-card-body">
                  <div className="unp-card-top">
                    <h3>
                      {n.title}
                      {!n.isRead && <span className="unread-badge">New</span>}
                    </h3>
                    <span className="unp-type-badge" style={{ background: cfg.bg, color: cfg.color }}>
                      {cfg.label}
                    </span>
                  </div>
                  <p>{n.message}</p>
                  <div className="unp-meta">
                    <small><FaBell style={{ marginRight: 4, opacity: 0.5 }} />{formatTime(n.createdAt)}</small>
                    {n.priority === 'urgent' && (
                      <span className="priority-urgent">Urgent</span>
                    )}
                    {n.priority === 'high' && (
                      <span className="priority-high">High Priority</span>
                    )}
                  </div>
                </div>
                <div className="unp-card-bar" style={{ background: cfg.color }}></div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default UserNotifications;