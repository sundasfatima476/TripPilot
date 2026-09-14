import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./BookingPage.css";

const BookingPage = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  
  const location = useLocation();
  const navigate = useNavigate();
  const { type, item } = location.state || {};

  const [bookingForm, setBookingForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    checkIn: "",
    checkOut: "",
    guests: 1,
    roomType: "standard",
    specialRequests: "",
    paymentMethod: "later",
    address: "",
    city: "",
    state: ""
  });

  const [formErrors, setFormErrors] = useState({});
  const [bookingStep, setBookingStep] = useState(1);

  // Safely extract price from item
  const safeExtractPrice = (priceString) => {
    if (!priceString) return 0;
    try {
      const price = priceString.toString().replace(/[^0-9]/g, "");
      return parseInt(price) || 0;
    } catch (error) {
      return 0;
    }
  };

  // Get today's date in YYYY-MM-DD format
  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  // Get tomorrow's date
  const getTomorrowDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  // Function to calculate end date based on package duration
  const calculateEndDate = (startDate, durationString) => {
    if (!startDate || !durationString) return "";
    
    try {
      const start = new Date(startDate);
      let daysToAdd = 0;
      
      // Extract number of days from duration string
      // Handle formats like: "5 Days", "3 days", "2 Days 1 Night", "1 Week", "2 Weeks"
      const duration = durationString.toLowerCase();
      
      if (duration.includes("week")) {
        const weeksMatch = duration.match(/(\d+)\s*week/);
        if (weeksMatch) {
          daysToAdd = parseInt(weeksMatch[1]) * 7;
        }
      } else if (duration.includes("day")) {
        const daysMatch = duration.match(/(\d+)\s*day/);
        if (daysMatch) {
          daysToAdd = parseInt(daysMatch[1]);
        }
      } else {
        // Try to extract any number from the string
        const numberMatch = duration.match(/\d+/);
        if (numberMatch) {
          daysToAdd = parseInt(numberMatch[0]);
        }
      }
      
      // Default to 3 days if no duration found
      if (daysToAdd === 0) {
        daysToAdd = 3;
      }
      
      // Subtract 1 day because check-in day counts as day 1
      daysToAdd = Math.max(1, daysToAdd - 1);
      
      const endDate = new Date(start);
      endDate.setDate(start.getDate() + daysToAdd);
      
      return endDate.toISOString().split('T')[0];
    } catch (error) {
      console.error("Error calculating end date:", error);
      return "";
    }
  };

  // Enhanced email validation - GroupBooking.js کی طرح
  const validateEmail = (email) => {
    // Enhanced email validation - must end with proper domain
    const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
    
    // Check if email matches the pattern
    if (!emailRegex.test(email)) {
      return false;
    }
    
    // Extract domain part
    const domainPart = email.split('@')[1];
    
    // Check if domain has proper TLD (like .com, .net, .org, .edu, etc.)
    // Must have at least one dot in domain and end with letters
    const domainRegex = /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    
    return domainRegex.test(domainPart);
  };

  // Enhanced phone validation - GroupBooking.js کی طرح
  const validatePhone = (phone) => {
    // Remove all non-digit characters
    const digitsOnly = phone.replace(/\D/g, '');
    // Check if it's 11 digits and starts with 03
    return digitsOnly.length === 11 && digitsOnly.startsWith('03');
  };

  // Validate date not in past
  const validateDateNotInPast = (dateString) => {
    if (!dateString) return false;
    const inputDate = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return inputDate >= today;
  };

  // Validate check-out after check-in
  const validateCheckoutAfterCheckin = (checkin, checkout) => {
    if (!checkin || !checkout) return true;
    return new Date(checkout) > new Date(checkin);
  };

  // Format email input to prevent typing after .com - GroupBooking.js کی طرح
  const formatEmailInput = (value) => {
    // Remove any spaces
    let email = value.trim();
    
    // If email contains .com, cut off anything after it
    const comIndex = email.toLowerCase().indexOf('.com');
    if (comIndex !== -1) {
      // Keep .com and remove anything after it
      email = email.substring(0, comIndex + 4);
    }
    
    // Also check for other common TLDs
    const commonTLDs = ['.net', '.org', '.edu', '.gov', '.pk'];
    for (const tld of commonTLDs) {
      const tldIndex = email.toLowerCase().indexOf(tld);
      if (tldIndex !== -1) {
        // Keep the TLD and remove anything after it
        email = email.substring(0, tldIndex + tld.length);
        break;
      }
    }
    
    return email;
  };

  // Format phone number in Pakistani format: 0300 123 4567
  const formatPhoneInput = (value) => {
    // Remove all non-digit characters
    let digits = value.replace(/\D/g, '');
    
    // Limit to 11 digits
    digits = digits.substring(0, 11);
    
    // Format with spaces
    if (digits.length <= 4) {
      return digits;
    } else if (digits.length <= 7) {
      return `${digits.substring(0, 4)} ${digits.substring(4)}`;
    } else {
      return `${digits.substring(0, 4)} ${digits.substring(4, 7)} ${digits.substring(7)}`;
    }
  };

  // Validate all form fields
  const validateForm = () => {
    const errors = {};

    // Validate required fields
    if (!bookingForm.fullName.trim()) {
      errors.fullName = "Full name is required";
    }

    if (!bookingForm.email.trim()) {
      errors.email = "Email is required";
    } else if (!validateEmail(bookingForm.email)) {
      errors.email = "Please enter a valid email address (e.g., name@example.com, name@domain.pk)";
    }

    if (!bookingForm.phone.trim()) {
      errors.phone = "Phone number is required";
    } else if (!validatePhone(bookingForm.phone)) {
      errors.phone = "Phone number must be exactly 11 digits starting with 03 (e.g., 0300 123 4567)";
    }

    if (!bookingForm.checkIn) {
      errors.checkIn = "Check-in date is required";
    } else if (!validateDateNotInPast(bookingForm.checkIn)) {
      errors.checkIn = "Check-in date cannot be in the past";
    }

    if (!bookingForm.checkOut) {
      errors.checkOut = "Check-out date is required";
    } else if (!validateDateNotInPast(bookingForm.checkOut)) {
      errors.checkOut = "Check-out date cannot be in the past";
    } else if (!validateCheckoutAfterCheckin(bookingForm.checkIn, bookingForm.checkOut)) {
      errors.checkOut = "Check-out date must be after check-in date";
    }

    if (!bookingForm.guests || bookingForm.guests < 1) {
      errors.guests = "Please select number of guests";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Safe item to prevent undefined errors
  const safeItem = item || {
    name: "Unknown Item",
    img: "",
    price: "PKR 0",
    location: "",
    rating: "",
    duration: "",
    bestTime: "",
    description: ""
  };

  if (!item) {
    return (
      <div className="booking-container">
        <div className="booking-error">
          <h2>No Booking Details Found</h2>
          <p>Please select a package, hotel, or place to book.</p>
          <button onClick={() => navigate("/recommendations")}>
            Back to Recommendations
          </button>
        </div>
      </div>
    );
  }

  const handleEmailChange = (e) => {
    let { value } = e.target;
    
    //   GroupBooking.js کی طرح restrictions لگائیں:
    
    // 1. Sirf valid email characters allow karein
    // Allowed characters: letters, numbers, @, ., -, _
    const validValue = value.replace(/[^a-zA-Z0-9@._-]/g, '');
    
    // 2. Format email (prevent typing after .com)
    const formattedValue = formatEmailInput(validValue);
    
    setBookingForm({
      ...bookingForm,
      email: formattedValue
    });

    // 3. Real-time validation
    if (formattedValue && !validateEmail(formattedValue)) {
      setFormErrors({
        ...formErrors,
        email: "Please enter a valid email address (e.g., name@example.com, name@domain.pk)"
      });
    } else if (formErrors.email) {
      setFormErrors({
        ...formErrors,
        email: ""
      });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Special handling for phone input
    if (name === 'phone') {
      handlePhoneChange(e);
      return;
    }
    
    // Special handling for email input
    if (name === 'email') {
      handleEmailChange(e);
      return;
    }
    
    let updatedForm = { ...bookingForm, [name]: value };
    
    // Auto-calculate end date for packages when start date changes
    if (name === 'checkIn' && type === 'package' && safeItem.duration) {
      const calculatedEndDate = calculateEndDate(value, safeItem.duration);
      if (calculatedEndDate) {
        updatedForm.checkOut = calculatedEndDate;
        
        // Clear any existing checkOut error
        if (formErrors.checkOut) {
          setFormErrors({
            ...formErrors,
            checkOut: ""
          });
        }
      }
    }
    
    setBookingForm(updatedForm);

    // Clear error for this field when user starts typing
    if (formErrors[name]) {
      setFormErrors({
        ...formErrors,
        [name]: ""
      });
    }
  };

  const handlePhoneChange = (e) => {
    let value = e.target.value;
    
    //   GroupBooking.js کی طرح restrictions لگائیں:
    
    // 1. Remove all non-digits
    value = value.replace(/\D/g, '');
    
    // 2. Limit to max 11 digits for Pakistani numbers
    if (value.length > 11) value = value.slice(0, 11);
    
    // 3. Start with 03 validation
    if (value.length > 0 && !value.startsWith('03') && value.length < 2) {
      value = '03' + value;
    }

    // 4. Format as 03XX XXX XXXX
    let formatted = value;
    if (value.length > 4 && value.length <= 7) {
      formatted = `${value.slice(0,4)} ${value.slice(4)}`;
    } else if (value.length > 7) {
      formatted = `${value.slice(0,4)} ${value.slice(4,7)} ${value.slice(7)}`;
    }

    setBookingForm({
      ...bookingForm,
      phone: formatted
    });

    // 5. Real-time validation
    const digitsOnly = formatted.replace(/\D/g, '');
    if (digitsOnly && digitsOnly.length !== 11) {
      setFormErrors({
        ...formErrors,
        phone: "Phone number must be exactly 11 digits starting with 03 (e.g., 0300 123 4567)"
      });
    } else if (digitsOnly && !digitsOnly.startsWith('03')) {
      setFormErrors({
        ...formErrors,
        phone: "Phone number must start with 03 (e.g., 0300, 0312, 0333)"
      });
    } else if (formErrors.phone) {
      setFormErrors({
        ...formErrors,
        phone: ""
      });
    }
  };

  const handleNextStep = () => {
    if (validateForm()) {
      setBookingStep(2);
    } else {
      alert("Please fix the errors in the form before proceeding.");
    }
  };

  const handlePrevStep = () => {
    setBookingStep(1);
  };

  const calculateTotal = () => {
    let basePrice = 0;
    
    // Safely get price
    const itemPrice = safeExtractPrice(safeItem.price);
    
    if (type === "package") {
      basePrice = itemPrice || 10000; // Default 10,000 for packages
    } else if (type === "hotel") {
      if (!bookingForm.checkIn || !bookingForm.checkOut) {
        basePrice = itemPrice || 5000; // Default 5,000 per night
      } else {
        const nights = Math.ceil(
          (new Date(bookingForm.checkOut) - new Date(bookingForm.checkIn)) /
            (1000 * 60 * 60 * 24)
        );
        const pricePerNight = itemPrice || 5000;
        basePrice = pricePerNight * nights;
      }
    } else {
      basePrice = 20000; // Default for places
    }

    const taxes = basePrice * 0.16;
    const serviceCharge = 1000;
    return basePrice + taxes + serviceCharge;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Final validation
    if (!validateForm()) {
      alert("Please fix all errors before confirming booking.");
      return;
    }

    // Clean phone number before submitting (remove spaces)
    const cleanedPhone = bookingForm.phone.replace(/\s/g, '');
    
    //   SIMPLE: Just navigate to payment with minimal data
    navigate("/payment", { 
      state: {
        type: type,
        item: safeItem,
        bookingForm: {
          ...bookingForm,
          phone: cleanedPhone // Store cleaned phone number
        },
        calculatedTotal: calculateTotal()
      }
    });
  };

  const getItemType = () => {
    switch(type) {
      case "package": return "Travel Package";
      case "hotel": return "Hotel Stay";
      case "place": return "Destination Tour";
      default: return "Travel Item";
    }
  };

  // Calculate taxes safely
  const calculateTaxes = () => {
    const itemPrice = safeExtractPrice(safeItem.price);
    return (itemPrice * 0.16) || 0;
  };

  // Function to get minimum check-out date based on type
  const getMinCheckoutDate = () => {
    if (type === "package" && bookingForm.checkIn) {
      // For packages, auto-calculate minimum checkout based on duration
      const calculatedEndDate = calculateEndDate(bookingForm.checkIn, safeItem.duration);
      return calculatedEndDate;
    }
    return bookingForm.checkIn || getTomorrowDate();
  };

  return (
    <div className="booking-page">
      <div className="booking-header">
        <button className="back-to-detail" onClick={() => navigate(-1)}>
          <i className="fas fa-arrow-left"></i> Back to Details
        </button>
        <h1>
          <i className="fas fa-calendar-check"></i> Book Now
        </h1>
        <p className="booking-subtitle">
          Complete your booking for {safeItem.name}
        </p>
      </div>

      <div className="booking-progress">
        <div className={`pr ${bookingStep >= 1 ? "active" : ""}`}>
          <div className="step-number">1</div>
          <div className="step-label">Booking Details</div>
        </div>
        <div className="progress-line"></div>
        <div className={`pr ${bookingStep >= 2 ? "active" : ""}`}>
          <div className="step-number">2</div>
          <div className="step-label">Review & Confirm</div>
        </div>
      </div>

      <div className="booking-content">
        <div className="booking-summary">
          <div className="summary-card">
            <h3>
              <i className="fas fa-info-circle"></i> Booking Summary
            </h3>
            <div className="summary-item">
              <img src={safeItem.img} alt={safeItem.name} className="summary-image" />
              <div className="summary-details">
                <h4>{safeItem.name}</h4>
                <p className="item-type">{getItemType()}</p>
                
                {type === "package" && (
                  <>
                    <p><i className="fas fa-clock"></i> <strong>Duration:</strong> {safeItem.duration || "Not specified"}</p>
                    <p><i className="fas fa-calendar"></i> <strong>Best Time:</strong> {safeItem.bestTime || "All year"}</p>
                    <div className="duration-notice">
                      <i className="fas fa-info-circle"></i>
                      <small>End date will be auto-calculated based on package duration</small>
                    </div>
                  </>
                )}
                
                {type === "hotel" && (
                  <>
                    <p><i className="fas fa-map-marker-alt"></i> {safeItem.location || "Location not specified"}</p>
                    <p><i className="fas fa-star"></i> {safeItem.rating || "No rating"}</p>
                  </>
                )}
                
                {type === "place" && (
                  <>
                    <p><i className="fas fa-mountain"></i> {safeItem.description || "No description"}</p>
                    <p><i className="fas fa-sun"></i> Best Time: {safeItem.bestTime || "All year"}</p>
                  </>
                )}
              </div>
            </div>

            <div className="price-summary">
              <h4>Price Details</h4>
              <div className="price-row">
                <span>Base Price:</span>
                <span>{safeItem.price || "PKR 0"}</span>
              </div>
              <div className="price-row">
                <span>Taxes (16%):</span>
                <span>PKR {calculateTaxes().toLocaleString()}</span>
              </div>
              <div className="price-row">
                <span>Service Fee:</span>
                <span>PKR 1,000</span>
              </div>
              <div className="price-row total">
                <span>Total Amount:</span>
                <span>PKR {calculateTotal().toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="support-card">
            <h4><i className="fas fa-headset"></i> Need Help?</h4>
            <p><i className="fas fa-phone"></i> +92 300 123 4567</p>
            <p><i className="fas fa-envelope"></i> support@trippilot.com</p>
            <p><i className="fas fa-clock"></i> 24/7 Support Available</p>
          </div>
        </div>

        <div className="booking-form-container">
          {bookingStep === 1 ? (
            <form className="booking-form" onSubmit={(e) => e.preventDefault()}>
              <h3><i className="fas fa-user"></i> Personal Information</h3>
              
              <div className="form-group">
                <label htmlFor="fullName">Full Name </label>
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  value={bookingForm.fullName}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter your full name"
                  className={formErrors.fullName ? "error-input" : ""}
                />
                {formErrors.fullName && <span className="error-message">{formErrors.fullName}</span>}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="email">Email Address </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={bookingForm.email}
                    onChange={handleEmailChange}
                    onBlur={(e) => {
                      // Auto-format on blur
                      const formatted = formatEmailInput(e.target.value);
                      if (formatted !== e.target.value) {
                        setBookingForm({
                          ...bookingForm,
                          email: formatted
                        });
                      }
                    }}
                    required
                    placeholder="name@example.com"
                    className={formErrors.email ? "error-input" : ""}
                  />
                  {formErrors.email && <span className="error-message">{formErrors.email}</span>}
                  <small className="input-hint">
                    Format: name@example.com, name@domain.pk
                  </small>
                </div>
                <div className="form-group">
                  <label htmlFor="phone">Phone Number (Pakistani) </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={bookingForm.phone}
                    onChange={handlePhoneChange}
                    required
                    placeholder="0300 123 4567"
                    className={formErrors.phone ? "error-input" : ""}
                    maxLength="13"
                  />
                  {formErrors.phone && <span className="error-message">{formErrors.phone}</span>}
                  <small className="input-hint">
                     03XX XXX XXXX (e.g., 0300 123 4567)
                  </small>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="address">Address</label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    value={bookingForm.address}
                    onChange={handleInputChange}
                    placeholder="Your complete address"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="city">City</label>
                  <input
                    type="text"
                    id="city"
                    name="city"
                    value={bookingForm.city}
                    onChange={handleInputChange}
                    placeholder="Your city"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="state">Province</label>
                  <input
                    type="text"
                    id="state"
                    name="state"
                    value={bookingForm.state}
                    onChange={handleInputChange}
                    placeholder="Your province"
                  />
                </div>
              </div>

              <h3><i className="fas fa-calendar-alt"></i> Travel Dates</h3>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="checkIn">
                    {type === "hotel" ? "Check-in Date " : "Start Date "}
                  </label>
                  <input
                    type="date"
                    id="checkIn"
                    name="checkIn"
                    value={bookingForm.checkIn}
                    onChange={handleInputChange}
                    min={getTodayDate()}
                    required
                    className={formErrors.checkIn ? "error-input" : ""}
                  />
                  {formErrors.checkIn && <span className="error-message">{formErrors.checkIn}</span>}
                  <small className="input-hint">Cannot be a past date</small>
                </div>
                <div className="form-group">
                  <label htmlFor="checkOut">
                    {type === "hotel" ? "Check-out Date " : "End Date "}
                  </label>
                  <input
                    type="date"
                    id="checkOut"
                    name="checkOut"
                    value={bookingForm.checkOut}
                    onChange={handleInputChange}
                    min={getMinCheckoutDate()}
                    required
                    className={formErrors.checkOut ? "error-input" : ""}
                    readOnly={type === "package" && bookingForm.checkIn}
                  />
                  {formErrors.checkOut && <span className="error-message">{formErrors.checkOut}</span>}
                  {type === "package" ? (
                    <small className="input-hint">Auto-calculated based on package duration</small>
                  ) : (
                    <small className="input-hint">Must be after check-in date</small>
                  )}
                </div>
              </div>

              <h3><i className="fas fa-users"></i> Travel Details</h3>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="guests">Number of Guests </label>
                  <select
                    id="guests"
                    name="guests"
                    value={bookingForm.guests}
                    onChange={handleInputChange}
                    required
                    className={formErrors.guests ? "error-input" : ""}
                  >
                    <option value="" disabled>Select guests</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                      <option key={num} value={num}>{num} {num === 1 ? 'Guest' : 'Guests'}</option>
                    ))}
                  </select>
                  {formErrors.guests && <span className="error-message">{formErrors.guests}</span>}
                </div>
                
                {type === "hotel" && (
                  <div className="form-group">
                    <label htmlFor="roomType">Room Type</label>
                    <select
                      id="roomType"
                      name="roomType"
                      value={bookingForm.roomType}
                      onChange={handleInputChange}
                    >
                      <option value="standard">Standard Room</option>
                      <option value="deluxe">Deluxe Room</option>
                      <option value="suite">Suite</option>
                      <option value="executive">Executive Suite</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="specialRequests">Special Requests (Optional)</label>
                <textarea
                  id="specialRequests"
                  name="specialRequests"
                  value={bookingForm.specialRequests}
                  onChange={handleInputChange}
                  placeholder="Any special requirements, dietary needs, or preferences..."
                  rows="4"
                />
                <small className="input-hint">We'll try to accommodate your requests</small>
              </div>

              <div className="form-group">
                <label htmlFor="paymentMethod">Payment Method </label>
                <select
                  id="paymentMethod"
                  name="paymentMethod"
                  value={bookingForm.paymentMethod}
                  onChange={handleInputChange}
                  required
                >
                  <option value="later">Pay Later (On Arrival)</option>
                  <option value="easypaisa">EasyPaisa/JazzCash</option>
                </select>
                <small className="input-hint">No payment required now for 'Pay Later'</small>
              </div>

              <div className="terms-agreement">
                <input
                  type="checkbox"
                  id="agreeTerms"
                  required
                />
                <label htmlFor="agreeTerms">
                  I agree to the Terms & Conditions and Privacy Policy 
                </label>
              </div>

              <div className="form-validation-summary">
                {Object.keys(formErrors).length > 0 && (
                  <div className="validation-errors">
                    <p><i className="fas fa-exclamation-triangle"></i> Please fix the following errors:</p>
                    <ul>
                      {Object.values(formErrors).filter(error => error).map((error, index) => (
                        <li key={index}>{error}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <button type="button" className="ne-btn" onClick={handleNextStep}>
                Next: Review Booking <i className="fas fa-arrow-right"></i>
              </button>
            </form>
          ) : (
            <div className="review-section">
              <h3><i className="fas fa-file-alt"></i> Review Your Booking</h3>
              
              <div className="review-card">
                <div className="review-section">
                  <h4>Personal Information</h4>
                  <p><strong>Name:</strong> {bookingForm.fullName}</p>
                  <p><strong>Email:</strong> {bookingForm.email}</p>
                  <p><strong>Phone:</strong> {bookingForm.phone}</p>
                  {bookingForm.address && <p><strong>Address:</strong> {bookingForm.address}</p>}
                  {bookingForm.city && <p><strong>City:</strong> {bookingForm.city}</p>}
                  {bookingForm.state && <p><strong>Province:</strong> {bookingForm.state}</p>}
                </div>

                <div className="review-section">
                  <h4>Travel Details</h4>
                  <p><strong>Package:</strong> {safeItem.name}</p>
                  <p><strong>Duration:</strong> {safeItem.duration || "Not specified"}</p>
                  <p><strong>Start Date:</strong> {bookingForm.checkIn}</p>
                  <p><strong>End Date:</strong> {bookingForm.checkOut}</p>
                  {type === "package" && (
                    <p className="auto-date-info">
                      <i className="fas fa-calculator"></i> End date auto-calculated based on package duration
                    </p>
                  )}
                  <p><strong>Guests:</strong> {bookingForm.guests}</p>
                  {type === "hotel" && <p><strong>Room Type:</strong> {bookingForm.roomType}</p>}
                </div>

                <div className="review-section">
                  <h4>Payment Method</h4>
                  <p>{bookingForm.paymentMethod === "later" ? "Pay on Arrival" : "EasyPaisa/JazzCash"}</p>
                </div>

                {bookingForm.specialRequests && (
                  <div className="review-section">
                    <h4>Special Requests</h4>
                    <p>{bookingForm.specialRequests}</p>
                  </div>
                )}

                <div className="final-price">
                  <h4>Final Amount</h4>
                  <div className="total-amount">
                    PKR {calculateTotal().toLocaleString()}
                  </div>
                  <small>Including all taxes and service charges</small>
                </div>
              </div>

              <div className="booking-actions">
                <button className="ba-btn" onClick={handlePrevStep}>
                  <i className="fas fa-edit"></i> Edit Details
                </button>
                <button className="co-btn" onClick={handleSubmit}>
                  <i className="fas fa-check-circle"></i> Confirm & Proceed to Payment
                </button>
              </div>

              <div className="security-notice">
                <i className="fas fa-shield-alt"></i>
                <p>Your booking is secure. We use SSL encryption to protect your information.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingPage;