import React, { useState, useEffect, useRef } from "react";
import "./NotificationManagementPage.css";

const NotificationManagementPage = () => {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState("normal");
  const [type, setType] = useState("general");
  const [targetUsers, setTargetUsers] = useState("all");
  const [specificEmails, setSpecificEmails] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");
  const [isSending, setIsSending] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  const listRef = useRef(null);
  const titleInputRef = useRef(null);

  const baseURL = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '';

  // Load notifications from MongoDB
  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseURL}/api/notifications/all`);
      const data = await res.json();
      if (data.success) {
        setNotifications(data.notifications);
      }
    } catch (error) {
      console.error("Error fetching notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch stats
  const fetchStats = async () => {
    try {
      const res = await fetch(`${baseURL}/api/notifications/stats`);
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  useEffect(() => {
    fetchNotifications();
    fetchStats();
  }, []);

  const handleSendNotification = async () => {
    if (!title.trim() || !message.trim()) {
      alert("Please enter both title and message");
      return;
    }

    setIsSending(true);

    try {
      const res = await fetch(`${baseURL}/api/notifications/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          message: message.trim(),
          priority,
          type,
          targetUsers,
          specificEmails: targetUsers === 'specific' 
            ? specificEmails.split(',').map(email => email.trim()) 
            : [],
          createdBy: {
            email: 'admin@trippilot.com',
            role: 'admin'
          }
        })
      });

      const data = await res.json();

      if (data.success) {
        setTitle("");
        setMessage("");
        setPriority("normal");
        setType("general");
        setTargetUsers("all");
        setSpecificEmails("");
        setShowSuccess(true);
        
        // Refresh notifications and stats
        await fetchNotifications();
        await fetchStats();
        
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        alert(data.message || "Failed to send notification");
      }
    } catch (error) {
      console.error("Error sending notification:", error);
      alert("Error sending notification");
    } finally {
      setIsSending(false);
      titleInputRef.current?.focus();
    }
  };

  const handleDeleteNotification = async (id) => {
    if (!window.confirm("Are you sure you want to delete this notification?")) return;

    try {
      const res = await fetch(`${baseURL}/api/notifications/${id}`, {
        method: 'DELETE'
      });

      const data = await res.json();

      if (data.success) {
        setNotifications(prev => prev.filter(n => n._id !== id));
        await fetchStats();
        alert("Notification deleted successfully");
      }
    } catch (error) {
      console.error("Error deleting notification:", error);
      alert("Error deleting notification");
    }
  };

  const handleClearAll = async () => {
    if (notifications.length === 0) return;
    if (!window.confirm("Are you sure you want to delete all notifications?")) return;

    try {
      // Delete one by one (could be optimized with bulk delete API)
      for (const notif of notifications) {
        await fetch(`${baseURL}/api/notifications/${notif._id}`, {
          method: 'DELETE'
        });
      }
      
      setNotifications([]);
      await fetchStats();
      alert("All notifications cleared");
    } catch (error) {
      console.error("Error clearing notifications:", error);
      alert("Error clearing notifications");
    }
  };

  // Filter and sort notifications
  const getFilteredNotifications = () => {
    let filtered = [...notifications];

    if (searchTerm) {
      filtered = filtered.filter(n =>
        n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        n.message.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (filter === 'today') {
      filtered = filtered.filter(n => new Date(n.createdAt) >= today);
    } else if (filter === 'week') {
      const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
      filtered = filtered.filter(n => new Date(n.createdAt) >= weekAgo);
    }

    return filtered;
  };

  const filteredNotifications = getFilteredNotifications();

  return (
    <div className="notification-page">
      <div className="gradient-bg">
        <div className="gradient-orb orb-1"></div>
        <div className="gradient-orb orb-2"></div>
        <div className="gradient-orb orb-3"></div>
      </div>

      <div className="notification-container">
        {/* Header with Stats */}
        <div className="header">
          <div className="header-left">
            <h1 className="title">Notification Center</h1>
            {stats && (
              <div className="stats">
                <div className="stat-item">
                  <span className="stat-value">{stats.total}</span>
                  <span className="stat-label">Total</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">{stats.active}</span>
                  <span className="stat-label">Active</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">{stats.readRate}</span>
                  <span className="stat-label">Read Rate</span>
                </div>
              </div>
            )}
          </div>

          <div className="header-actions">
            <button className="clear-btn" onClick={handleClearAll}>
              <i className="fas fa-trash-alt"></i> Clear All
            </button>
          </div>
        </div>

        {/* Success Animation */}
        {showSuccess && (
          <div className="success-animation">
            <div className="success-checkmark">
              <div className="check-icon">
                <span className="icon-line line-tip"></span>
                <span className="icon-line line-long"></span>
                <div className="icon-circle"></div>
                <div className="icon-fix"></div>
              </div>
            </div>
            <p>Notification Sent!</p>
          </div>
        )}

        {/* Compose Form */}
        <div className="form-card">
          <h2 className="card-title">
            <i className="fas fa-pen-fancy card-icon"></i>
            Compose New Notification
          </h2>

          <div className="input-group">
            <input
              ref={titleInputRef}
              type="text"
              className="input-field"
              placeholder="Notification title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="input-group">
            <textarea
              className="input-field textarea"
              placeholder="Write your notification message here..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows="4"
            />
          </div>

          {/* Advanced Options */}
          <div className="advanced-options">
            <div className="option-row">
              <label>Priority:</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
              <label>Type:</label>
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option value='All'>All Types</option>
                <option value='Info'>Info</option>
                <option value="success">Success</option>
                <option value="alert">Alert</option>
                <option value="promotion">Promotion</option>
              </select>
              <label>Target:</label>
              <select value={targetUsers} onChange={(e) => setTargetUsers(e.target.value)}>
                <option value="all">All Users</option>
                <option value="users">Regular Users</option>
                <option value="specific">Specific Emails</option>
              </select>
            </div>

            {targetUsers === 'specific' && (
              <div className="option-row">
                <label>Emails (comma separated):</label>
                <input
                  type="text"
                  placeholder="user1@example.com, user2@example.com"
                  value={specificEmails}
                  onChange={(e) => setSpecificEmails(e.target.value)}
                />
              </div>
            )}
          </div>

          <button
            className={`send-btn ${isSending ? 'sending' : ''}`}
            onClick={handleSendNotification}
            disabled={isSending}
          >
            {isSending ? (
              <span className="loader"></span>
            ) : (
              <>
                <i className="fas fa-paper-plane btn-icon"></i>
                Send Notification
              </>
            )}
          </button>
        </div>

        {/* Filters */}
        <div className="filters-bar">
          <div className="search-box">
            <i className="fas fa-search search-icon"></i>
            <input
              type="text"
              placeholder="Search notifications..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-group">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
            </select>
          </div>
        </div>

        {/* Notifications List */}
        <div className="notifications-container">
          <h3 className="list-title">
            <i className="fas fa-list-alt list-icon"></i>
            Notification History
          </h3>

          <div className="notifications-list" ref={listRef}>
            {loading ? (
              <div className="loading-state">Loading...</div>
            ) : filteredNotifications.length === 0 ? (
              <div className="empty-state">
                <h4>No notifications yet</h4>
                <p>Create your first notification above to get started</p>
              </div>
            ) : (
              filteredNotifications.map((notification, index) => (
                <div
                  key={notification._id}
                  className={`notification-item ${notification.priority}`}
                  onClick={() => setSelectedNotification(notification)}
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="notification-content">
                    <div className="notification-header">
                      <h4 className="notification-title">
                        {notification.title}
                      </h4>
                      <div className="notification-actions">
                        <span className="notification-priority">
                          {notification.priority === 'urgent' && <i className="fas fa-circle" style={{ color: '#dc2626' }}></i>}
                          {notification.priority === 'high' && <i className="fas fa-circle" style={{ color: '#f97316' }}></i>}
                          {notification.priority === 'normal' && <i className="fas fa-circle" style={{ color: '#3b82f6' }}></i>}
                        </span>
                        <span className="notification-type">
                          {notification.type}
                        </span>
                        <button
                          className="delete-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteNotification(notification._id);
                          }}
                          aria-label="Delete"
                        >
                          ✕
                        </button>
                      </div>
                    </div>

                    <p className="notification-message">{notification.message}</p>

                    <div className="notification-footer">
                      <span className="notification-time">
                        <i className="fas fa-clock"></i> {new Date(notification.createdAt).toLocaleString()}
                      </span>
                      <span className="notification-target">
                        <i className="fas fa-users"></i> {notification.targetUsers}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

 
    </div>
  );
};

export default NotificationManagementPage;