import axios from 'axios';
import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import './payment.css';

const stripePromise = loadStripe('pk_test_your_publishable_key');

const TravelPaymentApp = () => {

  const location = useLocation();
  const navigate = useNavigate();
  const otpInputRef = useRef(null);
  
  const [stripeClientSecret, setStripeClientSecret] = useState('');
  const [stripePaymentIntentId, setStripePaymentIntentId] = useState('');
  const [pendingBookingId, setPendingBookingId] = useState(null);

  const baseURL = window.location.hostname === "localhost" 
      ? "http://localhost:5000" 
      : "";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [selectedMethod, setSelectedMethod] = useState('jazzcash');
  
  const [formData, setFormData] = useState({
    jazzcashAccount: '03XX XXXXXXX',
    jazzcashPin: '',
    jazzcashCnic: 'XXXXX-XXXXXXX-X',
    customerName: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    email: '',
    phone: '03XX XXXXXXX',
    agreeTerms: true
  });

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [remainingTime, setRemainingTime] = useState(0);
  const [transactionId, setTransactionId] = useState('');
  const [isCreatingPayment, setIsCreatingPayment] = useState(false);
  const [isOtpValid, setIsOtpValid] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [autoSubmitAttempted, setAutoSubmitAttempted] = useState(false);

  // Booking data - Make sure this has all fields
  const [bookingDetails, setBookingDetails] = useState({
    flight: null,
    hotel: null,
    car: null,
    bus: null,
    bookingPageBooking: null,
    tab: '',
    totalAmount: 0,
    bookingDate: new Date().toISOString().split('T')[0]
  });

  const [isGroupBooking, setIsGroupBooking] = useState(false);
  const [groupBookingData, setGroupBookingData] = useState(null);

  const [priceSummary, setPriceSummary] = useState([
    { label: 'Subtotal', value: 0 },
    { label: 'Tax (16%)', value: 0 },
    { label: 'Service Charge', value: 500 },
    { label: 'Total Amount', value: 0, isTotal: true }
  ]);

  // Auto-focus OTP input when OTP is sent
  useEffect(() => {
    if (otpSent && otpInputRef.current) {
      setTimeout(() => {
        otpInputRef.current?.focus();
      }, 100);
    }
  }, [otpSent]);

  // Auto-submit when OTP becomes valid
  useEffect(() => {
    if (isOtpValid && !autoSubmitAttempted && !isProcessing) {
      setAutoSubmitAttempted(true);
      // Small delay to show success state before proceeding
      setTimeout(() => {
        // Scroll to payment button
        const payButton = document.querySelector('.pay-button');
        if (payButton) {
          payButton.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        
      }, 300);
    }
  }, [isOtpValid, autoSubmitAttempted, isProcessing]);

  // IMPORTANT: Load booking data from location state
  useEffect(() => {
    const loadBookingData = () => {
      try {
        const { state } = location;
        
        console.log("===== PAYMENT PAGE DEBUG =====");
        console.log("📍 Location state received:", state);
        console.log("📍 State type:", state?.type);
        console.log("📍 State bookingForm:", state?.bookingForm);
        console.log("==============================");
        
        if (state?.bookingId) {
          setPendingBookingId(state.bookingId);
        }
        
        // Check for Group Booking
        if (state?.groupBooking === true) {
          console.log('📋 GROUP BOOKING detected');
          setIsGroupBooking(true);
          setGroupBookingData(state);
          processGroupBookingData(state);
          
          if (state.userEmail) {
            setFormData(prev => ({
              ...prev,
              email: state.userEmail,
              customerName: state.groupName || 'Group Booking',
              phone: state.travelersList?.[0]?.phone || '03XX XXXXXXX'
            }));
          }
          return;
        }
        
        // Check for regular booking from Booking.js
        if (state && (state.type || state.bookingForm)) {
          console.log('📋 REGULAR BOOKING detected');
          console.log('📋 Type:', state.type);
          console.log('📋 Booking Form:', state.bookingForm);
          
          const totalAmount = state.calculatedTotal || state.totalPrice || state.amount || 0;
          
          // Store booking data based on type
          if (state.type === 'flights') {
            setBookingDetails(prev => ({
              ...prev,
              tab: 'flights',
              totalAmount: totalAmount,
              flight: {
                from: state.from || state.bookingForm?.from || 'N/A',
                to: state.to || state.bookingForm?.to || 'N/A',
                departure: state.departure || state.bookingForm?.departure || 'N/A',
                returnDate: state.return || state.bookingForm?.return || 'One-way',
                travelers: state.travelers || state.bookingForm?.travelers || '1 Adult',
                airlines: 'Pakistan Airlines',
                flightClass: 'Economy',
                price: totalAmount
              }
            }));
          } 
          else if (state.type === 'hotels') {
            setBookingDetails(prev => ({
              ...prev,
              tab: 'hotels',
              totalAmount: totalAmount,
              hotel: {
                name: state.hotel || state.bookingForm?.hotel || 'Hotel Selection',
                city: state.city || state.bookingForm?.city || 'N/A',
                area: state.area || state.bookingForm?.area || 'N/A',
                checkin: state.checkin || state.bookingForm?.checkin || 'N/A',
                checkout: state.checkout || state.bookingForm?.checkout || 'N/A',
                rooms: state.rooms || state.bookingForm?.rooms || '1 Room',
                guests: state.travelers || state.bookingForm?.travelers || '2 Adults',
                nights: calculateNights(state.checkin || state.bookingForm?.checkin, state.checkout || state.bookingForm?.checkout),
                price: totalAmount
              }
            }));
          }
          else if (state.type === 'cars') {
            setBookingDetails(prev => ({
              ...prev,
              tab: 'cars',
              totalAmount: totalAmount,
              car: {
                city: state.city || state.bookingForm?.city || 'N/A',
                pickupArea: state.pickupArea || state.bookingForm?.pickupArea || 'N/A',
                dropArea: state.dropArea || state.bookingForm?.dropArea || 'Same as pickup',
                purpose: state.purpose || state.bookingForm?.purpose || 'Local Use',
                pickupDateTime: state.pickupDateTime || state.bookingForm?.pickupDateTime || 'N/A',
                returnDateTime: state.returnDateTime || state.bookingForm?.returnDateTime || 'Not specified',
                model: getCarModel(state.purpose || state.bookingForm?.purpose),
                days: calculateDays(state.pickupDateTime || state.bookingForm?.pickupDateTime, state.returnDateTime || state.bookingForm?.returnDateTime),
                price: totalAmount
              }
            }));
          }
          else if (state.type === 'buses') {
            setBookingDetails(prev => ({
              ...prev,
              tab: 'buses',
              totalAmount: totalAmount,
              bus: {
                fromCity: state.fromCity || state.bookingForm?.fromCity || 'N/A',
                toCity: state.toCity || state.bookingForm?.toCity || 'N/A',
                boardingPoint: state.boardingPoint || state.bookingForm?.boardingPoint || 'Main Stand',
                travelDate: state.travelDate || state.bookingForm?.travelDate || 'N/A',
                travelers: state.travelers || state.bookingForm?.travelers || '1 Adult',
                busType: 'Deluxe',
                price: totalAmount
              }
            }));
          }
          
          // Set price summary
          const subtotal = totalAmount;
          const tax = Math.round(subtotal * 0.16);
          const serviceCharge = 500;
          const total = subtotal + tax + serviceCharge;
          
          setPriceSummary([
            { label: 'Subtotal', value: subtotal },
            { label: 'Tax (16%)', value: tax },
            { label: 'Service Charge', value: serviceCharge },
            { label: 'Total Amount', value: total, isTotal: true }
          ]);
          
          // Set customer info from current user
          const currentUser = JSON.parse(localStorage.getItem('currentUser'));
          if (currentUser) {
            setFormData(prev => ({
              ...prev,
              customerName: currentUser.name || '',
              email: currentUser.email || '',
              phone: currentUser.phone || '03XX XXXXXXX'
            }));
          }
          return;
        }
        
        // Check for BookingPage
        if (state?.type && state?.item) {
          console.log('📋 BOOKING PAGE detected');
          processBookingPageData(state);
          
          if (state.bookingForm) {
            setFormData(prev => ({
              ...prev,
              email: state.bookingForm.email || '',
              customerName: state.bookingForm.fullName || '',
              phone: state.bookingForm.phone || '03XX XXXXXXX'
            }));
          }
          return;
        }
        
        // Try localStorage as fallback
        console.log('📋 Trying localStorage');
        const savedBooking = localStorage.getItem('travelBookingData');
        if (savedBooking) {
          const bookingData = JSON.parse(savedBooking);
          console.log('Booking from localStorage:', bookingData);
          processBookingData(bookingData);
        }

        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (currentUser) {
          setFormData(prev => ({
            ...prev,
            customerName: currentUser.name || '',
            email: currentUser.email || '',
            phone: currentUser.phone || '03XX XXXXXXX'
          }));
        }

      } catch (error) {
        console.error('Error loading booking data:', error);
      }
    };

    loadBookingData();
  }, [location]);

  const processBookingPageData = (state) => {
    if (!state) return;
    
    console.log('Processing BookingPage data:', state);
    const totalAmount = state.calculatedTotal || state.totalPrice || state.amount || 0;
    
    setBookingDetails(prev => ({
      ...prev,
      tab: 'bookingPage',
      totalAmount: totalAmount,
      bookingPageBooking: {
        type: state.type,
        item: state.item,
        bookingForm: state.bookingForm,
        calculatedTotal: state.calculatedTotal
      }
    }));
    
    const subtotal = totalAmount;
    const tax = Math.round(subtotal * 0.16);
    const serviceCharge = 500;
    const total = subtotal + tax + serviceCharge;
    
    setPriceSummary([
      { label: 'Subtotal', value: subtotal },
      { label: 'Tax (16%)', value: tax },
      { label: 'Service Charge', value: serviceCharge },
      { label: 'Total Amount', value: total, isTotal: true }
    ]);
  };

  const processGroupBookingData = (state) => {
    if (!state) return;
    
    const totalAmount = parseFloat(state.finalAmount) || parseFloat(state.totalCost) || parseFloat(state.amount) || 0;
    
    setBookingDetails(prev => ({
      ...prev,
      tab: state.type || 'group',
      totalAmount: totalAmount,
      group: {
        groupName: state.groupName || 'Group Booking',
        type: state.type,
        destination: state.destination,
        area: state.area,
        selectedOption: state.selectedOption,
        travelDate: state.travelDate,
        travelers: state.travelers,
        totalCost: state.totalCost,
        discount: state.discount,
        finalAmount: state.finalAmount,
        splitPayment: state.splitPayment,
        perPersonAmount: state.perPersonAmount,
        travelersList: state.travelersList || []
      }
    }));
    
    const subtotal = totalAmount;
    const tax = Math.round(subtotal * 0.16);
    const serviceCharge = 500;
    const finalTotal = subtotal + tax + serviceCharge;
    
    setPriceSummary([
      { label: 'Subtotal', value: subtotal },
      { label: 'Tax (16%)', value: tax },
      { label: 'Service Charge', value: serviceCharge },
      { label: 'Total Amount', value: finalTotal, isTotal: true }
    ]);
  };

  const processBookingData = (bookingData) => {
    if (!bookingData) return;

    const { tab, formData: bookingFormData } = bookingData;
    
    let processedDetails = {
      tab: tab || '',
      totalAmount: bookingData.totalAmount || 0,
      bookingDate: bookingData.bookingDate || new Date().toISOString().split('T')[0]
    };

    switch (tab) {
      case 'flights':
        processedDetails.flight = {
          from: bookingFormData?.from || 'N/A',
          to: bookingFormData?.to || 'N/A',
          departure: bookingFormData?.departure || 'N/A',
          returnDate: bookingFormData?.return || 'One-way',
          travelers: bookingFormData?.travelers || '1 Adult',
          airlines: 'Pakistan Airlines',
          flightClass: 'Economy',
          price: calculateFlightPrice(bookingFormData)
        };
        break;
      case 'hotels':
        processedDetails.hotel = {
          name: bookingFormData?.hotel || 'Hotel Selection',
          city: bookingFormData?.city || 'N/A',
          area: bookingFormData?.area || 'N/A',
          checkin: bookingFormData?.checkin || 'N/A',
          checkout: bookingFormData?.checkout || 'N/A',
          rooms: bookingFormData?.rooms || '1 Room',
          guests: bookingFormData?.travelers || '2 Adults',
          nights: calculateNights(bookingFormData?.checkin, bookingFormData?.checkout),
          price: calculateHotelPrice(bookingFormData)
        };
        break;
      case 'cars':
        processedDetails.car = {
          city: bookingFormData?.city || 'N/A',
          pickupArea: bookingFormData?.pickupArea || 'N/A',
          dropArea: bookingFormData?.dropArea || 'Same as pickup',
          purpose: bookingFormData?.purpose || 'Local Use',
          pickupDateTime: bookingFormData?.pickupDateTime || 'N/A',
          returnDateTime: bookingFormData?.returnDateTime || 'Not specified',
          model: getCarModel(bookingFormData?.purpose),
          days: calculateDays(bookingFormData?.pickupDateTime, bookingFormData?.returnDateTime),
          price: calculateCarPrice(bookingFormData)
        };
        break;
      case 'buses':
        processedDetails.bus = {
          fromCity: bookingFormData?.fromCity || 'N/A',
          toCity: bookingFormData?.toCity || 'N/A',
          boardingPoint: bookingFormData?.boardingPoint || 'Main Stand',
          travelDate: bookingFormData?.travelDate || 'N/A',
          travelers: bookingFormData?.travelers || '1 Adult',
          busType: 'Deluxe',
          price: calculateBusPrice(bookingFormData)
        };
        break;
      default:
        console.log('Unknown booking type:', tab);
    }

    setBookingDetails(processedDetails);
    
    const subtotal = processedDetails.totalAmount;
    const tax = Math.round(subtotal * 0.16);
    const serviceCharge = 500;
    const total = subtotal + tax + serviceCharge;
    
    setPriceSummary([
      { label: 'Subtotal', value: subtotal },
      { label: 'Tax (16%)', value: tax },
      { label: 'Service Charge', value: serviceCharge },
      { label: 'Total Amount', value: total, isTotal: true }
    ]);
  };

  const calculateFlightPrice = (data) => {
    const basePrice = 15000;
    const travelerMultiplier = parseInt(data?.travelers) || 1;
    return basePrice * travelerMultiplier;
  };

  const calculateHotelPrice = (data) => {
    const basePricePerNight = 5000;
    const nights = calculateNights(data?.checkin, data?.checkout) || 1;
    const roomMultiplier = parseInt(data?.rooms) || 1;
    return basePricePerNight * nights * roomMultiplier;
  };

  const calculateCarPrice = (data) => {
    const basePricePerDay = 3000;
    const days = calculateDays(data?.pickupDateTime, data?.returnDateTime) || 1;
    let multiplier = 1;
    if (data?.purpose === 'business') multiplier = 1.5;
    else if (data?.purpose === 'wedding') multiplier = 2;
    else if (data?.purpose === 'airport') multiplier = 1.2;
    return basePricePerDay * days * multiplier;
  };

  const calculateBusPrice = (data) => {
    const basePrice = 2000;
    const travelerMultiplier = parseInt(data?.travelers) || 1;
    return basePrice * travelerMultiplier;
  };

  const calculateNights = (checkin, checkout) => {
    if (!checkin || !checkout) return 1;
    const diffTime = new Date(checkout) - new Date(checkin);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
  };

  const calculateDays = (pickup, returnTime) => {
    if (!pickup) return 1;
    if (!returnTime) return 1;
    const diffTime = new Date(returnTime) - new Date(pickup);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
  };

  const getCarModel = (purpose) => {
    const models = {
      'local': 'Toyota Corolla',
      'business': 'Honda Civic',
      'tour': 'Toyota Fortuner',
      'wedding': 'Mercedes Benz',
      'airport': 'Toyota Camry'
    };
    return models[purpose] || 'Toyota Corolla';
  };

  const hasBookings = () => {
    if (location.state && (location.state.type || location.state.bookingForm)) {
      return true;
    }
    if (bookingDetails.flight || bookingDetails.hotel || 
        bookingDetails.car || bookingDetails.bus || 
        isGroupBooking || bookingDetails.bookingPageBooking) {
      return true;
    }
    const savedBooking = localStorage.getItem('travelBookingData');
    if (savedBooking) return true;
    return false;
  };

  useEffect(() => {
    let timer;
    if (remainingTime > 0) {
      timer = setTimeout(() => {
        setRemainingTime(remainingTime - 1);
      }, 1000);
    }
    return () => clearTimeout(timer);
  }, [remainingTime]);

  const paymentMethods = [
    { id: 'jazzcash', icon: 'fas fa-wallet', label: 'JazzCash', description: 'Pay via JazzCash Wallet' },
    { id: 'stripe', icon: 'fab fa-stripe', label: 'Credit/Debit Card', description: 'Pay via Visa, Mastercard, etc.' }
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const formatPhoneNumber = (value) => {
    const phone = value.replace(/\D/g, '');
    if (phone.length <= 11) {
      if (phone.length <= 4) return phone;
      if (phone.length <= 7) return `${phone.slice(0, 4)}-${phone.slice(4)}`;
      return `${phone.slice(0, 4)}-${phone.slice(4, 11)}`;
    }
    return value;
  };

  const handlePhoneChange = (e, field) => {
    const formatted = formatPhoneNumber(e.target.value);
    setFormData({ ...formData, [field]: formatted });
  };

  const validateOtpWithServer = async (otp) => {
    if (otp.length !== 6) return;
    setIsVerifyingOtp(true);
    setOtpError('');
    setAutoSubmitAttempted(false);
    
    try {
      const response = await axios.post(`${baseURL}/api/auth/verify-payment-otp`, {
        email: formData.email,
        otp: otp
      });
      
      if (response.data.success) {
        setIsOtpValid(true);
        setOtpError('');
        // Show success indicator
        const otpInput = document.querySelector('.otp-input');
        if (otpInput) {
          otpInput.style.borderColor = '#4CAF50';
          otpInput.style.backgroundColor = '#f0fff4';
        }
      } else {
        setIsOtpValid(false);
        setOtpError('Invalid OTP. Please try again.');
        // Show error indicator
        const otpInput = document.querySelector('.otp-input');
        if (otpInput) {
          otpInput.style.borderColor = '#f44336';
          otpInput.style.backgroundColor = '#fff5f5';
        }
        // Reset auto-submit attempt flag
        setAutoSubmitAttempted(false);
      }
    } catch (error) {
      setIsOtpValid(false);
      setOtpError('OTP verification failed. Please try again.');
      // Show error indicator
      const otpInput = document.querySelector('.otp-input');
      if (otpInput) {
        otpInput.style.borderColor = '#f44336';
        otpInput.style.backgroundColor = '#fff5f5';
      }
      setAutoSubmitAttempted(false);
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  // Handle OTP input change with auto-verification
  const handleOtpChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setOtpCode(value);
    setOtpError('');
    
    // Reset input styling
    const otpInput = document.querySelector('.otp-input');
    if (otpInput) {
      otpInput.style.borderColor = '#ddd';
      otpInput.style.backgroundColor = 'white';
    }
    
    // Auto-verify when 6 digits are entered
    if (value.length === 6) {
      validateOtpWithServer(value);
    } else {
      setIsOtpValid(false);
      setAutoSubmitAttempted(false);
    }
  };

  const sendOTP = () => {
    if (!formData.email || !formData.email.includes('@')) {
      alert('Please enter a valid email address to receive OTP.');
      return;
    }
    
    setIsProcessing(true);
    setIsOtpValid(false);
    setOtpCode('');
    setOtpError('');
    setAutoSubmitAttempted(false);
    
    // Reset OTP input styling
    const otpInput = document.querySelector('.otp-input');
    if (otpInput) {
      otpInput.style.borderColor = '#ddd';
      otpInput.style.backgroundColor = 'white';
    }
    
    axios.post(`${baseURL}/api/auth/send-payment-otp`, {
      email: formData.email,
      purpose: 'payment_verification'
    })
    .then(response => {
      setIsProcessing(false);
      if (response.data.success) {
        setOtpSent(true);
        setRemainingTime(60);
        alert(`OTP has been sent to ${formData.email}. Please enter the 6-digit code.`);
      }
    })
    .catch(error => {
      setIsProcessing(false);
      setOtpSent(true);
      setRemainingTime(60);
      alert(`Demo Mode: OTP would be sent to ${formData.email}. Enter any 6-digit code for testing.`);
    });
  };

  const resendOTP = () => {
    if (remainingTime === 0) {
      setOtpCode('');
      setIsOtpValid(false);
      setOtpError('');
      setAutoSubmitAttempted(false);
      sendOTP();
    }
  };

  // Modified payment handler with OTP validation
  const handlePayment = () => {
    if (!hasBookings()) {
      alert('Please make at least one booking to proceed.');
      return;
    }
    if (!formData.agreeTerms) {
      alert('Please accept the Terms and Conditions to proceed.');
      return;
    }
    if (!otpSent) {
      alert('Please verify your email first by sending OTP.');
      return;
    }
    if (!isOtpValid) {
      alert('Please enter and verify the 6-digit OTP code correctly.');
      return;
    }
    if (selectedMethod === 'jazzcash') {
      handleJazzCashRedirect();
      return;
    }
    if (selectedMethod === 'stripe') {
      handleStripePayment();
      return;
    }

    setIsProcessing(true);
    setIsCreatingPayment(true);

    // Your existing payment processing logic here...
    setTimeout(() => {
      setIsProcessing(false);
      setShowSuccessModal(true);
    }, 2000);
  };

  const handleStripePayment = async () => {
    if (!isOtpValid) {
      alert('Please verify OTP before proceeding with Stripe payment.');
      return;
    }
    alert('Stripe payment integration - keep your existing code');
  };

  const handleJazzCashRedirect = async () => {
    if (!isOtpValid) {
      alert('Please verify OTP before proceeding with JazzCash payment.');
      return;
    }
    alert('JazzCash redirect - keep your existing code');
  };

  const closeModal = () => {
    setShowSuccessModal(false);
    setOtpSent(false);
    setOtpCode('');
    setOtpError('');
    setIsOtpValid(false);
    setAutoSubmitAttempted(false);
    navigate('/mytrips');
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // RENDER FUNCTIONS - These will show the booking details
  const renderFlightDetails = () => {
    if (!bookingDetails.flight) return null;
    const flight = bookingDetails.flight;
    return (
      <div className="booking-item">
        <div className="payment-header">
          <h3><i className="fas fa-plane"></i> Flight Booking</h3>
          <span className="booking-type">Flight</span>
        </div>
        <div className="flight-route">
          <div className="route-details">
            <div className="city">{flight.from}</div>
            <div className="flight-arrow"><i className="fas fa-plane"></i> →</div>
            <div className="city">{flight.to}</div>
          </div>
        </div>
        <div className="booking-details">
          <div className="detail-item"><span className="detail-label">Departure:</span><span className="detail-value">{flight.departure}</span></div>
          <div className="detail-item"><span className="detail-label">Return:</span><span className="detail-value">{flight.returnDate}</span></div>
          <div className="detail-item"><span className="detail-label">Travelers:</span><span className="detail-value">{flight.travelers}</span></div>
          <div className="detail-item"><span className="detail-label">Class:</span><span className="detail-value">{flight.flightClass}</span></div>
        </div>
        <div className="price-row"><span>Flight Cost:</span><span className="detail-value">Rs {flight.price?.toLocaleString('en-PK') || '0'}</span></div>
      </div>
    );
  };

  const renderHotelDetails = () => {
    if (!bookingDetails.hotel) return null;
    const hotel = bookingDetails.hotel;
    return (
      <div className="booking-item">
        <div className="payment-header">
          <h3><i className="fas fa-hotel"></i> Hotel Reservation</h3>
          <span className="booking-type">Hotel</span>
        </div>
        <div className="hotel-name"><i className="fas fa-building"></i> {hotel.name}</div>
        <div className="booking-details">
          <div className="detail-item"><span className="detail-label">Location:</span><span className="detail-value">{hotel.city}, {hotel.area}</span></div>
          <div className="detail-item"><span className="detail-label">Check-in:</span><span className="detail-value">{hotel.checkin}</span></div>
          <div className="detail-item"><span className="detail-label">Check-out:</span><span className="detail-value">{hotel.checkout}</span></div>
          <div className="detail-item"><span className="detail-label">Nights:</span><span className="detail-value">{hotel.nights}</span></div>
          <div className="detail-item"><span className="detail-label">Rooms:</span><span className="detail-value">{hotel.rooms}</span></div>
          <div className="detail-item"><span className="detail-label">Guests:</span><span className="detail-value">{hotel.guests}</span></div>
        </div>
        <div className="price-row"><span>Hotel Cost ({hotel.nights} nights):</span><span className="detail-value">Rs {hotel.price?.toLocaleString('en-PK') || '0'}</span></div>
      </div>
    );
  };

  const renderCarDetails = () => {
    if (!bookingDetails.car) return null;
    const car = bookingDetails.car;
    return (
      <div className="booking-item">
        <div className="payment-header">
          <h3><i className="fas fa-car"></i> Car Rental</h3>
          <span className="booking-type">Car</span>
        </div>
        <div className="car-model"><i className="fas fa-car-side"></i> {car.model}</div>
        <div className="booking-details">
          <div className="detail-item"><span className="detail-label">City:</span><span className="detail-value">{car.city}</span></div>
          <div className="detail-item"><span className="detail-label">Pickup:</span><span className="detail-value">{car.pickupArea}</span></div>
          <div className="detail-item"><span className="detail-label">Drop-off:</span><span className="detail-value">{car.dropArea}</span></div>
          <div className="detail-item"><span className="detail-label">Purpose:</span><span className="detail-value">{car.purpose}</span></div>
          <div className="detail-item"><span className="detail-label">Pickup Date/Time:</span><span className="detail-value">{car.pickupDateTime}</span></div>
          <div className="detail-item"><span className="detail-label">Duration:</span><span className="detail-value">{car.days} days</span></div>
        </div>
        <div className="price-row"><span>Car Rental ({car.days} days):</span><span className="detail-value">Rs {car.price?.toLocaleString('en-PK') || '0'}</span></div>
      </div>
    );
  };

  const renderBusDetails = () => {
    if (!bookingDetails.bus) return null;
    const bus = bookingDetails.bus;
    return (
      <div className="booking-item">
        <div className="payment-header">
          <h3><i className="fas fa-bus"></i> Bus Booking</h3>
          <span className="booking-type">Bus</span>
        </div>
        <div className="bus-route">
          <div className="route-details">
            <div className="city">{bus.fromCity}</div>
            <div className="bus-arrow"><i className="fas fa-bus"></i> →</div>
            <div className="city">{bus.toCity}</div>
          </div>
        </div>
        <div className="booking-details">
          <div className="detail-item"><span className="detail-label">Boarding Point:</span><span className="detail-value">{bus.boardingPoint}</span></div>
          <div className="detail-item"><span className="detail-label">Travel Date:</span><span className="detail-value">{bus.travelDate}</span></div>
          <div className="detail-item"><span className="detail-label">Bus Type:</span><span className="detail-value">{bus.busType}</span></div>
          <div className="detail-item"><span className="detail-label">Travelers:</span><span className="detail-value">{bus.travelers}</span></div>
        </div>
        <div className="price-row"><span>Bus Cost:</span><span className="detail-value">Rs {bus.price?.toLocaleString('en-PK') || '0'}</span></div>
      </div>
    );
  };

  const renderBookingPageSummary = () => {
    if (!bookingDetails.bookingPageBooking) return null;
    const booking = bookingDetails.bookingPageBooking;
    return (
      <div className="booking-item">
        <div className="payment-header">
          <h3><i className="fas fa-calendar-check"></i> {booking.type === "package" ? "Travel Package" : booking.type === "hotel" ? "Hotel Stay" : "Destination Tour"}</h3>
          <span className="booking-type">{booking.type}</span>
        </div>
        <p><strong>{booking.item?.name}</strong> {booking.item?.location && `• ${booking.item.location}`}</p>
        <div className="booking-details">
          {booking.bookingForm?.fullName && <div className="detail-item"><span className="detail-label">Name:</span><span className="detail-value">{booking.bookingForm.fullName}</span></div>}
          {booking.bookingForm?.checkIn && <div className="detail-item"><span className="detail-label">Check-in:</span><span className="detail-value">{booking.bookingForm.checkIn}</span></div>}
          {booking.bookingForm?.checkOut && <div className="detail-item"><span className="detail-label">Check-out:</span><span className="detail-value">{booking.bookingForm.checkOut}</span></div>}
          {booking.bookingForm?.guests && <div className="detail-item"><span className="detail-label">Guests:</span><span className="detail-value">{booking.bookingForm.guests}</span></div>}
        </div>
        <div className="price-row"><span>Total Cost:</span><span className="detail-value">PKR {booking.calculatedTotal?.toLocaleString() || '0'}</span></div>
      </div>
    );
  };

  const renderGroupBookingSummary = () => {
    if (!isGroupBooking || !groupBookingData) return null;
    return (
      <div className="booking-item group-booking">
        <div className="payment-header">
          <h3><i className="fas fa-users"></i> Group Booking - {groupBookingData.groupName}</h3>
        </div>
        <div className="booking-details">
          <div className="detail-item"><span className="detail-label">Destination:</span><span className="detail-value">{groupBookingData.destination}</span></div>
          <div className="detail-item"><span className="detail-label">Travel Date:</span><span className="detail-value">{new Date(groupBookingData.travelDate).toLocaleDateString()}</span></div>
          <div className="detail-item"><span className="detail-label">Travelers:</span><span className="detail-value">{groupBookingData.travelers} People</span></div>
        </div>
        <div className="price-row"><span>Final Amount:</span><span className="detail-value">Rs {groupBookingData.finalAmount?.toLocaleString('en-PK') || '0'}</span></div>
      </div>
    );
  };

  const renderEmptyState = () => {
    return (
      <div className="empty-booking-state">
        <div className="empty-booking-content">
          <i className="fas fa-plane-departure"></i>
          <h3>No Bookings Yet</h3>
          <p>Please make your bookings first, then proceed to payment.</p>
          <button className="btn-primary" onClick={() => navigate('/booking')}>Go to Booking</button>
        </div>
      </div>
    );
  };

  return (
    <div className='travel-body'>
      <div className="travel-payment-app">
        <header className="app-header">
          <h1><i className="fas fa-globe-asia"></i> TripPilot</h1>
          <p>Complete Your Booking - Secure Mobile Payments</p>
        </header>

        <div className="payment-container">
          {/* LEFT PANEL - Booking Summary */}
          <div className="booking-summary">
            {!hasBookings() ? (
              renderEmptyState()
            ) : (
              <>
                <div className="payment-section-header">
                  <i className="fas fa-receipt"></i>
                  <h2>Your Booking Summary</h2>
                </div>

                {/* Show all booking details */}
                {renderFlightDetails()}
                {renderHotelDetails()}
                {renderCarDetails()}
                {renderBusDetails()}
                {renderBookingPageSummary()}
                {renderGroupBookingSummary()}

                {/* Price Summary */}
                <div className="price-summary">
                  <div className="price-summary-header">
                    <i className="fas fa-calculator"></i>
                    <h3>Price Breakdown</h3>
                  </div>
                  {priceSummary.map((item, index) => (
                    <div className={`price-row ${item.isTotal ? 'total' : ''}`} key={index}>
                      <span>{item.label}:</span>
                      <span>Rs {item.value.toLocaleString('en-PK')}</span>
                    </div>
                  ))}
                </div>

                <div className="payment-info">
                  <h3>Accepted Payment Methods</h3>
                  <div className="payment-logos">
                    <div className="payment-logo"><i className="fas fa-wallet"></i><span>JazzCash</span></div>
                    <div className="payment-logo"><i className="fab fa-cc-visa"></i><span>Card</span></div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* RIGHT PANEL - Payment Form */}
          <div className="payment-form">
            <div className="payment-section-header">
              <i className="fas fa-mobile-alt"></i>
              <h2>Payment Details</h2>
            </div>

            <div className="payment-methods">
              {paymentMethods.map(method => (
                <div key={method.id} className={`payment-method ${selectedMethod === method.id ? 'selected' : ''}`} onClick={() => setSelectedMethod(method.id)}>
                  <i className={method.icon}></i>
                  <p><strong>{method.label}</strong></p>
                  <small>{method.description}</small>
                </div>
              ))}
            </div>

            {selectedMethod === 'jazzcash' && (
              <div id="jazzcash-form">
                <div className="method-header">
                  <i className="fas fa-wallet"></i>
                  <div><h3>JazzCash Payment</h3><p>You will be redirected to JazzCash</p></div>
                </div>
              </div>
            )}

            {selectedMethod === 'stripe' && (
              <div id="stripe-form">
                <div className="method-header">
                  <i className="fab fa-cc-stripe"></i>
                  <div><h3>Card Payment</h3><p>Redirect to Stripe secure checkout</p></div>
                </div>
              </div>
            )}

            <div className="otp-section">
              <div className="payment-section-header">
                <i className="fas fa-envelope"></i>
                <h2>Email Verification</h2>
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" name="email" placeholder="your.email@example.com" value={formData.email} onChange={handleInputChange} />
              </div>

              {otpSent ? (
                <div className="otp-input-group">
                  <div className="otp-container">
                    <input 
                      type="text" 
                      className="otp-input" 
                      placeholder="Enter 6-digit OTP" 
                      value={otpCode} 
                      onChange={handleOtpChange}
                      maxLength="6"
                      ref={otpInputRef}
                      autoComplete="off"
                    />
                    <button 
                      className={`resend-btn ${remainingTime > 0 ? 'disabled' : ''}`} 
                      onClick={resendOTP} 
                      disabled={remainingTime > 0}
                    >
                      {remainingTime > 0 ? `Resend in ${formatTime(remainingTime)}` : 'Resend OTP'}
                    </button>
                  </div>
                  {isVerifyingOtp && (
                    <div className="otp-verifying">
                      <i className="fas fa-spinner fa-spin"></i> Verifying...
                    </div>
                  )}
                  {otpError ? (
  <div className="otp-failed">
    <i className="fas fa-times-circle"></i>  {otpError}
  </div>
) : isOtpValid && (
  <div className="otp-success">
    <i className="fas fa-check-circle"></i> OTP Verified Successfully! You can now proceed with payment.
  </div>
)}
                </div>
              ) : (
                <button className="send-otp-btn" onClick={sendOTP} disabled={isProcessing || !formData.email}>
                  <i className="fas fa-paper-plane"></i> Send OTP to Email
                </button>
              )}
            </div>

            <div className="payment-section-header">
              <h2>Customer Information</h2>
            </div>

            <div className="form-group">
              <label>Full Name</label>
              <input type="text" name="customerName" placeholder="Enter your Name" value={formData.customerName} onChange={handleInputChange} />
            </div>

            <div className="form-group">
              <label>Address</label>
              <input type="text" name="address" placeholder="Your address" value={formData.address} onChange={handleInputChange} />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>City</label>
                <input type="text" name="city" placeholder="Your city" value={formData.city} onChange={handleInputChange} />
              </div>
              <div className="form-group">
                <label>Province</label>
                <input type="text" name="state" placeholder="Your province" value={formData.state} onChange={handleInputChange} />
              </div>
            </div>

            <div className="form-group terms-group">
              <label className="checkbox-label">
                <input type="checkbox" name="agreeTerms" checked={formData.agreeTerms} onChange={handleInputChange} />
                <span>I agree to the Terms and Conditions</span>
              </label>
            </div>

            <button 
              className={`pay-button ${isProcessing ? 'processing' : ''} ${!isOtpValid && otpSent ? 'disabled' : ''}`} 
              onClick={handlePayment} 
              disabled={isProcessing || !hasBookings() || (otpSent && !isOtpValid)}
            >
              {isProcessing ? <><i className="fas fa-spinner fa-spin"></i> Processing...</> : <><i className="fas fa-lock"></i> Pay Rs {priceSummary[3].value.toLocaleString('en-PK')}</>}
            </button>
            
            {otpSent && !isOtpValid && (
              <div className="payment-warning">
                <i className="fas fa-exclamation-triangle"></i> Please verify OTP before proceeding with payment
              </div>
            )}
          </div>
        </div>

        {showSuccessModal && (
          <div className="modal-overlay" onClick={closeModal}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <i className="fas fa-check-circle"></i>
              <h2>Payment Successful!</h2>
              <p>Your booking has been confirmed.</p>
              <button className="modal-btn" onClick={() => navigate('/mytrips')}>View My Trips</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TravelPaymentApp;