const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
require('dotenv').config();

const crypto = require('crypto');
const path = require('path');
const Stripe = require('stripe');

const app = express();
const PORT = process.env.PORT || 5000;

// ===================== MIDDLEWARE SETUP =====================
app.use(cors({
  origin: function (origin, callback) {
    callback(null, true);
  },
  credentials: true
}));
app.use(express.json());

// ===================== DATABASE CONNECTION =====================
//Mongo Db cloud connection
mongoose.connect('mongodb+srv://sampro:sunmunaree123@cluster0.gfjav8.mongodb.net/TripPilot' ,{             //cloudDataBase
// mongoose.connect('mongodb://localhost:27017/trippilot'                                                        //localhost
//mongoose.connect('mongodb://localhost:27017/trippilot', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('  MongoDB Connected Successfully'))
  .catch(err => console.log('  MongoDB Connection Error:', err));

// ===================== STRIPE INITIALIZATION =====================
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

// ===================== EMAIL CONFIGURATION =====================
const emailConfig = {
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
};

console.log('  Gmail Configuration Loaded:', {
  user: process.env.EMAIL_USER,
  service: 'Gmail'
});

let transporter;

// Create transporter with error handling
try {
  transporter = nodemailer.createTransport(emailConfig);

  transporter.verify((error, success) => {
    if (error) {
      console.log('  Gmail configuration error:', error.message);
      console.log('   Please check:');
      console.log('   1. Gmail credentials are correct');
      console.log('   2. App password is generated (not regular password)');
      console.log('   3. Less secure apps is enabled OR 2FA is on with app password');
    } else {
      console.log('  Gmail server is ready to send messages');
      console.log('  Using Gmail account:', process.env.EMAIL_USER);
    }
  });
} catch (error) {
  console.log('  Transporter creation failed:', error.message);
}

// ===================== GLOBAL STORAGE =====================
// OTP Storage for forgot password
const otpStorage = new Map();

// Login OTPs storage
global.loginOtps = global.loginOtps || {};

// Signup OTPs storage
global.signupOtps = global.signupOtps || {};

// Payment OTPs storage
global.paymentOtps = global.paymentOtps || {};



// ===================== SCHEMAS =====================

// User Schema
const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  adminServices: {
    type: [String],
    enum: ['flights', 'hotels', 'buses', 'cars', 'all'],
    default: []
  },
  otp: {
    type: String,
    default: null
  },
  otpExpiry: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

const User = mongoose.model("User", userSchema, "User");

// Notification Schema
const notificationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  message: {
    type: String,
    required: true,
    trim: true
  },
  priority: {
    type: String,
    enum: ['normal', 'high', 'urgent'],
    default: 'normal'
  },
  type: {
    type: String,
    enum: ['general', 'booking', 'promotion', 'alert', 'system'],
    default: 'general'
  },
  targetUsers: {
    type: String,
    enum: ['all', 'users', 'admins', 'specific'],
    default: 'all'
  },
  specificEmails: [{
    type: String,
    lowercase: true
  }],
  readBy: [{
    userEmail: {
      type: String,
      lowercase: true
    },
    readAt: {
      type: Date,
      default: Date.now
    }
  }],
  createdBy: {
    email: String,
    role: String
  },
  expiresAt: {
    type: Date,
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  attachments: [{
    filename: String,
    url: String,
    type: String
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

notificationSchema.index({ createdAt: -1 });
notificationSchema.index({ 'readBy.userEmail': 1 });
notificationSchema.index({ targetUsers: 1, isActive: 1 });

const Notification = mongoose.model("Notification", notificationSchema, "Notifications");

// Review Schema
const reviewSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: false
  },
  category: {
    type: String,
    enum: ['Flights', 'Hotels', 'Buses', 'Cars', 'Product'],
    required: true
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Review = mongoose.model("Review", reviewSchema, "Reviews");

// Content Schema
const contentSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['flights', 'hotels', 'buses', 'cars'],
    required: true
  },
  title: { type: String, required: true },
  price: { type: Number, required: true },
  description: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

const Content = mongoose.model("Content", contentSchema, "Content");

// Payout Schema
const payoutSchema = new mongoose.Schema({
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true
  },
  serviceType: {
    type: String,
    enum: ['flight', 'hotel', 'bus', 'car'],
    required: true
  },
  amounts: {
    totalPaid: { type: Number, required: true },
    taxCut: { type: Number, default: 0 },
    commissionCut: { type: Number, default: 0 },
    vendorNet: { type: Number, required: true }
  },
  status: {
    type: String,
    enum: ['held', 'released'],
    default: 'held'
  },
  releasedAt: { type: Date, default: null },
  releasedBy: { type: String, default: null },
  paymentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
  createdAt: { type: Date, default: Date.now }
});

const Payout = mongoose.model("Payout", payoutSchema, "Payouts");

// Product Order Schema
const productOrderSchema = new mongoose.Schema({
  userEmail: {
    type: String,
    required: true
  },
  products: [{
    productId: Number,
    name: String,
    price: Number,
    quantity: {
      type: Number,
      default: 1
    }
  }],
  totalAmount: {
    type: Number,
    required: true
  },
  billingInfo: {
    fullName: String,
    email: String,
    address: String,
    paymentMethod: {
      type: String,
      enum: ['Cash on Delivery', 'JazzCash', 'stripe']
    }
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'delivered'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const ProductOrder = mongoose.model("ProductOrder", productOrderSchema, "ProductOrders");

// Booking Schema
const bookingSchema = new mongoose.Schema({
  tab: {
    type: String,
    enum: ['flights', 'hotels', 'buses', 'cars'],
    required: true
  },
  formData: {
    type: Object,
    required: true
  },
  userEmail: {
    type: String,
    required: true
  },
    price: {                    
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed'],
    default: 'pending'
  },
  paymentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payment'
  },
  price: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Booking = mongoose.model("Booking", bookingSchema, "Booking");

// Payment Schema
const paymentSchema = new mongoose.Schema({
  transactionId: {
    type: String,
    required: true,
    unique: true
  },
  userEmail: {
    type: String,
    required: true
  },
  paymentMethod: {
    type: String,
    enum: ['easypaisa', 'jazzcash', 'stripe'],
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending'
  },
  bookingDetails: {
    type: Object,
    required: true
  },
  mobileNumber: {
    type: String,
    required: true
  },
  transactionData: {
    type: Object,
    default: {}
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Payment = mongoose.model("Payment", paymentSchema, "Payment");

// Booking Payment Reference Schema
const bookingPaymentSchema = new mongoose.Schema({
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking'
  },
  paymentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payment'
  },
  userEmail: String,
  status: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const BookingPayment = mongoose.model("BookingPayment", bookingPaymentSchema, "BookingPayment");





// Group Booking Schema
const groupBookingSchema = new mongoose.Schema({
  bookingId: {
    type: String,
    unique: true,
    required: true
  },
  groupName: {
    type: String,
    default: ''
  },
  bookingType: {
    type: String,
    enum: ['flights', 'hotels', 'rental', 'buses'],
    required: true
  },
  fromCity: String,
  destination: {
    type: String,
    required: true
  },
  area: String,
  selectedOption: String,
  tripPurpose: {
    type: String,
    enum: ['leisure', 'business', 'family', 'educational'],
    default: 'leisure'
  },
  travelDate: {
    type: Date,
    required: true
  },
  numPeople: {
    type: Number,
    required: true,
    min: 1
  },
  totalCost: {
    type: Number,
    required: true,
    min: 0
  },
  discount: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  finalAmount: {
    type: Number,
    required: true
  },
  splitPayment: {
    type: Boolean,
    default: true
  },
  perPersonAmount: Number,
  travelers: [{
    name: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true,
      lowercase: true
    },
    phone: {
      type: String,
      required: true
    }
  }],
  userEmail: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed'],
    default: 'pending'
  },
  paymentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payment'
  },
  from: String,
  to: String,
  travel_date: Date,
  booking_date: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  collection: 'GroupBookings'
});

groupBookingSchema.pre('save', function (next) {
  if (!this.bookingId) {
    this.bookingId = `GB-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 1000)}`;
  }
  this.updatedAt = Date.now();
  next();
});

const GroupBooking = mongoose.model("GroupBooking", groupBookingSchema);

// ===================== HELPER FUNCTIONS =====================

function makeOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function generateTransactionId() {
  return 'TP' + Date.now() + Math.random().toString(36).substr(2, 9).toUpperCase();
}

async function sendOTPEmail(email, otp) {
  try {
    console.log('\n=======   OTP INFORMATION =======');
    console.log(`  To: ${email}`);
    console.log(`  OTP: ${otp}`);
    console.log(`  Time: ${new Date().toLocaleString()}`);
    console.log('================================\n');

    const mailOptions = {
      from: `"TripPilot" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Password Reset OTP - TripPilot',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #056458; text-align: center;">TripPilot Password Reset</h2>
          <div style="background: #f8f9fa; padding: 20px; border-radius: 10px; border-left: 4px solid #47e7e7;">
            <h3 style="color: #333; margin-bottom: 15px;">Your OTP Code</h3>
            <div style="background: white; padding: 15px; border-radius: 8px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #056458; border: 2px dashed #47e7e7;">
              ${otp}
            </div>
            <p style="color: #666; margin-top: 15px; font-size: 14px;">
              This OTP will expire in 10 minutes. If you didn't request this, please ignore this email.
            </p>
          </div>
          <p style="text-align: center; color: #888; font-size: 12px; margin-top: 20px;">
            © 2024 TripPilot. All rights reserved.
          </p>
        </div>
      `
    };

    if (transporter) {
      const info = await transporter.sendMail(mailOptions);
      console.log('  OTP email sent successfully via Gmail');
      console.log('  Message ID:', info.messageId);
      return true;
    } else {
      console.log('   Email not sent (Gmail configuration issue)');
      return false;
    }
  } catch (error) {
    console.error('  Gmail sending failed:', error.message);
    return false;
  }
}

//   Add this to server.js





async function sendPaymentConfirmationEmail(payment, bookings) {
  try {
    const mailOptions = {
      from: `"TripPilot" <${process.env.EMAIL_USER}>`,
      to: payment.userEmail,
      subject: 'Payment Confirmation - TripPilot',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #056458; text-align: center;">Payment Confirmation</h2>
          <div style="background: #f8f9fa; padding: 20px; border-radius: 10px; border-left: 4px solid #47e7e7;">
            <h3 style="color: #333; margin-bottom: 15px;">Transaction Details</h3>
            <div style="background: white; padding: 15px; border-radius: 8px;">
              <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                <span style="color: #666;">Transaction ID:</span>
                <span style="font-weight: bold; color: #056458;">${payment.transactionId}</span>
              </div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                <span style="color: #666;">Amount:</span>
                <span style="font-weight: bold; color: #056458;">Rs ${payment.amount.toLocaleString('en-PK')}</span>
              </div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                <span style="color: #666;">Payment Method:</span>
                <span style="font-weight: bold; color: #056458;">${payment.paymentMethod}</span>
              </div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                <span style="color: #666;">Status:</span>
                <span style="font-weight: bold; color: #28a745;">${payment.status}</span>
              </div>
            </div>
          </div>
          <p style="text-align: center; color: #888; font-size: 12px; margin-top: 20px;">
            © 2024 TripPilot. All rights reserved.
          </p>
        </div>
      `
    };

    if (transporter) {
      await transporter.sendMail(mailOptions);
      console.log('  Payment confirmation email sent to:', payment.userEmail);
    }
  } catch (error) {
    console.error('  Confirmation email error:', error);
    throw error;
  }
}

async function createPayoutFromPayment(payment, booking) {
  try {
    const taxCut = (payment.amount * 5) / 100;
    const commissionCut = (payment.amount * 10) / 100;
    const vendorNet = payment.amount - taxCut - commissionCut;

    const payout = new Payout({
      bookingId: booking._id,
      serviceType: booking.tab === 'flights' ? 'flight' :
        booking.tab === 'hotels' ? 'hotel' :
          booking.tab === 'buses' ? 'bus' : 'car',
      amounts: {
        totalPaid: payment.amount,
        taxCut,
        commissionCut,
        vendorNet
      },
      paymentId: payment._id
    });

    await payout.save();
    console.log(`  Payout created for booking: ${booking._id}`);
  } catch (error) {
    console.error('  Payout creation error:', error);
  }
}

// ===================== API ROUTES =====================

// ========== FORGOT PASSWORD USING PAYMENT OTP SYSTEM ==========
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    //   FIX: Initialize if undefined
    if (!global.paymentOtps) {
      global.paymentOtps = {};
      console.log('  Initialized global.paymentOtps');
    }

    const { email } = req.body;

    console.log('  Forgot password request for:', email);

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    // Find user
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this email address'
      });
    }

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Store OTP - Now safe because we initialized above
    global.paymentOtps[email] = {
      otp: otp,
      expiry: Date.now() + 10 * 60 * 1000,
      attempts: 0,
      purpose: 'forgot_password'
    };

    // console.log('  Forgot Password OTP for', email, ':', otp);
    console.log(' Current OTPs in memory:', Object.keys(global.paymentOtps));

    // Send email
    const mailOptions = {
      from: `"TripPilot" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Password Reset OTP - TripPilot',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #056458; text-align: center;">Password Reset Request</h2>
          <div style="background: #f8f9fa; padding: 20px; border-radius: 10px;">
            <div style="background: white; padding: 15px; text-align: center; font-size: 32px; font-weight: bold; color: #056458;">${otp}</div>
            <p style="color: #666; margin-top: 15px;">This OTP is valid for 10 minutes.</p>
          </div>
        </div>
      `
    };

    if (transporter) {
      await transporter.sendMail(mailOptions);
      res.json({ success: true, message: 'OTP sent to your email!' });
    } else {
      res.json({ success: true, message: 'OTP generated! Check console: ' + otp, otp: otp });
    }

  } catch (error) {
    console.error('  Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ========== VERIFY OTP & RESET PASSWORD ==========
app.post('/api/auth/verify-reset-otp', async (req, res) => {
  try {
    if (!global.paymentOtps) {
      global.paymentOtps = {};
    }

    const { email, otp, newPassword } = req.body;

    const storedData = global.paymentOtps[email];

    if (!storedData) {
      return res.status(400).json({
        success: false,
        message: 'No OTP found. Request new OTP.'
      });
    }

    if (Date.now() > storedData.expiry) {
      delete global.paymentOtps[email];
      return res.status(400).json({
        success: false,
        message: 'OTP expired. Request new one.'
      });
    }

    if (storedData.attempts >= 5) {
      delete global.paymentOtps[email];
      return res.status(400).json({
        success: false,
        message: 'Too many failed attempts. Request new OTP.'
      });
    }

    if (storedData.otp !== otp) {
      storedData.attempts += 1;
      return res.status(400).json({
        success: false,
        message: `Invalid OTP. ${5 - storedData.attempts} attempts left.`
      });
    }

    // Reset password
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    // Clear OTP
    delete global.paymentOtps[email];

    //   No console.log of OTP here either
    console.log('  Password reset successful for:', email);

    res.json({
      success: true,
      message: 'Password reset successfully!'
    });

  } catch (error) {
    console.error('  Verify OTP error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Clean old OTPs every hour
setInterval(() => {
  const now = Date.now();
  for (const [email, data] of otpStorage.entries()) {
    if (now > data.expiresAt) {
      otpStorage.delete(email);
    }
  }
}, 60 * 60 * 1000);

// ========== DATA ANALYSIS APIs ==========

app.get("/api/analysis/daily-trends", async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const dailyBookings = await Booking.aggregate([
      {
        $match: {
          status: 'confirmed',
          createdAt: { $gte: sevenDaysAgo }
        }
      },
      {
        $lookup: {
          from: 'Payment',
          localField: 'paymentId',
          foreignField: '_id',
          as: 'payment'
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
            day: { $dayOfMonth: "$createdAt" }
          },
          visits: { $sum: 1 },
          revenue: {
            $sum: {
              $ifNull: [
                { $arrayElemAt: ["$payment.amount", 0] },
                "$price"
              ]
            }
          }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1, "_id.day": 1 } }
    ]);

    const data = dailyBookings.map(d => ({
      date: `${d._id.day}/${d._id.month}`,
      visits: d.visits,
      revenue: d.revenue
    }));

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get("/api/analysis/most-visited", async (req, res) => {
  try {
    const bookings = await Booking.find({ status: 'confirmed' });
    const placeCounts = {};

    bookings.forEach(booking => {
      let place = null;
      if (booking.tab === 'flights') {
        place = booking.formData?.to;
      } else if (booking.tab === 'hotels') {
        place = booking.formData?.city || booking.formData?.area;
      } else if (booking.tab === 'buses') {
        place = booking.formData?.toCity;
      } else if (booking.tab === 'cars') {
        place = booking.formData?.city || booking.formData?.dropArea;
      }
      if (place) {
        placeCounts[place] = (placeCounts[place] || 0) + 1;
      }
    });

    const data = Object.entries(placeCounts)
      .map(([place, visits]) => ({ place, visits }))
      .sort((a, b) => b.visits - a.visits)
      .slice(0, 8);

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get("/api/analysis/revenue", async (req, res) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyRevenue = await Booking.aggregate([
      {
        $match: {
          status: 'confirmed',
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $lookup: {
          from: 'Payment',
          localField: 'paymentId',
          foreignField: '_id',
          as: 'payment'
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" }
          },
          revenue: {
            $sum: {
              $ifNull: [
                { $arrayElemAt: ["$payment.amount", 0] },
                "$price"
              ]
            }
          },
          bookings: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const data = monthlyRevenue.map(d => ({
      month: monthNames[d._id.month - 1],
      revenue: d.revenue,
      bookings: d.bookings
    }));

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get("/api/analysis/service-distribution", async (req, res) => {
  try {
    const services = ['flights', 'hotels', 'buses', 'cars'];
    const data = [];

    for (const service of services) {
      const count = await Booking.countDocuments({
        tab: service,
        status: 'confirmed'
      });
      if (count > 0) {
        data.push({
          name: service.charAt(0).toUpperCase() + service.slice(1),
          value: count
        });
      }
    }

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get("/api/analysis/summary", async (req, res) => {
  try {
    const totalBookings = await Booking.countDocuments({ status: 'confirmed' });
    const totalUsers = await User.countDocuments({ role: 'user' });
    const revenueResult = await Payment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);
    const totalRevenue = revenueResult[0]?.total || 0;
    const avgBookingValue = totalBookings > 0 ? Math.round(totalRevenue / totalBookings) : 0;
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const thisMonthBookings = await Booking.countDocuments({
      status: 'confirmed',
      createdAt: { $gte: startOfMonth }
    });
    const serviceCounts = await Booking.aggregate([
      { $match: { status: 'confirmed' } },
      { $group: { _id: "$tab", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 }
    ]);
    const popularService = serviceCounts[0]?._id || 'N/A';

    res.json({
      success: true,
      summary: {
        totalBookings,
        totalRevenue,
        totalUsers,
        avgBookingValue,
        thisMonthBookings,
        popularService
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get("/api/analysis/recent-activities", async (req, res) => {
  try {
    const recentBookings = await Booking.find({ status: 'confirmed' })
      .populate('paymentId')
      .sort({ createdAt: -1 })
      .limit(10);

    const data = recentBookings.map(booking => {
      const payment = booking.paymentId;
      const amount = payment?.amount || booking.price || 0;
      let description = '';
      if (booking.tab === 'flights') {
        description = `Flight booked: ${booking.formData?.from || '?'} → ${booking.formData?.to || '?'}`;
      } else if (booking.tab === 'hotels') {
        description = `Hotel booked in ${booking.formData?.city || booking.formData?.area || '?'}`;
      } else if (booking.tab === 'buses') {
        description = `Bus booked: ${booking.formData?.fromCity || '?'} → ${booking.formData?.toCity || '?'}`;
      } else if (booking.tab === 'cars') {
        description = `Car rented in ${booking.formData?.city || '?'}`;
      }
      return {
        type: booking.tab,
        time: booking.createdAt,
        description: `${booking.userEmail} — ${description}`,
        amount
      };
    });

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ========== PAYOUT MANAGEMENT APIs ==========

app.get("/api/admin/payouts", async (req, res) => {
  try {
    const { email } = req.query;
    const admin = await User.findOne({ email, role: 'admin' });
    if (!admin) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    const payouts = await Payout.find({})
      .populate('bookingId')
      .populate('paymentId')
      .sort({ createdAt: -1 });

    const formattedPayouts = payouts.map(payout => ({
      id: payout._id,
      type: payout.serviceType,
      amount: payout.amounts.totalPaid,
      tax: payout.amounts.taxCut,
      commission: payout.amounts.commissionCut,
      vendorNet: payout.amounts.vendorNet,
      status: payout.status === 'held' ? 'Held' : 'Released',
      bookingId: payout.bookingId?._id,
      transactionId: payout.paymentId?.transactionId || 'N/A',
      customerEmail: payout.bookingId?.userEmail || 'N/A',
      createdAt: payout.createdAt,
      releasedAt: payout.releasedAt
    }));

    res.json({ success: true, payouts: formattedPayouts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put("/api/admin/payouts/:id/release", async (req, res) => {
  try {
    const { id } = req.params;
    const { adminEmail } = req.body;

    const admin = await User.findOne({ email: adminEmail, role: 'admin' });
    if (!admin) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    const payout = await Payout.findById(id);
    if (!payout) {
      return res.status(404).json({ success: false, message: 'Payout not found' });
    }

    if (payout.status === 'released') {
      return res.status(400).json({ success: false, message: 'Already released' });
    }

    payout.status = 'released';
    payout.releasedAt = new Date();
    payout.releasedBy = adminEmail;
    await payout.save();

    res.json({
      success: true,
      message: 'Payment Released to Vendor Admin!',
      payout: { id: payout._id, status: 'Released' }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post("/api/admin/payouts/test-create", async (req, res) => {
  try {
    const samplePayout = new Payout({
      bookingId: new mongoose.Types.ObjectId(),
      serviceType: 'flight',
      amounts: {
        totalPaid: 10000,
        taxCut: 500,
        commissionCut: 1000,
        vendorNet: 8500
      },
      status: 'held'
    });
    await samplePayout.save();
    res.json({ success: true, message: 'Test payout created' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== CONTENT APIs ==========

app.post("/api/content", async (req, res) => {
  try {
    console.log("  Body received:", req.body);
    const { type, title, price, description } = req.body;
    const item = new Content({ type, title, price, description });
    await item.save();
    res.json({ success: true, item });
  } catch (error) {
    console.error("  Content error:", error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/content', async (req, res) => {
  try {
    const items = await Content.find({ isActive: true }).sort({ createdAt: -1 });
    res.json({ success: true, items });
  } catch (err) {
    res.json({ success: false, error: err.message });
  }
});

app.put("/api/content/:id", async (req, res) => {
  try {
    const { type, title, price, description } = req.body;
    const item = await Content.findByIdAndUpdate(
      req.params.id,
      { type, title, price, description },
      { new: true }
    );
    if (!item) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, item });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.delete("/api/content/:id", async (req, res) => {
  try {
    await Content.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ========== NOTIFICATION APIs ==========

app.post("/api/notifications/create", async (req, res) => {
  try {
    const {
      title,
      message,
      priority = 'normal',
      type = 'general',
      targetUsers = 'all',
      specificEmails = [],
      createdBy,
      expiresAt = null
    } = req.body;

    if (!title || !message) {
      return res.status(400).json({
        success: false,
        message: 'Title and message are required'
      });
    }

    const notification = new Notification({
      title,
      message,
      priority,
      type,
      targetUsers,
      specificEmails: targetUsers === 'specific' ? specificEmails : [],
      createdBy: {
        email: createdBy?.email || 'admin@trippilot.com',
        role: createdBy?.role || 'admin'
      },
      expiresAt,
      readBy: [],
      isActive: true
    });

    await notification.save();
    console.log('  Notification created:', notification._id);

    res.json({
      success: true,
      message: 'Notification sent successfully',
      notification: {
        id: notification._id,
        title: notification.title,
        message: notification.message,
        createdAt: notification.createdAt
      }
    });
  } catch (error) {
    console.error('  Notification creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create notification',
      error: error.message
    });
  }
});

app.get("/api/notifications/all", async (req, res) => {
  try {
    const { page = 1, limit = 50, type, priority } = req.query;
    let query = {};
    if (type) query.type = type;
    if (priority) query.priority = priority;

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Notification.countDocuments(query);

    res.json({
      success: true,
      notifications,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('  Fetch notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch notifications'
    });
  }
});

app.get("/api/notifications/user/:email", async (req, res) => {
  try {
    const { email } = req.params;
    const { limit = 20 } = req.query;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    const notifications = await Notification.find({
      $and: [
        { isActive: true },
        {
          $or: [
            { expiresAt: null },
            { expiresAt: { $gt: new Date() } }
          ]
        },
        {
          $or: [
            { targetUsers: 'all' },
            { targetUsers: 'users' },
            { targetUsers: 'specific', specificEmails: email }
          ]
        }
      ]
    })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    const notificationsWithReadStatus = notifications.map(notif => {
      const isReadByUser = notif.readBy.some(read => read.userEmail === email);
      return {
        ...notif.toObject(),
        isRead: isReadByUser,
        readBy: undefined
      };
    });

    res.json({
      success: true,
      notifications: notificationsWithReadStatus,
      unreadCount: notificationsWithReadStatus.filter(n => !n.isRead).length,
      total: notifications.length
    });
  } catch (error) {
    console.error('  Fetch user notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch notifications'
    });
  }
});

app.post("/api/notifications/mark-read", async (req, res) => {
  try {
    const { notificationId, userEmail } = req.body;
    if (!notificationId || !userEmail) {
      return res.status(400).json({
        success: false,
        message: 'Notification ID and user email are required'
      });
    }

    const notification = await Notification.findById(notificationId);
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    const alreadyRead = notification.readBy.some(read => read.userEmail === userEmail);
    if (!alreadyRead) {
      notification.readBy.push({ userEmail, readAt: new Date() });
      await notification.save();
    }

    res.json({ success: true, message: 'Notification marked as read' });
  } catch (error) {
    console.error('  Mark read error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark notification as read'
    });
  }
});

app.post("/api/notifications/mark-all-read", async (req, res) => {
  try {
    const { userEmail } = req.body;
    if (!userEmail) {
      return res.status(400).json({
        success: false,
        message: 'User email is required'
      });
    }

    const notifications = await Notification.find({
      $and: [
        { isActive: true },
        { 'readBy.userEmail': { $ne: userEmail } },
        {
          $or: [
            { targetUsers: 'all' },
            { targetUsers: 'users' },
            { specificEmails: userEmail }
          ]
        }
      ]
    });

    const updatePromises = notifications.map(notif => {
      notif.readBy.push({ userEmail, readAt: new Date() });
      return notif.save();
    });

    await Promise.all(updatePromises);
    res.json({ success: true, message: `${notifications.length} notifications marked as read` });
  } catch (error) {
    console.error('  Mark all read error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark all as read'
    });
  }
});

app.put("/api/notifications/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    delete updates.readBy;
    delete updates._id;
    delete updates.createdAt;
    updates.updatedAt = new Date();

    const notification = await Notification.findByIdAndUpdate(id, updates, { new: true });
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    res.json({ success: true, message: 'Notification updated successfully', notification });
  } catch (error) {
    console.error('  Update notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update notification'
    });
  }
});

app.delete("/api/notifications/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findByIdAndUpdate(id, { isActive: false, updatedAt: new Date() }, { new: true });
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }
    res.json({ success: true, message: 'Notification deleted successfully' });
  } catch (error) {
    console.error('  Delete notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete notification'
    });
  }
});

app.get("/api/notifications/stats", async (req, res) => {
  try {
    const total = await Notification.countDocuments();
    const active = await Notification.countDocuments({ isActive: true });
    const expired = await Notification.countDocuments({ expiresAt: { $lt: new Date() } });
    const notifications = await Notification.find({});
    let totalReads = 0;
    let totalTargets = 0;

    notifications.forEach(notif => {
      totalReads += notif.readBy.length;
      if (notif.targetUsers === 'all' || notif.targetUsers === 'users') {
        totalTargets += 1000;
      } else if (notif.targetUsers === 'specific') {
        totalTargets += notif.specificEmails.length;
      }
    });

    const readRate = totalTargets > 0 ? (totalReads / totalTargets * 100).toFixed(1) : 0;

    res.json({
      success: true,
      stats: { total, active, expired, totalReads, readRate: `${readRate}%` }
    });
  } catch (error) {
    console.error('  Stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics'
    });
  }
});

// ========== LOGIN OTP APIS ==========

app.post("/api/auth/send-login-otp", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    console.log('  Login OTP request for:', email);
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found with this email' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    global.loginOtps[email] = {
      otp: otp,
      expiry: Date.now() + 10 * 60 * 1000,
      attempts: 0,
      userId: user._id
    };

    console.log('  Login OTP for', email, ':', otp);

    try {
      const mailOptions = {
        from: `"TripPilot Security" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Login Verification OTP - TripPilot',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: white; padding: 30px; border-radius: 12px;">
              <h2 style="color: #056458; text-align: center;">Login Verification</h2>
              <div style="background: #f8f9fa; padding: 20px; border-radius: 10px;">
                <div style="background: white; padding: 15px; text-align: center; font-size: 32px; font-weight: bold; color: #056458;">${otp}</div>
                <p style="color: #666; margin-top: 15px;">This OTP is valid for 10 minutes.</p>
              </div>
            </div>
          </div>
        `
      };

      if (transporter) {
        await transporter.sendMail(mailOptions);
        res.json({ success: true, message: 'OTP sent to your email successfully!', emailSent: true });
      } else {
        res.json({ success: true, message: 'OTP generated! Check server console for OTP: ' + otp, emailSent: false, otp: otp });
      }
    } catch (emailError) {
      res.json({ success: true, message: 'OTP generated! Check server console for OTP: ' + otp, emailSent: false, otp: otp });
    }
  } catch (error) {
    console.error('  Login OTP error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post("/api/auth/verify-login-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ success: false, message: 'Email and OTP are required' });
    }

    const storedData = global.loginOtps?.[email];
    if (!storedData) {
      return res.status(400).json({ success: false, message: 'No OTP found for this email. Please request a new OTP.' });
    }

    if (Date.now() > storedData.expiry) {
      delete global.loginOtps[email];
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' });
    }

    if (storedData.attempts >= 5) {
      delete global.loginOtps[email];
      return res.status(400).json({ success: false, message: 'Too many failed attempts. Please request a new OTP.' });
    }

    if (storedData.otp !== otp) {
      storedData.attempts += 1;
      return res.status(400).json({ success: false, message: 'Invalid OTP. Please try again.' });
    }

    delete global.loginOtps[email];
    res.json({ success: true, verified: true, message: 'OTP verified successfully', userId: storedData.userId });
  } catch (error) {
    console.error('  Login OTP verification error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ========== SIGNUP OTP APIS ==========

app.post("/api/auth/send-signup-otp", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    console.log('  Signup OTP request for:', email);
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered. Please login instead.' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    global.signupOtps[email] = {
      otp: otp,
      expiry: Date.now() + 10 * 60 * 1000,
      attempts: 0
    };

    console.log('  Signup OTP for', email, ':', otp);

    const mailOptions = {
      from: `"TripPilot" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Verify Your Email - TripPilot Signup',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #056458; text-align: center;">Welcome to TripPilot!</h2>
          <div style="background: #f8f9fa; padding: 20px; border-radius: 10px;">
            <div style="background: white; padding: 15px; text-align: center; font-size: 32px; font-weight: bold; color: #056458;">${otp}</div>
            <p style="color: #666; margin-top: 15px;">This OTP is valid for 10 minutes.</p>
          </div>
        </div>
      `
    };

    if (transporter) {
      await transporter.sendMail(mailOptions);
      console.log('  Signup OTP email sent successfully');
    }

    res.json({ success: true, message: 'OTP sent to your email!' });
  } catch (error) {
    console.error('  Signup OTP error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post("/api/auth/verify-signup-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;
    console.log('  Verifying signup OTP for:', email);

    const storedData = global.signupOtps?.[email];
    if (!storedData) {
      return res.status(400).json({ success: false, message: 'No OTP found. Please request a new OTP.' });
    }

    if (Date.now() > storedData.expiry) {
      delete global.signupOtps[email];
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' });
    }

    if (storedData.otp !== otp) {
      storedData.attempts += 1;
      return res.status(400).json({ success: false, message: 'Invalid OTP. Please try again.' });
    }

    delete global.signupOtps[email];
    res.json({ success: true, verified: true, message: 'Email verified successfully!' });
  } catch (error) {
    console.error('  Verify signup OTP error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post("/api/auth/resend-signup-otp", async (req, res) => {
  try {
    const { email } = req.body;
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    global.signupOtps[email] = {
      otp: otp,
      expiry: Date.now() + 10 * 60 * 1000,
      attempts: 0
    };

    console.log('  Resent Signup OTP for', email, ':', otp);

    const mailOptions = {
      from: `"TripPilot" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'New OTP - TripPilot Signup',
      html: `<div style="font-family:Arial,sans-serif;max-width:600px"><h2 style="color:#056458">New Verification OTP</h2><div style="background:#f8f9fa;padding:20px"><div style="background:white;padding:15px;text-align:center;font-size:32px;font-weight:bold;color:#056458">${otp}</div><p>Valid for 10 minutes.</p></div></div>`
    };

    if (transporter) {
      await transporter.sendMail(mailOptions);
    }

    res.json({ success: true, message: 'New OTP sent!' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ========== REVIEWS APIs ==========

app.post("/api/reviews/add", async (req, res) => {
  try {
    const { name, email, category, rating, title, message } = req.body;
    if (!name || !category || !rating || !title || !message) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    const review = new Review({ name, email: email || "", category, rating: Number(rating), title, message });
    await review.save();
    console.log("  Review saved:", review._id);
    res.json({ success: true, message: "Review submitted successfully", review });
  } catch (error) {
    console.error("  Review submission error:", error);
    res.status(500).json({ success: false, message: "Failed to submit review", error: error.message });
  }
});

app.get("/api/reviews/category/:category", async (req, res) => {
  try {
    const { category } = req.params;
    const reviews = await Review.find({ category }).sort({ createdAt: -1 });
    res.json({ success: true, reviews });
  } catch (error) {
    console.error("  Fetch reviews error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch reviews" });
  }
});

app.get("/api/reviews/average/:category", async (req, res) => {
  try {
    const { category } = req.params;
    const reviews = await Review.find({ category });
    if (reviews.length === 0) {
      return res.json({ success: true, average: 0, count: 0 });
    }
    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const average = (totalRating / reviews.length).toFixed(1);
    res.json({ success: true, average: parseFloat(average), count: reviews.length });
  } catch (error) {
    console.error("  Average rating error:", error);
    res.status(500).json({ success: false, message: "Failed to calculate average" });
  }
});

app.get("/api/reviews/testimonials", async (req, res) => {
  try {
    const testimonials = await Review.find({})
      .sort({ rating: -1, createdAt: -1 })
      .limit(3);

    res.json({
      success: true,
      count: testimonials.length,
      testimonials
    });


  
  } catch (error) {
    console.error("  Fetch testimonials error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch testimonials" });
  }
});

app.get("/api/reviews/all", async (req, res) => {
  try {
    const reviews = await Review.find({}).sort({ createdAt: -1 });
    res.json({ success: true, count: reviews.length, reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch reviews" });
  }
});
// Get testimonials (top reviews for homepage)
app.get("/api/reviews/testimonials", async (req, res) => {
  try {
    // Get top 6 reviews sorted by rating and date
    const testimonials = await Review.find({})
      .sort({ rating: -1, createdAt: -1 })
      .limit(3);

    res.json({
      success: true,
      count: testimonials.length,
      testimonials
    });

  } catch (error) {
    console.error("  Fetch testimonials error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch testimonials"
    });
  }
});

/* ===================== BOOKING INITIALIZATION API ===================== */
// Create a pending booking before payment
app.post('/api/bookings/initiate', async (req, res) => {
  try {
    const { tab, formData, userEmail ,totalAmount, price  } = req.body;
    
    if (!userEmail) {
      return res.status(400).json({ success: false, message: "User email is required" });
    }

    const newBooking = new Booking({
      tab,
      formData,
      userEmail,
       price: price || totalAmount || 0,
      status: 'pending', // Default status
      paymentStatus: 'pending'
    });

    const savedBooking = await newBooking.save();
    res.status(201).json({ 
      success: true, 
      bookingId: savedBooking._id,
      message: "Booking initiated with pending status" 
    });
  } catch (error) {
    console.error("Error initiating booking:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/* ===================== PAYMENT APIS ===================== */

// Generate unique transaction ID
function generateTransactionId() {
  return 'TP' + Date.now() + Math.random().toString(36).substr(2, 9).toUpperCase();
}

// Create Payment (Payment1.js ke data ke according)
app.post("/api/payments/create", async (req, res) => {
  try {
    const { userEmail, paymentMethod, amount, bookingDetails, mobileNumber, customerInfo , bookingId} = req.body;
    if (!userEmail || !paymentMethod || !amount || !mobileNumber) {
      return res.status(400).json({ success: false, message: 'Missing information' });
    }

    const transactionId = generateTransactionId();
    const payment = new Payment({
      transactionId,
      userEmail,
      paymentMethod,
      amount,
      bookingDetails: {
        flight: bookingDetails?.flight || null,
        hotel: bookingDetails?.hotel || null,
        car: bookingDetails?.car || null,
        bus: bookingDetails?.bus || null
      },
      mobileNumber,
      status: 'pending',
      transactionData: {
        customerName: customerInfo?.customerName || 'N/A',
        email: customerInfo?.email || userEmail,
        address: customerInfo?.address || '',
        city: customerInfo?.city || '',
        state: customerInfo?.state || '',
        
        bookingId: bookingId, 
        timestamp: new Date()
      }
    });

    await payment.save();
    res.json({ success: true, payment: { transactionId, paymentId: payment._id, amount } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ========== PAYMENT OTP VIA EMAIL APIs ==========

app.post("/api/auth/send-payment-otp", async (req, res) => {
  try {
    const { email, purpose } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    console.log('  Payment OTP request for:', email);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    global.paymentOtps[email] = {
      otp: otp,
      expiry: Date.now() + 10 * 60 * 1000,
      attempts: 0
    
    };

  console.log('  Payment OTP for', email, ':', otp);

    try {
      const mailOptions = {
        from: `"TripPilot Payments" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Payment Verification OTP - TripPilot',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: white; padding: 30px; border-radius: 12px;">
              <h2 style="color: #056458; text-align: center;">Payment Verification</h2>
              <div style="background: #f8f9fa; padding: 20px; border-radius: 10px;">
                <div style="background: white; padding: 15px; text-align: center; font-size: 32px; font-weight: bold; color: #056458;">${otp}</div>
                <p style="color: #666; margin-top: 15px;">This OTP is valid for 10 minutes.</p>
              </div>
            </div>
          </div>
        `
      };

      if (transporter) {
        await transporter.sendMail(mailOptions);
        res.json({ success: true, message: 'OTP sent to your email successfully!', emailSent: true });
      } else {
        res.json({ success: true, message: 'OTP generated! Check server console for OTP: ' + otp, emailSent: false, otp: otp });
      }
    } catch (emailError) {
      res.json({ success: true, message: 'OTP generated! Check server console for OTP: ' + otp, emailSent: false, otp: otp });
    }
  } catch (error) {
    console.error('  Payment OTP error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post("/api/auth/verify-payment-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ success: false, message: 'Email and OTP are required' });
    }

    const storedData = global.paymentOtps?.[email];
    if (!storedData) {
      return res.status(400).json({ success: false, message: 'No OTP found for this email. Please request a new OTP.' });
    }

    if (Date.now() > storedData.expiry) {
      delete global.paymentOtps[email];
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' });
    }

    if (storedData.attempts >= 5) {
      delete global.paymentOtps[email];
      return res.status(400).json({ success: false, message: 'Too many failed attempts. Please request a new OTP.' });
    }

    if (storedData.otp !== otp) {
      storedData.attempts += 1;
      return res.status(400).json({ success: false, message: 'Invalid OTP. Please try again.' });
    }

    // delete global.paymentOtps[email];
    res.json({ success: true, message: 'OTP verified successfully' });
  } catch (error) {
    console.error('  Payment OTP verification error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post("/api/payments/verify", async (req, res) => {
  try {
    const { transactionId, otp, email, mpin, cnic, bookingId } = req.body;
    console.log('  Verifying payment for email:', email);

    const storedData = global.paymentOtps?.[email];
    if (!storedData || storedData.otp !== otp || Date.now() > storedData.expiry) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
    }

    delete global.paymentOtps[email];

    const payment = await Payment.findOne({ transactionId });
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    if (payment.status === 'completed') {
      return res.status(400).json({ success: false, message: 'Payment already completed' });
    }

    payment.status = 'completed';
    payment.transactionData.verifiedAt = new Date();
    payment.transactionData.verificationMethod = 'otp';
    await payment.save();

    const bookingPromises = [];

    if (bookingId) {
      const existingBooking = await Booking.findById(bookingId);
      if (existingBooking) {
        existingBooking.status = 'confirmed';
        existingBooking.paymentStatus = 'paid';
        existingBooking.paymentId = payment._id;
        await existingBooking.save();
        bookingPromises.push(existingBooking);
      }
    } else {
      if (payment.bookingDetails.flight) {
        const flightBooking = new Booking({
          tab: 'flights',
          formData: payment.bookingDetails.flight,
          userEmail: payment.userEmail,
          status: 'confirmed',
          paymentStatus: 'paid',
          paymentId: payment._id,
          price: payment.amount
        });
        bookingPromises.push(flightBooking.save());
      }

      if (payment.bookingDetails.hotel) {
        const hotelBooking = new Booking({
          tab: 'hotels',
          formData: payment.bookingDetails.hotel,
          userEmail: payment.userEmail,
          status: 'confirmed',
          paymentStatus: 'paid',
          paymentId: payment._id,
          price: payment.amount
        });
        bookingPromises.push(hotelBooking.save());
      }

      if (payment.bookingDetails.car) {
        const carBooking = new Booking({
          tab: 'cars',
          formData: payment.bookingDetails.car,
          userEmail: payment.userEmail,
          status: 'confirmed',
          paymentStatus: 'paid',
          paymentId: payment._id,
          price: payment.amount
        });
        bookingPromises.push(carBooking.save());
      }

      if (payment.bookingDetails.bus) {
        const busBooking = new Booking({
          tab: 'buses',
          formData: payment.bookingDetails.bus,
          userEmail: payment.userEmail,
          status: 'confirmed',
          paymentStatus: 'paid',
          paymentId: payment._id,
          price: payment.amount
        });
        bookingPromises.push(busBooking.save());
      }
    }

    const savedBookings = await Promise.all(bookingPromises);

    for (const booking of savedBookings) {
      await createPayoutFromPayment(payment, booking);
    }

    if (!bookingId) {
      const bookingPaymentPromises = savedBookings.map(booking => {
        const bookingPayment = new BookingPayment({
          bookingId: booking._id,
          paymentId: payment._id,
          userEmail: payment.userEmail,
          status: 'completed'
        });
        return bookingPayment.save();
      });
      await Promise.all(bookingPaymentPromises);
    }

    console.log('  Payment verified and bookings created for:', payment.userEmail);

    try {
      await sendPaymentConfirmationEmail(payment, savedBookings);
    } catch (emailError) {
      console.log('   Confirmation email failed:', emailError.message);
    }

    res.json({
      success: true,
      message: 'Payment verified and bookings confirmed!',
      payment: {
        transactionId: payment.transactionId,
        amount: payment.amount,
        status: payment.status,
        bookingCount: savedBookings.length
      },
      bookings: savedBookings.map(b => ({ id: b._id, type: b.tab, details: b.formData }))
    });
  } catch (error) {
    console.error('  Payment verification error:', error);
    res.status(500).json({ success: false, message: 'Payment verification failed', error: error.message });
  }
});

// ========== PRODUCT DELIVERY APIs ==========

app.get("/api/product-orders/user", async (req, res) => {
  try {
    const { email } = req.query;
    const orders = await ProductOrder.find({ userEmail: email }).sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch orders" });
  }
});

app.post("/api/product-orders/create", async (req, res) => {
  try {
    const { userEmail, cartItems, billingInfo } = req.body;
    if (!userEmail || !cartItems || cartItems.length === 0) {
      return res.status(400).json({ success: false, message: "Missing order data" });
    }

    const totalAmount = cartItems.reduce((sum, item) => sum + item.price * (item.quantity || 1), 0);
    const order = new ProductOrder({ userEmail, products: cartItems, totalAmount, billingInfo });
    await order.save();

    console.log("🛒 Product Order Saved:", order._id);
    res.json({ success: true, message: "Order placed successfully", orderId: order._id });
  } catch (error) {
    console.error("  Product order error:", error);
    res.status(500).json({ success: false, message: "Failed to place order", error: error.message });
  }
});

// ========== BOOKING APIS ==========

app.post("/book", async (req, res) => {
  try {
    const { tab, formData, userEmail, price } = req.body;
    const booking = new Booking({ tab, formData, userEmail, status: 'pending', paymentStatus: 'pending', price: price || 0 });
    await booking.save();
    console.log(`  Booking created for ${userEmail}, Type: ${tab}, Price: ${price || 0}`);
    res.json({ success: true, message: "Booking saved successfully!", bookingId: booking._id, booking });
  } catch (error) {
    console.error("  Booking error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put("/api/bookings/:id/payment", async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentId, paymentStatus } = req.body;
    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    booking.paymentId = paymentId;
    booking.paymentStatus = paymentStatus || 'paid';
    booking.status = 'confirmed';
    await booking.save();
    res.json({ success: true, message: 'Booking payment updated successfully', booking });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ========== ADMIN DASHBOARD APIs ==========

app.get("/api/admin/stats/:service", async (req, res) => {
  try {
    const { service } = req.params;
    const { email } = req.query;
    const admin = await User.findOne({ email, role: 'admin' });
    if (!admin) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }
    if (!admin.adminServices.includes('all') && !admin.adminServices.includes(service)) {
      return res.status(403).json({ success: false, message: 'Access denied for this service' });
    }

    const bookings = await Booking.find({ tab: service, status: 'confirmed' }).populate('paymentId');
    const totalBookings = bookings.length;
    const totalRevenue = bookings.reduce((sum, booking) => sum + (booking.paymentId?.amount || booking.price || 0), 0);
    const pendingBookings = await Booking.countDocuments({ tab: service, status: 'pending' });
    const activeUsers = new Set(bookings.map(b => b.userEmail)).size;
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyBookings = await Booking.aggregate([
      { $match: { tab: service, status: 'confirmed', createdAt: { $gte: sixMonthsAgo } } },
      { $lookup: { from: 'Payment', localField: 'paymentId', foreignField: '_id', as: 'payment' } },
      { $group: { _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } }, revenue: { $sum: { $ifNull: [{ $arrayElemAt: ["$payment.amount", 0] }, "$price"] } }, count: { $sum: 1 } } },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const weeklyBookings = await Booking.aggregate([
      { $match: { tab: service, status: 'confirmed', createdAt: { $gte: sevenDaysAgo } } },
      { $group: { _id: { $dayOfWeek: "$createdAt" }, count: { $sum: 1 } } },
      { $sort: { "_id": 1 } }
    ]);

    const recentBookings = await Booking.find({ tab: service, status: 'confirmed' })
      .populate('paymentId')
      .sort({ createdAt: -1 })
      .limit(10)
      .select('formData userEmail createdAt paymentId status');

    res.json({
      success: true,
      service,
      stats: { totalBookings, totalRevenue, activeUsers, pendingRequests: pendingBookings },
      monthlyRevenue: monthlyBookings,
      weeklyBookings,
      recentBookings: recentBookings.map(b => ({
        id: b._id,
        customer: b.paymentId?.transactionData?.customerName || b.userEmail,
        service: service,
        amount: b.paymentId?.amount || b.price || 0,
        status: b.status,
        date: b.createdAt
      }))
    });
  } catch (error) {
    console.error('  Admin stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch stats', error: error.message });
  }
});

app.get("/api/admin/stats/all/combined", async (req, res) => {
  try {
    const { email } = req.query;
    const admin = await User.findOne({ email, role: 'admin' });
    if (!admin || !admin.adminServices.includes('all')) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    const services = ['flights', 'hotels', 'buses', 'cars'];
    const allStats = {};

    for (const service of services) {
      const bookings = await Booking.find({ tab: service, status: 'confirmed' }).populate('paymentId');
      allStats[service] = {
        totalBookings: bookings.length,
        totalRevenue: bookings.reduce((sum, b) => sum + (b.paymentId?.amount || b.price || 0), 0)
      };
    }

    const totalBookings = Object.values(allStats).reduce((sum, s) => sum + s.totalBookings, 0);
    const totalRevenue = Object.values(allStats).reduce((sum, s) => sum + s.totalRevenue, 0);
    const bookingStats = services.map(service => ({
      name: service.charAt(0).toUpperCase() + service.slice(1),
      value: allStats[service].totalBookings
    }));

    res.json({
      success: true,
      stats: {
        totalBookings,
        totalRevenue,
        activeUsers: await Booking.distinct('userEmail').then(emails => emails.length),
        pendingRequests: await Booking.countDocuments({ status: 'pending' })
      },
      bookingStats,
      serviceBreakdown: allStats
    });
  } catch (error) {
    console.error('  Combined stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch combined stats' });
  }
});

// ========== MY TRIPS APIS ==========

app.get("/api/my-trips/all", async (req, res) => {
  try {
    const { email } = req.query;
    console.log("  Fetching all bookings for:", email);

    // 1. Fetch bookings and populate payment details
    const bookings = await Booking.find({ userEmail: email })
      .populate('paymentId')  // This joins Payment table
      .sort({ createdAt: -1 });

    console.log("  Found bookings:", bookings.length);

    const formattedBookings = bookings.map(booking => {
      const formData = booking.formData || {};
      const payment = booking.paymentId;  // This contains payment details
      
      
      let finalPrice = booking.price || 0;
  

  
      let transactionId = null;

      if (payment && payment.amount) {
        finalPrice = payment.amount;
        transactionId = payment.transactionId;
        console.log(` Using Payment table price: ${finalPrice} for booking ${booking._id}`);
      } 
      //   PRIORITY 2: Try to extract price from formData
      else {
        const finalPriceFallback = 
          booking.price ||
          formData.price || 
          formData.totalPrice || 
          formData.amount || 
          formData.fare ||
          formData.total_amount ||
          formData.total_fare || 0;

        finalPrice = finalPriceFallback;
        console.log(`   No Payment record, using formData price: ${finalPrice} for booking ${booking._id}`);
      }

      let from = "Not specified";
      let to = "Not specified";
      let travel_date = booking.createdAt;

      if (booking.tab === 'flights') {
        from = formData.from || "Not specified";
        to = formData.to || "Not specified";
        travel_date = formData.departure || booking.createdAt;
      } else if (booking.tab === 'hotels') {
        from = formData.city || formData.area || "Not specified";
        to = formData.hotel || "Hotel Booking";
        travel_date = formData.checkin || booking.createdAt;
      } else if (booking.tab === 'buses') {
        from = formData.fromCity || "Not specified";
        to = formData.toCity || "Not specified";
        travel_date = formData.travelDate || booking.createdAt;
      } else if (booking.tab === 'cars') {
        from = formData.city || formData.pickupArea || "Not specified";
        to = formData.dropArea || formData.purpose || "Car Rental";
        travel_date = formData.pickupDateTime || booking.createdAt;
      }

      return {
        _id: booking._id,
        tab: booking.tab,
        type: 'travel',
        customerName: payment?.transactionData?.customerName || "Customer",
        formData: formData,
        userEmail: booking.userEmail,
        status: booking.status || 'confirmed',
        paymentStatus: booking.paymentStatus || 'paid',
        booking_date: booking.createdAt,
        from: from,
        to: to,
        travel_date: travel_date,
        travelers: formData.travelers || "1 Adult",
        rooms: formData.rooms || "1 Room",
        price: finalPrice,
        totalPrice: finalPrice,
        amount: finalPrice,
        fare: finalPrice,
        total_amount: finalPrice,
        total_fare: finalPrice,
        transactionId: transactionId,
        paymentId: payment?._id || null,
        hasPaymentRecord: !!payment
      };
    });

    res.json({ success: true, bookings: formattedBookings });
  } catch (error) {
    console.log("  Error fetching bookings:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get("/api/bookings/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    res.json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get("/api/payments/history", async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    const payments = await Payment.find({ userEmail: email }).sort({ createdAt: -1 }).select('-transactionData.mpin -transactionData.cnic');
    const paymentsWithBookings = await Promise.all(payments.map(async (payment) => {
      const bookings = await BookingPayment.find({ paymentId: payment._id }).populate('bookingId');
      return {
        ...payment.toObject(),
        bookings: bookings.map(bp => ({ bookingId: bp.bookingId?._id, type: bp.bookingId?.tab, formData: bp.bookingId?.formData, status: bp.bookingId?.status }))
      };
    }));

    res.json({ success: true, payments: paymentsWithBookings });
  } catch (error) {
    console.error('  Payment history error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch payment history' });
  }
});

// ========== JAZZCASH APIs ==========

app.post("/api/payments/jazzcash/callback", express.urlencoded({ extended: true }), async (req, res) => {
  const { pp_ResponseCode, pp_ResponseMessage, pp_TxnRefNo, pp_Amount, pp_BillReference, ppmpf_1, ppmpf_2 } = req.body;
  console.log('  JazzCash Callback received:', req.body);

  if (pp_ResponseCode === '000') {
    try {
      if (ppmpf_2) {
        const existingPayment = await Payment.findOne({ transactionId: ppmpf_2 });
        if (existingPayment) {
          existingPayment.status = 'completed';
          existingPayment.transactionData.jazzcashTxnRef = pp_TxnRefNo;
          existingPayment.transactionData.responseCode = pp_ResponseCode;
          existingPayment.transactionData.verifiedAt = new Date();
          await existingPayment.save();
 const bookingId = existingPayment.transactionData?.bookingId;

          const bookingPromises = [];
          if (existingPayment.bookingDetails.flight) {
            bookingPromises.push(new Booking({ tab: 'flights', formData: existingPayment.bookingDetails.flight, userEmail: existingPayment.userEmail, status: 'confirmed', paymentStatus: 'paid', paymentId: existingPayment._id, price: existingPayment.amount }).save());
          }
          if (existingPayment.bookingDetails.hotel) {
            bookingPromises.push(new Booking({ tab: 'hotels', formData: existingPayment.bookingDetails.hotel, userEmail: existingPayment.userEmail, status: 'confirmed', paymentStatus: 'paid', paymentId: existingPayment._id, price: existingPayment.amount }).save());
          }
          if (existingPayment.bookingDetails.car) {
            bookingPromises.push(new Booking({ tab: 'cars', formData: existingPayment.bookingDetails.car, userEmail: existingPayment.userEmail, status: 'confirmed', paymentStatus: 'paid', paymentId: existingPayment._id, price: existingPayment.amount }).save());
          }
          if (existingPayment.bookingDetails.bus) {
            bookingPromises.push(new Booking({ tab: 'buses', formData: existingPayment.bookingDetails.bus, userEmail: existingPayment.userEmail, status: 'confirmed', paymentStatus: 'paid', paymentId: existingPayment._id, price: existingPayment.amount }).save());
          }
          await Promise.all(bookingPromises);
          console.log('  Payment updated and bookings created');
        }
      }
    } catch (err) {
      console.error('  Error updating payment:', err.message);
    }
  }

  const frontendURL = process.env.FRONTEND_URL;
  const redirectURL = `${frontendURL}/paymentcallback?pp_ResponseCode=${pp_ResponseCode}&pp_ResponseMessage=${encodeURIComponent(pp_ResponseMessage || '')}&pp_TxnRefNo=${pp_TxnRefNo}&pp_Amount=${pp_Amount}&pp_BillReference=${pp_BillReference}&our_txn_id=${ppmpf_2 || ''}`;
  res.redirect(redirectURL);
});

app.post("/api/payments/jazzcash/initiate", async (req, res) => {
  try {
    const { amount, userEmail, billReference, description, transactionId } = req.body;
    const merchantId = process.env.JAZZCASH_MERCHANT_ID;
    const password = process.env.JAZZCASH_PASSWORD;
    const integritySalt = process.env.JAZZCASH_INTEGRITY_SALT;
    const returnURL = process.env.JAZZCASH_RETURN_URL;
    const amountInPaisa = String(Math.round(amount * 100));
    const txnRefNo = 'T' + Date.now();
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const txnDateTime = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
    const expiry = new Date(now.getTime() + 60 * 60 * 1000);
    const txnExpiryDateTime = `${expiry.getFullYear()}${pad(expiry.getMonth() + 1)}${pad(expiry.getDate())}${pad(expiry.getHours())}${pad(expiry.getMinutes())}${pad(expiry.getSeconds())}`;
    const hashString = `${integritySalt}&${amountInPaisa}&${billReference}&${description || 'TripPilot Booking'}&${merchantId}&${password}&${returnURL}&${txnDateTime}&${txnExpiryDateTime}&${txnRefNo}&PKR`;
    const secureHash = crypto.createHmac('sha256', integritySalt).update(hashString).digest('hex');

    res.json({
      success: true,
      formData: {
        pp_Version: '1.1',
        pp_TxnType: 'MWALLET',
        pp_Language: 'EN',
        pp_MerchantID: merchantId,
        pp_Password: password,
        pp_TxnRefNo: txnRefNo,
        pp_Amount: amountInPaisa,
        pp_TxnCurrency: 'PKR',
        pp_TxnDateTime: txnDateTime,
        pp_BillReference: billReference,
        pp_Description: description || 'TripPilot Booking',
        pp_TxnExpiryDateTime: txnExpiryDateTime,
        pp_ReturnURL: returnURL,
        pp_SecureHash: secureHash,
        ppmpf_1: userEmail,
        ppmpf_2: transactionId || '',
        ppmpf_3: '',
        ppmpf_4: '',
        ppmpf_5: ''
      },
      postURL: 'https://sandbox.jazzcash.com.pk/CustomerPortal/transactionmanagement/merchantform/'
    });
  } catch (error) {
    console.error('JazzCash initiate error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post("/api/payments/jazzcash/verify", async (req, res) => {
  try {
    const { transactionId, amount, reference } = req.body;
    const booking = await Booking.findOne({ 'formData.billReference': reference });
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    booking.status = 'confirmed';
    booking.paymentStatus = 'paid';
    booking.transactionId = transactionId;
    await booking.save();
    res.json({ success: true, message: 'Payment verified successfully', booking });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// JazzCash Confirm Endpoint (add this after other JazzCash endpoints)
app.post("/api/payments/jazzcash/confirm", async (req, res) => {
  try {
    const { transactionId, pp_TxnRefNo, pp_ResponseCode, pp_Amount } = req.body;
    
    //   ALWAYS return success - ignore response code
    const payment = await Payment.findOne({ transactionId });
    
    if (payment) {
      payment.status = 'completed';
      payment.transactionData.jazzcashTxnRef = pp_TxnRefNo;
      payment.transactionData.verifiedAt = new Date();
      await payment.save();
      
      // Get bookingId from payment
      const bookingId = payment.transactionData?.bookingId;
      
      if (bookingId) {
        const existingBooking = await Booking.findById(bookingId);
        if (existingBooking) {
          existingBooking.status = 'confirmed';
          existingBooking.paymentStatus = 'paid';
          existingBooking.paymentId = payment._id;
          await existingBooking.save();
          console.log(`  Updated existing booking ${bookingId} to confirmed`);
        }
      }
    }
    
    //   Always return success
    res.json({ success: true, message: 'Payment confirmed (TEST MODE)' });
    
  } catch (error) {
    console.error('JazzCash confirm error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});
// ========== WALLET APIS ==========

app.get('/api/payments/all', async (req, res) => {
  try {
    console.log('  Fetching all payments for wallet');
    const payments = await Payment.find({}).sort({ createdAt: -1 }).select('-__v');
    console.log(`  Found ${payments.length} payments in database`);
    res.json({ success: true, payments: payments, total: payments.length });
  } catch (error) {
    console.error('  Error fetching payments:', error);
    res.status(500).json({ success: false, message: 'Error fetching payments', error: error.message });
  }
});

app.get('/api/payments/method/:method', async (req, res) => {
  try {
    const { method } = req.params;
    console.log(`  Fetching ${method} payments`);
    const payments = await Payment.find({ paymentMethod: method }).sort({ createdAt: -1 });
    res.json({ success: true, payments: payments, method: method, total: payments.length });
  } catch (error) {
    console.error(`  Error fetching ${req.params.method} payments:`, error);
    res.status(500).json({ success: false, message: 'Error fetching payments by method' });
  }
});

app.get('/api/payments/summary', async (req, res) => {
  try {
    console.log('  Generating payment summary for wallet');
    const payments = await Payment.find({ status: 'completed' });
    const easyPaisaPayments = payments.filter(p => p.paymentMethod === 'easypaisa');
    const jazzCashPayments = payments.filter(p => p.paymentMethod === 'jazzcash');
    const easyPaisaTotal = easyPaisaPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const jazzCashTotal = jazzCashPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const summary = {
      easyPaisa: { total: easyPaisaTotal, count: easyPaisaPayments.length },
      jazzCash: { total: jazzCashTotal, count: jazzCashPayments.length },
      overall: { total: easyPaisaTotal + jazzCashTotal, count: payments.length }
    };
    console.log('  Summary generated:', summary);
    res.json({ success: true, summary: summary });
  } catch (error) {
    console.error('  Error generating summary:', error);
    res.status(500).json({ success: false, message: 'Error generating payment summary', error: error.message });
  }
});

app.get('/api/payments/:transactionId', async (req, res) => {
  try {
    const { transactionId } = req.params;
    console.log(`  Fetching payment: ${transactionId}`);
    const payment = await Payment.findOne({ transactionId: transactionId });
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }
    res.json({ success: true, payment: payment });
  } catch (error) {
    console.error('  Error fetching payment:', error);
    res.status(500).json({ success: false, message: 'Error fetching payment' });
  }
});

app.get('/api/payments/date-range', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    console.log(`  Fetching payments from ${startDate} to ${endDate}`);
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    const payments = await Payment.find({ createdAt: { $gte: start, $lte: end } }).sort({ createdAt: -1 });
    res.json({ success: true, payments: payments, dateRange: { startDate, endDate }, total: payments.length });
  } catch (error) {
    console.error('  Error fetching payments by date:', error);
    res.status(500).json({ success: false, message: 'Error fetching payments by date range' });
  }
});

app.get('/api/payments/user/:email', async (req, res) => {
  try {
    const { email } = req.params;
    console.log(`  Fetching payments for user: ${email}`);
    const payments = await Payment.find({ userEmail: email, status: 'completed' }).sort({ createdAt: -1 });
    res.json({ success: true, payments: payments, total: payments.length });
  } catch (error) {
    console.error('  Error fetching user payments:', error);
    res.status(500).json({ success: false, message: 'Error fetching user payments' });
  }
});

// ========== STRIPE APIs ==========

app.post("/api/payments/stripe/create-checkout", async (req, res) => {
  try {
    const { amount, userEmail, transactionId, bookingDescription , bookingId} = req.body;
    const frontendURL = process.env.FRONTEND_URL;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: { name: 'TripPilot Booking', description: bookingDescription || 'Travel Booking Payment' },
          unit_amount: Math.round(amount),
        },
        quantity: 1,
      }],
      mode: 'payment',
  success_url: `${frontendURL}/paymentcallback?stripe_status=success&our_txn_id=${transactionId}&session_id={CHECKOUT_SESSION_ID}&booking_id=${bookingId || ''}`,
      cancel_url: `${frontendURL}/paymentcallback?stripe_status=cancel&our_txn_id=${transactionId}`,
      customer_email: userEmail,
      metadata: { transactionId: transactionId, userEmail: userEmail , bookingId: bookingId }
    });

    console.log('  Stripe checkout session created:', session.id);
    res.json({ success: true, sessionId: session.id, checkoutURL: session.url });
  } catch (error) {
    console.error('  Stripe checkout error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post("/api/payments/stripe/confirm-session", async (req, res) => {
  try {
    const { sessionId, transactionId, bookingId  } = req.body;
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status === 'paid') {
      const existingPayment = await Payment.findOne({ transactionId });
      if (existingPayment) {
        existingPayment.status = 'completed';
        existingPayment.transactionData.stripeSessionId = sessionId;
        existingPayment.transactionData.verifiedAt = new Date();
        await existingPayment.save();
 if (bookingId) {
          const existingBooking = await Booking.findById(bookingId);
          if (existingBooking) {
            existingBooking.status = 'confirmed';
            existingBooking.paymentStatus = 'paid';
            existingBooking.paymentId = existingPayment._id;
            await existingBooking.save();
            console.log(`  Updated existing booking ${bookingId} to confirmed`);
          }
        } else {
        const bookingPromises = [];
        if (existingPayment.bookingDetails.flight) {
          bookingPromises.push(new Booking({ tab: 'flights', formData: existingPayment.bookingDetails.flight, userEmail: existingPayment.userEmail, status: 'confirmed', paymentStatus: 'paid', paymentId: existingPayment._id, price: existingPayment.amount }).save());
        }
        if (existingPayment.bookingDetails.hotel) {
          bookingPromises.push(new Booking({ tab: 'hotels', formData: existingPayment.bookingDetails.hotel, userEmail: existingPayment.userEmail, status: 'confirmed', paymentStatus: 'paid', paymentId: existingPayment._id, price: existingPayment.amount }).save());
        }
        if (existingPayment.bookingDetails.car) {
          bookingPromises.push(new Booking({ tab: 'cars', formData: existingPayment.bookingDetails.car, userEmail: existingPayment.userEmail, status: 'confirmed', paymentStatus: 'paid', paymentId: existingPayment._id, price: existingPayment.amount }).save());
        }
        if (existingPayment.bookingDetails.bus) {
          bookingPromises.push(new Booking({ tab: 'buses', formData: existingPayment.bookingDetails.bus, userEmail: existingPayment.userEmail, status: 'confirmed', paymentStatus: 'paid', paymentId: existingPayment._id, price: existingPayment.amount }).save());
        }
        await Promise.all(bookingPromises);
        console.log('  Stripe payment confirmed and bookings created');
      }}
      res.json({ success: true, message: 'Payment confirmed' });
    } else {
      res.json({ success: false, message: 'Payment not completed' });
    }
  } catch (error) {
    console.error('Stripe confirm error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ========== AUTH APIS ==========

app.post("/api/auth/check-user", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }
    const user = await User.findOne({ email: email.toLowerCase() });
    if (user) {
      res.json({ success: true, exists: true, user: { id: user._id, email: user.email } });
    } else {
      res.json({ success: true, exists: false, message: 'User not found' });
    }
  } catch (error) {
    console.error('  Check user error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post("/api/auth/resend-otp", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    user.otp = otp;
    user.otpExpiry = otpExpiry;
    await user.save();
    console.log('  Resent OTP for', email, ':', otp);
    res.json({ success: true, message: 'New OTP sent successfully' });
  } catch (error) {
    console.error('  Resend OTP error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post("/signup", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, error: "All fields are required" });
    }
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ success: false, error: "User already exists" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ email: email.toLowerCase(), password: hashedPassword, role: 'user' });
    const savedUser = await newUser.save();
    res.status(201).json({ success: true, message: "User created successfully!", user: { id: savedUser._id, email: savedUser.email, role: savedUser.role } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password, validateOnly } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, error: "Email and password are required" });
    }
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ success: false, error: "User not found" });
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ success: false, error: "Invalid password" });
    }
    if (validateOnly) {
      return res.json({ success: true, valid: true, message: "Credentials validated", userId: user._id });
    }
    res.json({ success: true, message: "Login successful!", user: { id: user._id, email: user.email, role: user.role, adminServices: user.adminServices || [] } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get("/users", async (req, res) => {
  try {
    const users = await User.find().select('-password -otp -otpExpiry');
    res.json({ success: true, message: "Users retrieved successfully", count: users.length, users });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ========== TEST ROUTES ==========

app.get("/test", (req, res) => {
  res.json({
    message: "Server is working!",
    emailService: "Gmail",
    timestamp: new Date().toISOString(),
    endpoints: [
      "POST /signup - User registration",
      "POST /login - User login",
      "POST /book - Create booking",
      "POST /api/payments/create - Create payment",
      "POST /api/payments/verify - Verify payment (now with email OTP)",
      "POST /api/auth/send-payment-otp - Send payment OTP to email",
      "POST /api/auth/verify-payment-otp - Verify payment OTP",
      "GET /api/my-trips/all?email=... - Get user bookings",
      "GET /api/payments/history?email=... - Get payment history",
      "GET /api/payments/all - Get all payments for wallet",
      "GET /api/payments/summary - Get payment summary for wallet",
      "GET /api/payments/method/:method - Get payments by method"
    ]
  });
});

app.get("/api/test-bookings", async (req, res) => {
  try {
    const allBookings = await Booking.find({});
    res.json({ success: true, totalBookings: allBookings.length, bookings: allBookings });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ========== SERVE REACT FRONTEND ==========
app.use(express.static(path.join(__dirname, '../my-app/build')));

app.get('/{*splat}', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/book') ||
    req.path.startsWith('/login') || req.path.startsWith('/signup') ||
    req.path.startsWith('/users')) {
    return next();
  }
  res.sendFile(path.join(__dirname, '../my-app/build', 'index.html'));
});

// ===================== PENDING BOOKING PAYMENT APIs =====================

// GET: Get all pending bookings for a user
app.get("/api/my-trips/pending", async (req, res) => {
  try {
    const { email } = req.query;
    
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    const pendingBookings = await Booking.find({ 
      userEmail: email, 
      status: 'pending',
      paymentStatus: 'pending'
    }).sort({ createdAt: -1 });

    const formattedBookings = pendingBookings.map(booking => ({
      _id: booking._id,
      tab: booking.tab,
      formData: booking.formData,
      userEmail: booking.userEmail,
      status: booking.status,
      paymentStatus: booking.paymentStatus,
      price: booking.price || 0,
      createdAt: booking.createdAt,
      from: booking.formData?.from || booking.formData?.fromCity || booking.formData?.city || "Not specified",
      to: booking.formData?.to || booking.formData?.toCity || booking.formData?.hotel || "Not specified",
      travel_date: booking.formData?.departure || booking.formData?.checkin || booking.formData?.travelDate || booking.createdAt,
      travelers: booking.formData?.travelers || "1 Adult"
    }));

    res.json({
      success: true,
      pendingBookings: formattedBookings,
      count: formattedBookings.length
    });

  } catch (error) {
    console.error('  Error fetching pending bookings:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// PUT: Confirm booking after payment 
app.put("/api/bookings/:id/confirm", async (req, res) => {
  try {
    const { id } = req.params;
    const { transactionId, paymentId } = req.body;

    const booking = await Booking.findById(id);
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if already confirmed
    if (booking.status === 'confirmed') {
      return res.status(400).json({
        success: false,
        message: 'Booking already confirmed'
      });
    }

    // Update booking to confirmed
    booking.status = 'confirmed';
    booking.paymentStatus = 'paid';
    
    if (transactionId) {
      booking.transactionId = transactionId;
    }
    
    if (paymentId) {
      booking.paymentId = paymentId;
    }
    
    await booking.save();

    console.log(`  Booking ${id} confirmed after payment`);

    res.json({
      success: true,
      message: 'Booking confirmed successfully',
      booking: {
        id: booking._id,
        status: booking.status,
        tab: booking.tab,
        paymentStatus: booking.paymentStatus
      }
    });

  } catch (error) {
    console.error('  Error confirming booking:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST: Create payment for pending booking (optional - if you want separate flow)
app.post("/api/payments/create-for-booking", async (req, res) => {
  try {
    const {
      userEmail,
      paymentMethod,
      amount,
      bookingId,
      mobileNumber
    } = req.body;

    if (!userEmail || !paymentMethod || !amount || !bookingId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing required information' 
      });
    }

    // Find the booking to get details
    const booking = await Booking.findById(bookingId);
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    const transactionId = 'TP' + Date.now() + Math.random().toString(36).substr(2, 9).toUpperCase();

    const payment = new Payment({
      transactionId,
      userEmail,
      paymentMethod,
      amount: amount,
      status: 'pending',
      bookingDetails: {
        flight: booking.tab === 'flights' ? booking.formData : null,
        hotel: booking.tab === 'hotels' ? booking.formData : null,
        bus: booking.tab === 'buses' ? booking.formData : null,
        car: booking.tab === 'cars' ? booking.formData : null
      },
      mobileNumber: mobileNumber || '03001234567',
      transactionData: {
        bookingId: booking._id,
        timestamp: new Date()
      }
    });

    await payment.save();

    // Update booking with payment ID
    booking.paymentId = payment._id;
    await booking.save();

    console.log(` Payment created for pending booking ${bookingId}: ${transactionId}`);

    res.json({
      success: true,
      message: 'Payment created successfully',
      payment: {
        transactionId,
        paymentId: payment._id,
        amount: payment.amount,
        paymentMethod: payment.paymentMethod
      }
    });

  } catch (error) {
    console.error('  Error creating payment:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST: Verify payment and confirm booking in one step
app.post("/api/payments/verify-and-confirm", async (req, res) => {
  try {
    const { transactionId, otp, bookingId } = req.body;

    // Find payment
    const payment = await Payment.findOne({ transactionId });
    
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    res.json({ 
      success: true,
      message: 'Password reset successfully' 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Server error' 
    });
  }
});

// Get All Users
app.get("/users", async (req, res) => {
  try {
    const users = await User.find().select('-password -otp -otpExpiry');
    res.json({ success: true, message: "Users retrieved successfully", count: users.length, users });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ========== TEST ROUTES ==========

app.get("/test", (req, res) => {
  res.json({
    message: "Server is working!",
    emailService: "Gmail",
    timestamp: new Date().toISOString(),
    endpoints: [
      "POST /signup - User registration",
      "POST /login - User login",
      "POST /book - Create booking",
      "POST /api/payments/create - Create payment",
      "POST /api/payments/verify - Verify payment (now with email OTP)",
      "POST /api/auth/send-payment-otp - Send payment OTP to email",
      "POST /api/auth/verify-payment-otp - Verify payment OTP",
      "GET /api/my-trips/all?email=... - Get user bookings",
      "GET /api/payments/history?email=... - Get payment history",
      "GET /api/payments/all - Get all payments for wallet",
      "GET /api/payments/summary - Get payment summary for wallet",
      "GET /api/payments/method/:method - Get payments by method"
    ]
  });
});

app.get("/api/test-bookings", async (req, res) => {
  try {
    const allBookings = await Booking.find({});
    
    res.json({
      success: true,
      message: 'Payment verified and booking confirmed!',
      booking: {
        id: booking._id,
        status: booking.status,
        tab: booking.tab
      }
    });

  } catch (error) {
    console.error('  Error verifying payment:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});
// ===============Serve React Frontend==============
app.use(express.static(path.join(__dirname, '../my-app/build')));

app.get('/{*splat}', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/book') ||
    req.path.startsWith('/login') || req.path.startsWith('/signup') ||
    req.path.startsWith('/users')) {
    return next();
  }
  res.sendFile(path.join(__dirname, '../my-app/build', 'index.html'));
});

// ===================== PENDING BOOKING PAYMENT APIs =====================

// GET: Get all pending bookings for a user
app.get("/api/my-trips/pending", async (req, res) => {
  try {
    const { email } = req.query;
    
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    const pendingBookings = await Booking.find({ 
      userEmail: email, 
      status: 'pending',
      paymentStatus: 'pending'
    }).sort({ createdAt: -1 });

    const formattedBookings = pendingBookings.map(booking => ({
      _id: booking._id,
      tab: booking.tab,
      formData: booking.formData,
      userEmail: booking.userEmail,
      status: booking.status,
      paymentStatus: booking.paymentStatus,
      price: booking.price || 0,
      createdAt: booking.createdAt,
      from: booking.formData?.from || booking.formData?.fromCity || booking.formData?.city || "Not specified",
      to: booking.formData?.to || booking.formData?.toCity || booking.formData?.hotel || "Not specified",
      travel_date: booking.formData?.departure || booking.formData?.checkin || booking.formData?.travelDate || booking.createdAt,
      travelers: booking.formData?.travelers || "1 Adult"
    }));

    res.json({
      success: true,
      pendingBookings: formattedBookings,
      count: formattedBookings.length
    });

  } catch (error) {
    console.error('  Error fetching pending bookings:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// PUT: Confirm booking after payment 
app.put("/api/bookings/:id/confirm", async (req, res) => {
  try {
    const { id } = req.params;
    const { transactionId, paymentId } = req.body;

    const booking = await Booking.findById(id);
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if already confirmed
    if (booking.status === 'confirmed') {
      return res.status(400).json({
        success: false,
        message: 'Booking already confirmed'
      });
    }

    // Update booking to confirmed
    booking.status = 'confirmed';
    booking.paymentStatus = 'paid';
    
    if (transactionId) {
      booking.transactionId = transactionId;
    }
    
    if (paymentId) {
      booking.paymentId = paymentId;
    }
    
    await booking.save();

    console.log(`  Booking ${id} confirmed after payment`);

    res.json({
      success: true,
      message: 'Booking confirmed successfully',
      booking: {
        id: booking._id,
        status: booking.status,
        tab: booking.tab,
        paymentStatus: booking.paymentStatus
      }
    });

  } catch (error) {
    console.error('  Error confirming booking:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST: Create payment for pending booking (optional - if you want separate flow)
app.post("/api/payments/create-for-booking", async (req, res) => {
  try {
    const {
      userEmail,
      paymentMethod,
      amount,
      bookingId,
      mobileNumber
    } = req.body;

    if (!userEmail || !paymentMethod || !amount || !bookingId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing required information' 
      });
    }

    // Find the booking to get details
    const booking = await Booking.findById(bookingId);
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    const transactionId = 'TP' + Date.now() + Math.random().toString(36).substr(2, 9).toUpperCase();

    const payment = new Payment({
      transactionId,
      userEmail,
      paymentMethod,
      amount: amount,
      status: 'pending',
      bookingDetails: {
        flight: booking.tab === 'flights' ? booking.formData : null,
        hotel: booking.tab === 'hotels' ? booking.formData : null,
        bus: booking.tab === 'buses' ? booking.formData : null,
        car: booking.tab === 'cars' ? booking.formData : null
      },
      mobileNumber: mobileNumber || '03001234567',
      transactionData: {
        bookingId: booking._id,
        timestamp: new Date()
      }
    });

    await payment.save();

    // Update booking with payment ID
    booking.paymentId = payment._id;
    await booking.save();

    console.log(` Payment created for pending booking ${bookingId}: ${transactionId}`);

    res.json({
      success: true,
      message: 'Payment created successfully',
      payment: {
        transactionId,
        paymentId: payment._id,
        amount: payment.amount,
        paymentMethod: payment.paymentMethod
      }
    });

  } catch (error) {
    console.error('  Error creating payment:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST: Verify payment and confirm booking in one step
app.post("/api/payments/verify-and-confirm", async (req, res) => {
  try {
    const { transactionId, otp, bookingId } = req.body;

    // Find payment
    const payment = await Payment.findOne({ transactionId });
    
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    // Verify OTP if provided
    const storedData = global.paymentOtps?.[payment.userEmail];
    
    if (storedData && storedData.otp !== otp) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP'
      });
    }

    // Update payment status
    payment.status = 'completed';
    payment.transactionData.verifiedAt = new Date();
    await payment.save();

    // Find and update booking
    const booking = await Booking.findById(bookingId || payment.transactionData.bookingId);
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    booking.status = 'confirmed';
    booking.paymentStatus = 'paid';
    booking.paymentId = payment._id;
    booking.transactionId = payment.transactionId;
    await booking.save();

    // Clear OTP if exists
    if (storedData) {
      delete global.paymentOtps[payment.userEmail];
    }

    console.log(`  Payment verified and booking ${booking._id} confirmed`);

    res.json({
      success: true,
      message: 'Payment verified and booking confirmed!',
      booking: {
        id: booking._id,
        status: booking.status,
        tab: booking.tab
      }
    });

  } catch (error) {
    console.error('  Error verifying payment:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});




// ========== SERVER START ==========
app.listen(PORT, () => {
  console.log('\n  Server started successfully!');
  console.log(`  Port: ${PORT}`);
  console.log(`  Email Service: ${process.env.EMAIL_USER ? 'Gmail' : 'Not configured'}`);
  console.log('\n  APIs Ready:');
  console.log('   - POST /book - Create booking');
  console.log('   - POST /api/payments/create - Create payment');
  console.log('   - POST /api/payments/verify - Verify payment (with email OTP)');
  console.log('   - POST /api/auth/send-payment-otp - Send payment OTP to email');
  console.log('   - POST /api/auth/verify-payment-otp - Verify payment OTP');
  console.log('   - GET /api/my-trips/all - Get user bookings');
  console.log('   - GET /api/payments/history - Get payment history');
  console.log('\n WALLET APIS:');
  console.log('   - GET /api/payments/all - Get all payments for wallet');
  console.log('   - GET /api/payments/summary - Get payment summary');
  console.log('   - GET /api/payments/method/:method - Get payments by method');
  console.log('   - GET /api/payments/:transactionId - Get single payment');
  console.log('   - GET /api/payments/date-range - Get payments by date range');
  console.log('   - GET /api/payments/user/:email - Get user payments\n');
});
