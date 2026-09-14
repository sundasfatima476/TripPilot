import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './wallet.css';

const Wallet = () => {
  // API configuration
  const baseURL = window.location.hostname === 'localhost' 
    ? 'http://localhost:5000' 
    : '';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // State for wallet data
  const [walletData, setWalletData] = useState({
    easyPaisaPayments: [],
    jazzCashPayments: [],
    stripePayments: [],
    allPayments: []
  });
  
  // Summary statistics
  const [summary, setSummary] = useState({
    easyPaisaTotal: 0,
    jazzCashTotal: 0,
    stripeTotal: 0,
    overallTotal: 0,
    easyPaisaCount: 0,
    jazzCashCount: 0,
    stripeCount: 0,
    totalTransactions: 0
  });
  
  // Loading and error states
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all'); // 'all', 'easypaisa', 'jazzcash', 'stripe'
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: ''
  });

  // Fetch wallet data on component mount
  useEffect(() => {
    fetchWalletData();
    
    // Scroll to top
    window.scrollTo(0, 0);
  }, []);

  // Fetch all wallet data
  const fetchWalletData = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Try to fetch from API first
      const response = await axios.get(`${baseURL}/api/payments/all`).catch(() => null);
      
      if (response && response.data && response.data.success) {
        const payments = response.data.payments || [];
        
        // Separate payments by method
        const easyPaisaPayments = payments.filter(p => p.paymentMethod === 'easypaisa');
        const jazzCashPayments = payments.filter(p => p.paymentMethod === 'jazzcash');
        const stripePayments = payments.filter(p => p.paymentMethod === 'stripe');
        
        // Calculate totals
        const easyPaisaTotal = easyPaisaPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
        const jazzCashTotal = jazzCashPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
        const stripeTotal = stripePayments.reduce((sum, p) => sum + (p.amount || 0), 0);
        
        setWalletData({
          easyPaisaPayments,
          jazzCashPayments,
          stripePayments,
          allPayments: payments
        });
        
        setSummary({
          easyPaisaTotal,
          jazzCashTotal,
          stripeTotal,
          overallTotal: easyPaisaTotal + jazzCashTotal + stripeTotal,
          easyPaisaCount: easyPaisaPayments.length,
          jazzCashCount: jazzCashPayments.length,
          stripeCount: stripePayments.length,
          totalTransactions: payments.length
        });
      } else {
        // If API fails, load from localStorage
        loadFromLocalStorage();
      }
    } catch (err) {
      console.error('Error fetching wallet data:', err);
      
      // Fallback to localStorage
      loadFromLocalStorage();
    } finally {
      setIsLoading(false);
    }
  };

  // Load payment data from localStorage (fallback)
  const loadFromLocalStorage = () => {
    try {
      // Get all bookings from localStorage
      const allKeys = Object.keys(localStorage);
      const paymentKeys = allKeys.filter(key => 
        key.includes('payment') || 
        key.includes('booking') || 
        key.includes('transaction') ||
        key.includes('stripe')
      );
      
      const payments = [];
      
      paymentKeys.forEach(key => {
        try {
          const data = JSON.parse(localStorage.getItem(key));
          if (data && (data.paymentMethod || data.transactionId)) {
            payments.push({
              ...data,
              id: data.transactionId || `TXN-${Date.now()}`,
              date: data.date || new Date().toISOString()
            });
          }
        } catch (e) {
          // Ignore parsing errors
        }
      });
      
      // Also check for current user's bookings
      const currentUser = JSON.parse(localStorage.getItem('currentUser'));
      if (currentUser && currentUser.email) {
        const userBookings = JSON.parse(localStorage.getItem(`userBookings_${currentUser.email}`)) || [];
        userBookings.forEach(booking => {
          if (booking.paymentMethod) {
            payments.push({
              ...booking,
              id: booking.transactionId || `BOOK-${Date.now()}`,
              date: booking.bookingDate || new Date().toISOString()
            });
          }
        });
      }
      
      // Also check payment.js formData and recent transactions
      const recentPayments = JSON.parse(localStorage.getItem('recentPayments')) || [];
      recentPayments.forEach(payment => {
        payments.push(payment);
      });
      
      // Check for Stripe payments specifically
      const stripePaymentsData = JSON.parse(localStorage.getItem('stripePayments')) || [];
      stripePaymentsData.forEach(payment => {
        payments.push(payment);
      });
      
      // Separate by method
      const easyPaisaPayments = payments.filter(p => p.paymentMethod === 'easypaisa');
      const jazzCashPayments = payments.filter(p => p.paymentMethod === 'jazzcash');
      const stripePayments = payments.filter(p => p.paymentMethod === 'stripe');
      
      // Calculate totals
      const easyPaisaTotal = easyPaisaPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
      const jazzCashTotal = jazzCashPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
      const stripeTotal = stripePayments.reduce((sum, p) => sum + (p.amount || 0), 0);
      
      setWalletData({
        easyPaisaPayments,
        jazzCashPayments,
        stripePayments,
        allPayments: payments
      });
      
      setSummary({
        easyPaisaTotal,
        jazzCashTotal,
        stripeTotal,
        overallTotal: easyPaisaTotal + jazzCashTotal + stripeTotal,
        easyPaisaCount: easyPaisaPayments.length,
        jazzCashCount: jazzCashPayments.length,
        stripeCount: stripePayments.length,
        totalTransactions: payments.length
      });
    } catch (error) {
      console.error('Error loading from localStorage:', error);
      setError('Failed to load wallet data');
    }
  };

  // Filter payments based on selected filter
  const getFilteredPayments = () => {
    let payments = [];
    
    switch(filter) {
      case 'easypaisa':
        payments = walletData.easyPaisaPayments;
        break;
      case 'jazzcash':
        payments = walletData.jazzCashPayments;
        break;
      case 'stripe':
        payments = walletData.stripePayments;
        break;
      default:
        payments = walletData.allPayments;
    }
    
    // Apply date filter if dates are selected
    if (dateRange.startDate && dateRange.endDate) {
      const start = new Date(dateRange.startDate).setHours(0, 0, 0, 0);
      const end = new Date(dateRange.endDate).setHours(23, 59, 59, 999);
      
      payments = payments.filter(p => {
        const paymentDate = new Date(p.date || p.bookingDate || p.createdAt || 0).getTime();
        return paymentDate >= start && paymentDate <= end;
      });
    }
    
    // Sort by date (newest first)
    return payments.sort((a, b) => {
      const dateA = new Date(a.date || a.bookingDate || a.createdAt || 0);
      const dateB = new Date(b.date || b.bookingDate || b.createdAt || 0);
      return dateB - dateA;
    });
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-PK', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get payment icon
  const getPaymentIcon = (method) => {
    if (method === 'easypaisa') return 'fas fa-mobile-alt';
    if (method === 'jazzcash') return 'fas fa-wallet';
    if (method === 'stripe') return 'fab fa-stripe';
    return 'fas fa-credit-card';
  };

  // Handle refresh
  const handleRefresh = () => {
    fetchWalletData();
  };

  // Handle print
  const handlePrint = () => {
    window.print();
  };

  // Handle export
  const handleExport = () => {
    const payments = getFilteredPayments();
    const dataStr = JSON.stringify(payments, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `wallet_export_${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  // Handle go back without useNavigate
  const handleGoBack = () => {
    window.history.back();
  };

  // Handle browse trips without useNavigate
  const handleBrowseTrips = () => {
    window.location.href = '/';
  };

  // Get filtered payments
  const filteredPayments = getFilteredPayments();

  return (
    <div className="wallet-body">
      <div className="wallet-container">
        {/* Header with gradient background */}
        <div className="wallet-header">
          <div className="wallet-header-content">
            <h1>
              <i className="fas fa-wallet"></i> 
              My Wallet
            </h1>
            <p>Track all your payments in one place</p>
          </div>
          
          <div className="wallet-actions">
            <button className="wallet-action-btn" onClick={handleRefresh} title="Refresh">
              <i className="fas fa-sync-alt"></i>
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="summary-cards">
          {/* EasyPaisa Card */}
          <div className="summary-card easyPaisa-card">
            <div className="Card-Icon">
              <i className="fas fa-mobile-alt"></i>
            </div>
            <div className="card-details">
              <h3>EasyPaisa</h3>
              <div className="card-amount">{formatCurrency(summary.easyPaisaTotal)}</div>
              <div className="card-footer">
                <span className="transaction-count">
                  <i className="fas fa-exchange-alt"></i> {summary.easyPaisaCount} Transactions
                </span>
              </div>
            </div>
          </div>

          {/* JazzCash Card */}
          <div className="summary-card jazzCash-card">
            <div className="Card-Icon">
              <i className="fas fa-wallet"></i>
            </div>
            <div className="card-details">
              <h3>JazzCash</h3>
              <div className="card-amount">{formatCurrency(summary.jazzCashTotal)}</div>
              <div className="card-footer">
                <span className="transaction-count">
                  <i className="fas fa-exchange-alt"></i> {summary.jazzCashCount} Transactions
                </span>
              </div>
            </div>
          </div>

          {/* Stripe Card */}
          <div className="summary-card stripe-card">
            <div className="Card-Icon">
              <i className="fab fa-stripe"></i>
            </div>
            <div className="card-details">
              <h3>Stripe</h3>
              <div className="card-amount">{formatCurrency(summary.stripeTotal)}</div>
              <div className="card-footer">
                <span className="transaction-count">
                  <i className="fas fa-exchange-alt"></i> {summary.stripeCount} Transactions
                </span>
              </div>
            </div>
          </div>

          {/* Total Card */}
          <div className="summary-card total-card">
            <div className="card-icon">
              <i className="fas fa-chart-line"></i>
            </div>
            <div className="card-details">
              <h3>Total Balance</h3>
              <div className="card-amount total">{formatCurrency(summary.overallTotal)}</div>
              <div className="card-footer">
                <span className="transaction-count">
                  <i className="fas fa-exchange-alt"></i> {summary.totalTransactions} Total Transactions
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Filters Section */}
        <div className="filters-section">
          <div className="filter-tabs">
            <button 
              className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              <i className="fas fa-list"></i> All Transactions
            </button>
            <button 
              className={`filter-tab ${filter === 'easypaisa' ? 'active' : ''}`}
              onClick={() => setFilter('easypaisa')}
            >
              <i className="fas fa-mobile-alt"></i> EasyPaisa
            </button>
            <button 
              className={`filter-tab ${filter === 'jazzcash' ? 'active' : ''}`}
              onClick={() => setFilter('jazzcash')}
            >
              <i className="fas fa-wallet"></i> JazzCash
            </button>
            <button 
              className={`filter-tab ${filter === 'stripe' ? 'active' : ''}`}
              onClick={() => setFilter('stripe')}
            >
              <i className="fab fa-stripe"></i> Stripe
            </button>
          </div>

          <div className="date-filter">
            <div className="date-input">
              <label>From:</label>
              <input 
                type="date" 
                value={dateRange.startDate}
                onChange={(e) => setDateRange({...dateRange, startDate: e.target.value})}
              />
            </div>
            <div className="date-input">
              <label>To:</label>
              <input 
                type="date" 
                value={dateRange.endDate}
                onChange={(e) => setDateRange({...dateRange, endDate: e.target.value})}
              />
            </div>
            <button className="clear-filter" onClick={() => setDateRange({startDate: '', endDate: ''})}>
              <i className="fas fa-times"></i> Clear
            </button>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="transactions-section">
          <h2>
            <i className="fas fa-history"></i> 
            Transaction History
            {filter !== 'all' && (
              <span className="filter-badge">
                {filter === 'easypaisa' ? 'EasyPaisa' : filter === 'jazzcash' ? 'JazzCash' : 'Stripe'} Transactions
              </span>
            )}
          </h2>

          {isLoading ? (
            <div className="loading-state">
              <i className="fas fa-spinner fa-spin"></i>
              <p>Loading your transactions...</p>
            </div>
          ) : error ? (
            <div className="error-state">
              <i className="fas fa-exclamation-circle"></i>
              <p>{error}</p>
              <button onClick={fetchWalletData} className="retry-btn">
                <i className="fas fa-redo"></i> Retry
              </button>
            </div>
          ) : filteredPayments.length === 0 ? (
            <div className="empty-state">
              <i className="fas fa-receipt"></i>
              <h3>No Transactions Found</h3>
              <p>Your payment transactions will appear here</p>
              <button className="browse-btn" onClick={handleBrowseTrips}>
                <i className="fas fa-compass"></i> Browse Trips
              </button>
            </div>
          ) : (
            <div className="table-container">
              <table className="transactions-table">
                <thead>
                  <tr>
                    <th>Transaction ID</th>
                    <th>Date & Time</th>
                    <th>Payment Method</th>
                    <th>Description</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPayments.map((payment, index) => (
                    <tr key={payment.id || payment.transactionId || index}>
                      <td className="transaction-id">
                        <span className="id-prefix">#</span>
                        {payment.transactionId || payment.id || `TXN-${index + 1}`}
                      </td>
                      <td className="transaction-date">
                        <i className="far fa-calendar-alt"></i>
                        {formatDate(payment.date || payment.bookingDate || payment.createdAt)}
                       </td>
                      <td>
                        <span className={`payment-method-badge ${payment.paymentMethod}`}>
                          <i className={getPaymentIcon(payment.paymentMethod)}></i>
                          {payment.paymentMethod === 'easypaisa' ? 'EasyPaisa' : 
                            payment.paymentMethod === 'jazzcash' ? 'JazzCash' : 'Stripe'}
                        </span>
                      </td>
                      <td className="transaction-description">
                        {payment.bookingDetails ? (
                          <>
                            {payment.bookingDetails.flight && (
                              <span><i className="fas fa-plane"></i> Flight: {payment.bookingDetails.flight.from} → {payment.bookingDetails.flight.to}</span>
                            )}
                            {payment.bookingDetails.hotel && (
                              <span><i className="fas fa-hotel"></i> Hotel: {payment.bookingDetails.hotel.name}</span>
                            )}
                            {payment.bookingDetails.car && (
                              <span><i className="fas fa-car"></i> Car Rental</span>
                            )}
                            {payment.bookingDetails.groupBooking && (
                              <span><i className="fas fa-users"></i> Group: {payment.bookingDetails.groupBooking.groupName}</span>
                            )}
                            {payment.bookingDetails.bookingPage && (
                              <span><i className="fas fa-calendar-check"></i> {payment.bookingDetails.bookingPage.itemName}</span>
                            )}
                          </>
                        ) : (
                          <span><i className="fas fa-ticket-alt"></i> Travel Booking</span>
                        )}
                      </td>
                      <td className={`transaction-amount ${payment.paymentMethod}`}>
                        {formatCurrency(payment.amount || 0)}
                      </td>
                      <td>
                        <span className="status-badge completed">
                          <i className="fas fa-check-circle"></i> Completed
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick Stats */}
        {filteredPayments.length > 0 && (
          <div className="quick-stats">
            <div className="stat-item">
              <i className="fas fa-calculator"></i>
              <div className="stat-details">
                <span className="stat-label">Average Transaction</span>
                <span className="stat-value">
                  {formatCurrency(
                    filteredPayments.reduce((sum, p) => sum + (p.amount || 0), 0) / filteredPayments.length
                  )}
                </span>
              </div>
            </div>
            
            <div className="stat-item">
              <i className="fas fa-calendar-alt"></i>
              <div className="stat-details">
                <span className="stat-label">This Month</span>
                <span className="stat-value">
                  {formatCurrency(
                    filteredPayments
                      .filter(p => {
                        const date = new Date(p.date || p.bookingDate || p.createdAt);
                        const now = new Date();
                        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
                      })
                      .reduce((sum, p) => sum + (p.amount || 0), 0)
                  )}
                </span>
              </div>
            </div>
            
            <div className="stat-item">
              <i className="fas fa-chart-bar"></i>
              <div className="stat-details">
                <span className="stat-label">Highest Payment</span>
                <span className="stat-value">
                  {formatCurrency(
                    Math.max(...filteredPayments.map(p => p.amount || 0))
                  )}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Wallet;