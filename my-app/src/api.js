import axios from 'axios';

const API = axios.create({
  baseURL: window.location.hostname === 'localhost' 
    ? 'http://localhost:5000' 
    : '',
});

//   AUTH APIs
export const loginUser = async (email, password, options = {}) => {
  try {
    const response = await API.post('/login', { email, password, ...options });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, error: 'Login failed' };
  }
};

export const signupUser = async (email, password) => {
  try {
    const response = await API.post('/signup', { email, password });
    return response.data;
  } catch (error) {
    throw error.response.data;
  }
};

// ===================== LOGIN OTP APIS =====================

// Send OTP for Login
export const sendLoginOTP = async (email) => {
    try {
        const response = await API.post('/api/auth/send-login-otp', { email });
        return response.data;
    } catch (error) {
        console.error('Send login OTP error:', error);
        return { success: false, error: 'Network error' };
    }
};

// Verify Login OTP
export const verifyLoginOTP = async (email, otp) => {
    try {
        const response = await API.post('/api/auth/verify-login-otp', { email, otp });
        return response.data;
    } catch (error) {
        console.error('Verify login OTP error:', error);
        return { success: false, error: 'Network error' };
    }
};

// ===================== SIGNUP OTP APIS =====================

// Send OTP for Signup
export const sendSignupOTP = async (email) => {
    try {
        const response = await API.post('/api/auth/send-signup-otp', { email });
        return response.data;
    } catch (error) {
        console.error('Send signup OTP error:', error);
        return { success: false, error: 'Network error' };
    }
};

// Verify Signup OTP
export const verifySignupOTP = async (email, otp) => {
    try {
        const response = await API.post('/api/auth/verify-signup-otp', { email, otp });
        return response.data;
    } catch (error) {
        console.error('Verify signup OTP error:', error);
        return { success: false, error: 'Network error' };
    }
};

// Resend Signup OTP
export const resendSignupOTP = async (email) => {
    try {
        const response = await API.post('/api/auth/resend-signup-otp', { email });
        return response.data;
    } catch (error) {
        console.error('Resend signup OTP error:', error);
        return { success: false, error: 'Network error' };
    }
};

// ===================== PASSWORD RESET OTP APIS =====================

// Forgot Password - Send OTP
export const forgotPassword = async (email) => {
    try {
        const response = await API.post('/api/auth/forgot-password', { email });
        return response.data;
    } catch (error) {
        console.error('Forgot password error:', error);
        return error.response?.data || { success: false, error: 'Network error' };
    }
};

// Verify OTP for Password Reset
export const verifyResetOTP = async (email, otp, newPassword) => {
    try {
        const response = await API.post('/api/auth/verify-reset-otp', { email, otp, newPassword });
        return response.data;
    } catch (error) {
        console.error('Verify reset OTP error:', error);
        return error.response?.data || { success: false, error: 'Network error' };
    }
};

// Resend OTP
export const resendOTP = async (email) => {
    try {
        const response = await API.post('/api/auth/resend-otp', { email });
        return response.data;
    } catch (error) {
        console.error('Resend OTP error:', error);
        return error.response?.data || { success: false, error: 'Network error' };
    }
};

// ===================== CHECK USER API =====================

// Check if user exists
export const checkUserExists = async (email) => {
    try {
        const response = await API.post('/api/auth/check-user', { email });
        return response.data;
    } catch (error) {
        console.error('Check user error:', error);
        return { success: false, error: 'Network error' };
    }
};

//   PAYMENT APIs
export const createPayment = async (paymentData) => {
  try {
    const response = await API.post('/api/payments/create', paymentData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const verifyPayment = async (verificationData) => {
  try {
    const response = await API.post('/api/payments/verify', verificationData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const getPaymentHistory = async (userEmail) => {
  try {
    const response = await API.get(`/api/payments/history?email=${userEmail}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const getPaymentDetails = async (transactionId) => {
  try {
    const response = await API.get(`/api/payments/${transactionId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

//   PAYMENT OTP APIs
export const sendPaymentOTP = async (email) => {
  try {
    const response = await API.post('/api/auth/send-payment-otp', { email });
    return response.data;
  } catch (error) {
    console.error('Send payment OTP error:', error);
    return { success: false, error: 'Network error' };
  }
};

export const verifyPaymentOTP = async (email, otp) => {
  try {
    const response = await API.post('/api/auth/verify-payment-otp', { email, otp });
    return response.data;
  } catch (error) {
    console.error('Verify payment OTP error:', error);
    return { success: false, error: 'Network error' };
  }
};

//   JAZZCASH APIs
export const initiateJazzCashPayment = async (paymentData) => {
  try {
    const response = await API.post('/api/payments/jazzcash/initiate', paymentData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

//   STRIPE APIs
export const createStripeCheckout = async (checkoutData) => {
  try {
    const response = await API.post('/api/payments/stripe/create-checkout', checkoutData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const confirmStripeSession = async (sessionData) => {
  try {
    const response = await API.post('/api/payments/stripe/confirm-session', sessionData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

//   BOOKING APIs
export const createBooking = async (bookingData) => {
  try {
    const response = await API.post('/book', bookingData);
    return response.data;
  } catch (error) {
    throw error.response.data;
  }
};

export const updateBookingPayment = async (bookingId, paymentData) => {
  try {
    const response = await API.put(`/api/bookings/${bookingId}/payment`, paymentData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

//   MY TRIPS APIs
export const getMyTrips = async (userEmail) => {
  try {
    const response = await API.get(`/api/my-trips/all?email=${userEmail}`);
    return response.data;
  } catch (error) {
    throw error.response.data;
  }
};

export const getUpcomingTrips = async (userEmail) => {
  try {
    const response = await API.get(`/api/my-trips/upcoming?email=${userEmail}`);
    return response.data;
  } catch (error) {
    throw error.response.data;
  }
};

export const getBookingDetails = async (bookingId) => {
  try {
    const response = await API.get(`/api/bookings/${bookingId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

//   REVIEWS APIs
export const submitReview = async (reviewData) => {
  try {
    const response = await API.post('/api/reviews/add', reviewData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const getReviewsByCategory = async (category) => {
  try {
    const response = await API.get(`/api/reviews/category/${category}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const getAverageRating = async (category) => {
  try {
    const response = await API.get(`/api/reviews/average/${category}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const getTestimonials = async () => {
  try {
    const response = await API.get('/api/reviews/testimonials');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const getAllReviews = async () => {
  try {
    const response = await API.get('/api/reviews/all');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const updateReview = async (reviewId, updatedData) => {
  try {
    const response = await API.put(`/api/reviews/${reviewId}`, updatedData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const deleteReview = async (reviewId) => {
  try {
    const response = await API.delete(`/api/reviews/${reviewId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

//   PRODUCT ORDERS APIs
export const getProductOrders = async (userEmail) => {
  try {
    const response = await API.get(`/api/product-orders/user?email=${userEmail}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const createProductOrder = async (orderData) => {
  try {
    const response = await API.post('/api/product-orders/create', orderData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

//   NOTIFICATION APIs
export const getUserNotifications = async (email, limit = 20) => {
  try {
    const response = await API.get(`/api/notifications/user/${email}?limit=${limit}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const getAllNotifications = async (page = 1, limit = 50) => {
  try {
    const response = await API.get(`/api/notifications/all?page=${page}&limit=${limit}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const createNotification = async (notificationData) => {
  try {
    const response = await API.post('/api/notifications/create', notificationData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const markNotificationAsRead = async (notificationId, userEmail) => {
  try {
    const response = await API.post('/api/notifications/mark-read', { notificationId, userEmail });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const markAllNotificationsAsRead = async (userEmail) => {
  try {
    const response = await API.post('/api/notifications/mark-all-read', { userEmail });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const updateNotification = async (notificationId, updates) => {
  try {
    const response = await API.put(`/api/notifications/${notificationId}`, updates);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const deleteNotification = async (notificationId) => {
  try {
    const response = await API.delete(`/api/notifications/${notificationId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const getNotificationStats = async () => {
  try {
    const response = await API.get('/api/notifications/stats');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

//   WALLET APIs
export const getAllPayments = async () => {
  try {
    const response = await API.get('/api/payments/all');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const getPaymentSummary = async () => {
  try {
    const response = await API.get('/api/payments/summary');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const getPaymentsByMethod = async (method) => {
  try {
    const response = await API.get(`/api/payments/method/${method}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const getPaymentsByDateRange = async (startDate, endDate) => {
  try {
    const response = await API.get(`/api/payments/date-range?startDate=${startDate}&endDate=${endDate}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const getUserPayments = async (email) => {
  try {
    const response = await API.get(`/api/payments/user/${email}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

//   CONTENT APIs
export const getAllContent = async () => {
  try {
    const response = await API.get('/api/content');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const createContent = async (contentData) => {
  try {
    const response = await API.post('/api/content', contentData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const updateContent = async (id, contentData) => {
  try {
    const response = await API.put(`/api/content/${id}`, contentData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const deleteContent = async (id) => {
  try {
    const response = await API.delete(`/api/content/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

//   ADMIN PAYOUT APIs
export const getAllPayouts = async (adminEmail) => {
  try {
    const response = await API.get(`/api/admin/payouts?email=${adminEmail}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const releasePayout = async (payoutId, adminEmail) => {
  try {
    const response = await API.put(`/api/admin/payouts/${payoutId}/release`, { adminEmail });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

//   ADMIN STATS APIs
export const getAdminStats = async (service, adminEmail) => {
  try {
    const response = await API.get(`/api/admin/stats/${service}?email=${adminEmail}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const getCombinedStats = async (adminEmail) => {
  try {
    const response = await API.get(`/api/admin/stats/all/combined?email=${adminEmail}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

//   DATA ANALYSIS APIs
export const getDailyTrends = async () => {
  try {
    const response = await API.get('/api/analysis/daily-trends');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const getMostVisitedPlaces = async () => {
  try {
    const response = await API.get('/api/analysis/most-visited');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const getRevenueAnalysis = async () => {
  try {
    const response = await API.get('/api/analysis/revenue');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const getServiceDistribution = async () => {
  try {
    const response = await API.get('/api/analysis/service-distribution');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const getAnalysisSummary = async () => {
  try {
    const response = await API.get('/api/analysis/summary');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const getRecentActivities = async () => {
  try {
    const response = await API.get('/api/analysis/recent-activities');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

//   GROUP BOOKING APIs
export const createGroupBooking = async (groupData) => {
  try {
    const response = await API.post('/api/group-bookings/create', groupData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const getUserGroupBookings = async (email) => {
  try {
    const response = await API.get(`/api/group-bookings/user?email=${email}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

//   USERS API
export const getAllUsers = async () => {
  try {
    const response = await API.get('/users');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

//   TEST APIs
export const testServer = async () => {
  try {
    const response = await API.get('/test');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const testBookings = async () => {
  try {
    const response = await API.get('/api/test-bookings');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export default API;