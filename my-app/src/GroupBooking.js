import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faUserGroup, 
  faPlane, 
  faHotel, 
  faCar, 
  faBus, 
  faHome, 
  faBriefcase,
  faArrowRight,
  faArrowLeft,
  faUsers,
  faMoneyBillWave,
  faStar,
  faLocationDot,
  faCalendarDay,
  faCreditCard,
  faUser,
  faEnvelope,
  faPhone,
  faCheckCircle,
  faPercent,
  faTag,
  faCalculator,
  faSync,
  faExclamationCircle,
  faIdCard
} from '@fortawesome/free-solid-svg-icons';
import "./GroupBooking.css";
import groupImg from "./images/travelbag.jpg";

const GroupBooking = () => {

useEffect(() => {
    window.scrollTo(0, 0);
  }, []);


  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [numPeople, setNumPeople] = useState(2);
  const [splitPayment, setSplitPayment] = useState(true);
  const [names, setNames] = useState(["", ""]);
  const [emails, setEmails] = useState(["", ""]);
  const [phones, setPhones] = useState(["", ""]);
  const [cnicNumbers, setCnicNumbers] = useState(["", ""]); // NEW: For CNIC numbers
  const [destination, setDestination] = useState("");
  const [totalCost, setTotalCost] = useState("");
  const [bookingType, setBookingType] = useState("flights");
  const [travelDate, setTravelDate] = useState("");
  const [fromCity, setFromCity] = useState("");
  const [area, setArea] = useState("");
  const [tripPurpose, setTripPurpose] = useState("leisure");
  const [availableAreas, setAvailableAreas] = useState([]);
  const [availableOptionsWithPrices, setAvailableOptionsWithPrices] = useState([]);
  const [selectedOption, setSelectedOption] = useState("");
  const [groupName, setGroupName] = useState("");
  const [discount, setDiscount] = useState(0);
  const [calculating, setCalculating] = useState(false);
  const [autoCalculated, setAutoCalculated] = useState(false);
  const [errors, setErrors] = useState({});

  const bookingTypes = [
    { id: "flights", icon: faPlane, label: "Flight", color: "#00a896" },
    { id: "hotels", icon: faHotel, label: "Hotel", color: "#00a896" },
    { id: "rental", icon: faCar, label: "Car Rental", color: "#00a896" },
    { id: "buses", icon: faBus, label: "Bus", color: "#00a896" }
  ];

  const tripPurposes = [
    { id: "leisure", icon: faHome, label: "Leisure", color: "#10B981" },
    { id: "business", icon: faBriefcase, label: "Business", color: "#3B82F6" },
    { id: "family", icon: faUserGroup, label: "Family", color: "#8B5CF6" },
    { id: "educational", icon: faUsers, label: "Educational", color: "#F59E0B" }
  ];

  // NEW: Validation function for CNIC
  const validateCNIC = (cnic) => {
    const cnicDigits = cnic.replace(/\D/g, '');
    return cnicDigits.length === 13;
  };

  // NEW: Format CNIC number: XXXXX-XXXXXXX-X
  const formatCNICInput = (value) => {
    let digits = value.replace(/\D/g, '');
    digits = digits.substring(0, 13);
    
    if (digits.length <= 5) {
      return digits;
    } else if (digits.length <= 12) {
      return `${digits.substring(0, 5)}-${digits.substring(5)}`;
    } else {
      return `${digits.substring(0, 5)}-${digits.substring(5, 12)}-${digits.substring(12)}`;
    }
  };


  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(email)) {
      return false;
    }
    const domainPart = email.split('@')[1];
    const domainRegex = /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return domainRegex.test(domainPart);
  };

  const validatePhone = (phone) => {
    const digitsOnly = phone.replace(/\D/g, '');
    return digitsOnly.length === 11 && digitsOnly.startsWith('03');
  };

  const formatPhoneInput = (value) => {
    let digits = value.replace(/\D/g, '');
    digits = digits.substring(0, 11);
    
    if (digits.length <= 4) {
      return digits;
    } else if (digits.length <= 7) {
      return `${digits.substring(0, 4)} ${digits.substring(4)}`;
    } else {
      return `${digits.substring(0, 4)} ${digits.substring(4, 7)} ${digits.substring(7)}`;
    }
  };

  const formatEmailInput = (value) => {
    let email = value.trim();
    const comIndex = email.toLowerCase().indexOf('.com');
    if (comIndex !== -1) {
      email = email.substring(0, comIndex + 4);
    }
    
    const commonTLDs = ['.net', '.org', '.edu', '.gov', '.pk'];
    for (const tld of commonTLDs) {
      const tldIndex = email.toLowerCase().indexOf(tld);
      if (tldIndex !== -1) {
        email = email.substring(0, tldIndex + tld.length);
        break;
      }
    }
    
    return email;
  };

  // Your existing cityData and basePrices objects remain the same
  const basePrices = {
    flights: {
      domestic: 15000,
      international: 50000
    },
    hotels: {
      standard: 5000,
      deluxe: 8000,
      suite: 12000,
      executive: 15000
    },
    rental: {
      standard: 3000,
      business: 4500,
      luxury: 8000,
      suv: 6000
    },
    buses: {
      standard: 2000,
      deluxe: 3000,
      luxury: 5000
    }
  };

  const cityData = {
    // Your existing cityData remains the same
    "Islamabad": {
      areas: ["F-6", "F-7", "F-8", "G-6", "G-7", "G-8", "Blue Area", "Bahria Town", "DHA", "E-11"],
      hotels: [
        { name: "Serena Hotel", price: 15000, type: "executive" },
        { name: "Marriott Hotel", price: 12000, type: "deluxe" },
        { name: "Pearl Continental", price: 10000, type: "suite" },
        { name: "Ramada", price: 8000, type: "standard" },
        { name: "Envoy Continental", price: 7000, type: "standard" },
        { name: "Hill View Hotel", price: 6000, type: "standard" }
      ],
      rentalCompanies: [
        { name: "Avis", price: 5000, type: "luxury" },
        { name: "Hertz", price: 4500, type: "business" },
        { name: "Enterprise", price: 4000, type: "standard" },
        { name: "Local Rentals", price: 3000, type: "standard" },
        { name: "Capital Cars", price: 3500, type: "standard" },
        { name: "Islamabad Car Rentals", price: 3200, type: "standard" }
      ],
      busTerminals: [
        { name: "Pirwadhai", price: 2500, type: "deluxe" },
        { name: "Faizabad", price: 2000, type: "standard" },
        { name: "I-8 Terminal", price: 1800, type: "standard" },
        { name: "Zero Point", price: 2200, type: "deluxe" },
        { name: "Bhara Kahu", price: 1900, type: "standard" }
      ]
    },
    // ... other cities remain the same
  };

  // Your existing calculateTotalCost function remains the same
  const calculateTotalCost = () => {
    if (!destination || !travelDate || numPeople < 1) {
      setAutoCalculated(false);
      return 0;
    }
    
    let total = 0;
    
    switch (bookingType) {
      case "flights":
        if (fromCity && destination) {
          const isDomestic = true;
          const flightBase = isDomestic ? basePrices.flights.domestic : basePrices.flights.international;
          total = flightBase * numPeople;
          
          if (destination !== fromCity) {
            if ((fromCity === "Islamabad" && destination === "Karachi") || 
                (fromCity === "Karachi" && destination === "Islamabad")) {
              total *= 1.5;
            }
          }
        }
        break;
        
      case "hotels":
        const nights = 2;
        const roomsNeeded = Math.ceil(numPeople / 2);
        
        if (selectedOption) {
          const selectedHotel = availableOptionsWithPrices.find(opt => opt.name === selectedOption);
          if (selectedHotel) {
            total = selectedHotel.price * nights * roomsNeeded;
          } else {
            const hotelType = selectedHotel?.type || "standard";
            total = basePrices.hotels[hotelType] * nights * roomsNeeded;
          }
        } else {
          total = basePrices.hotels.standard * nights * roomsNeeded;
        }
        break;
        
      case "rental":
        const rentalDays = 3;
        
        if (selectedOption) {
          const selectedRental = availableOptionsWithPrices.find(opt => opt.name === selectedOption);
          if (selectedRental) {
            total = selectedRental.price * rentalDays;
          } else {
            let rentalRate = basePrices.rental.standard;
            if (tripPurpose === "business") rentalRate = basePrices.rental.business;
            else if (tripPurpose === "family") rentalRate = basePrices.rental.suv;
            total = rentalRate * rentalDays;
          }
        } else {
          let rentalRate = basePrices.rental.standard;
          if (tripPurpose === "business") rentalRate = basePrices.rental.business;
          else if (tripPurpose === "family") rentalRate = basePrices.rental.suv;
          total = rentalRate * rentalDays;
        }
        break;
        
      case "buses":
        if (area || selectedOption) {
          const busOption = area || selectedOption;
          const selectedTerminal = availableOptionsWithPrices.find(opt => opt.name === busOption);
          if (selectedTerminal) {
            total = selectedTerminal.price * numPeople;
          } else {
            const busType = selectedTerminal?.type || "standard";
            total = basePrices.buses[busType] * numPeople;
          }
        } else {
          total = basePrices.buses.standard * numPeople;
        }
        break;
    }
    
    const date = new Date(travelDate);
    const day = date.getDay();
    const isWeekend = day === 0 || day === 6;
    
    if (isWeekend) {
      total *= 1.2;
    }
    
    if (numPeople > 20) {
      total *= 1.1;
    }
    
    return Math.round(total);
  };

  // NEW: Effect to update travelers arrays when numPeople changes
  useEffect(() => {
    if (numPeople > names.length) {
      // Add empty entries for new travelers
      const newNames = [...names];
      const newEmails = [...emails];
      const newPhones = [...phones];
      const newCNICs = [...cnicNumbers];
      
      for (let i = names.length; i < numPeople; i++) {
        newNames.push("");
        newEmails.push("");
        newPhones.push("");
        newCNICs.push("");
      }
      
      setNames(newNames);
      setEmails(newEmails);
      setPhones(newPhones);
      setCnicNumbers(newCNICs);
    } else if (numPeople < names.length) {
      // Remove extra entries
      setNames(names.slice(0, numPeople));
      setEmails(emails.slice(0, numPeople));
      setPhones(phones.slice(0, numPeople));
      setCnicNumbers(cnicNumbers.slice(0, numPeople));
    }
  }, [numPeople]);

  // Your existing useEffect for available areas remains the same
  useEffect(() => {
    if (bookingType === "hotels" || bookingType === "rental" || bookingType === "buses") {
      let data;
      if (destination && cityData[destination]) {
        data = cityData[destination];
      } else if (destination) {
        data = {
          areas: [`${destination} Central`, `${destination} Downtown`, `${destination} Cantt`],
          hotels: [
            { name: `Grand ${destination} Hotel`, price: basePrices.hotels.standard, type: "standard" },
            { name: `${destination} Plaza`, price: basePrices.hotels.deluxe, type: "deluxe" },
            { name: `${destination} Inn`, price: basePrices.hotels.standard * 0.8, type: "standard" }
          ],
          rentalCompanies: [
            { name: `${destination} Rentals`, price: basePrices.rental.standard, type: "standard" },
            { name: `${destination} Car Service`, price: basePrices.rental.business, type: "business" }
          ],
          busTerminals: [
            { name: `${destination} Bus Terminal`, price: basePrices.buses.standard, type: "standard" },
            { name: `${destination} Central Station`, price: basePrices.buses.deluxe, type: "deluxe" }
          ]
        };
      } else {
        data = null;
      }

      if (data) {
        setAvailableAreas(data.areas || []);
        
        if (bookingType === "hotels") {
          setAvailableOptionsWithPrices(data.hotels || []);
        } else if (bookingType === "rental") {
          setAvailableOptionsWithPrices(data.rentalCompanies || []);
        } else if (bookingType === "buses") {
          setAvailableOptionsWithPrices(data.busTerminals || []);
        }
      } else {
        setAvailableAreas([]);
        setAvailableOptionsWithPrices([]);
      }
      if (!area) setArea("");
      if (!selectedOption) setSelectedOption("");
    }

    // Auto-calculate discount based on group size
    let newDiscount = 0;
    if (numPeople >= 10) {
      newDiscount = 15;
    } else if (numPeople >= 6) {
      newDiscount = 10;
    } else if (numPeople >= 4) {
      newDiscount = 5;
    }
    setDiscount(newDiscount);
  }, [destination, bookingType, numPeople]);

  // Your existing useEffect for auto-calculation remains the same
  useEffect(() => {
    if (step === 1) {
      const calculatedCost = calculateTotalCost();
      
      if (calculatedCost > 0 && (!totalCost || autoCalculated)) {
        setCalculating(true);
        setTimeout(() => {
          setTotalCost(calculatedCost.toString());
          setAutoCalculated(true);
          setCalculating(false);
        }, 300);
      }
    }
  }, [bookingType, fromCity, destination, area, selectedOption, travelDate, numPeople, tripPurpose, availableOptionsWithPrices]);

  // Your existing handleNameChange, handleEmailChange, handlePhoneChange remain the same
  const handleNameChange = (index, value) => {
    const updated = [...names];
    updated[index] = value;
    setNames(updated);
    
    if (errors[`name-${index}`]) {
      const newErrors = { ...errors };
      delete newErrors[`name-${index}`];
      setErrors(newErrors);
    }
  };

  const handleEmailChange = (index, value) => {
    const formattedValue = formatEmailInput(value);
    const updated = [...emails];
    updated[index] = formattedValue;
    setEmails(updated);
    
    if (formattedValue && !validateEmail(formattedValue)) {
      setErrors(prev => ({
        ...prev,
        [`email-${index}`]: "Please enter a valid email address (e.g., name@example.com)"
      }));
    } else {
      const newErrors = { ...errors };
      delete newErrors[`email-${index}`];
      setErrors(newErrors);
    }
  };

  const handlePhoneChange = (index, value) => {
    const formattedValue = formatPhoneInput(value);
    const updated = [...phones];
    updated[index] = formattedValue;
    setPhones(updated);
    
    const digitsOnly = formattedValue.replace(/\D/g, '');
    
    if (digitsOnly && digitsOnly.length !== 11) {
      setErrors(prev => ({
        ...prev,
        [`phone-${index}`]: "Phone number must be exactly 11 digits starting with 03 (e.g., 0300 123 4567)"
      }));
    } else if (digitsOnly && !digitsOnly.startsWith('03')) {
      setErrors(prev => ({
        ...prev,
        [`phone-${index}`]: "Phone number must start with 03 (e.g., 0300, 0312, 0333)"
      }));
    } else {
      const newErrors = { ...errors };
      delete newErrors[`phone-${index}`];
      setErrors(newErrors);
    }
  };

  // NEW: Handle CNIC change
  const handleCNICChange = (index, value) => {
    const formattedValue = formatCNICInput(value);
    const updated = [...cnicNumbers];
    updated[index] = formattedValue;
    setCnicNumbers(updated);
    
    if (formattedValue && !validateCNIC(formattedValue)) {
      setErrors(prev => ({
        ...prev,
        [`cnic-${index}`]: "CNIC must be exactly 13 digits"
      }));
    } else {
      const newErrors = { ...errors };
      delete newErrors[`cnic-${index}`];
      setErrors(newErrors);
    }
  };

  // Your existing handleTotalCostChange and recalculateCost remain the same
  const handleTotalCostChange = (e) => {
    const value = e.target.value;
    setTotalCost(value);
    if (value !== "") {
      setAutoCalculated(false);
    }
  };

  const recalculateCost = () => {
    const calculatedCost = calculateTotalCost();
    if (calculatedCost > 0) {
      setCalculating(true);
      setTimeout(() => {
        setTotalCost(calculatedCost.toString());
        setAutoCalculated(true);
        setCalculating(false);
      }, 300);
    }
  };

  // UPDATED: handleNext with split payment validation
  const handleNext = () => {
    if (step === 1) {
      const requiredFields = {
        flights: [fromCity, destination, travelDate],
        hotels: [destination, area, travelDate],
        rental: [destination, area, travelDate],
        buses: [destination, area, travelDate]
      };
      
      const typeFields = requiredFields[bookingType] || [];
      const hasAllFields = typeFields.every(field => field && field.trim() !== "");
      
      // if (!hasAllFields || !totalCost) {
      //   alert(`Please fill all required fields for ${bookingType} booking`);
      //   return;
      // }
    }
    
    if (step === 2) {
      // NEW: For split payment, validate all travelers
      if (splitPayment) {
        let hasError = false;
        const newErrors = {};
        
        for (let i = 0; i < numPeople; i++) {
          if (!names[i] || names[i].trim() === "") {
            newErrors[`name-${i}`] = "Name is required";
            hasError = true;
          }
          
          if (!emails[i] || emails[i].trim() === "") {
            newErrors[`email-${i}`] = "Email is required";
            hasError = true;
          } else if (!validateEmail(emails[i])) {
            newErrors[`email-${i}`] = "Please enter a valid email address (e.g., name@example.com, name@domain.pk)";
            hasError = true;
          }
          
          if (!phones[i] || phones[i].trim() === "") {
            newErrors[`phone-${i}`] = "Phone number is required";
            hasError = true;
          } else if (!validatePhone(phones[i])) {
            newErrors[`phone-${i}`] = "Phone number must be exactly 11 digits starting with 03 (e.g., 0300 123 4567)";
            hasError = true;
          }
          
          // NEW: CNIC validation for split payment
          if (!cnicNumbers[i] || cnicNumbers[i].trim() === "") {
            newErrors[`cnic-${i}`] = "CNIC is required for split payment";
            hasError = true;
          } else if (!validateCNIC(cnicNumbers[i])) {
            newErrors[`cnic-${i}`] = "CNIC must be exactly 13 digits (e.g., 12345-1234567-1)";
            hasError = true;
          }
        }
        
        // if (hasError) {
        //   setErrors(newErrors);
        //   alert("Please fix all errors before proceeding");
        //   return;
        // }
      } else {
        // For single payment, only validate first traveler
        let hasError = false;
        const newErrors = {};
        
        if (!names[0] || names[0].trim() === "") {
          newErrors['name-0'] = "Name is required";
          hasError = true;
        }
        
        if (!emails[0] || emails[0].trim() === "") {
          newErrors['email-0'] = "Email is required";
          hasError = true;
        } else if (!validateEmail(emails[0])) {
          newErrors['email-0'] = "Please enter a valid email address";
          hasError = true;
        }
        
        if (!phones[0] || phones[0].trim() === "") {
          newErrors['phone-0'] = "Phone number is required";
          hasError = true;
        } else if (!validatePhone(phones[0])) {
          newErrors['phone-0'] = "Phone number must be exactly 11 digits starting with 03";
          hasError = true;
        }
        
        // CNIC optional for single payment
        if (cnicNumbers[0] && !validateCNIC(cnicNumbers[0])) {
          newErrors['cnic-0'] = "CNIC must be exactly 13 digits";
          hasError = true;
        }
        
        // if (hasError) {
        //   setErrors(newErrors);
        //   alert("Please fix all errors before proceeding");
        //   return;
        // }
      }
    }
    setStep(step + 1);
  };

  const handlePrev = () => {
    setStep(step - 1);
  };

  // UPDATED: handleSubmit includes CNIC data
  const handleSubmit = () => {
    // Clean phone and CNIC numbers before submitting
    const cleanedPhones = phones.map(phone => phone.replace(/\s/g, ''));
    const cleanedCNICs = cnicNumbers.map(cnic => cnic.replace(/\D/g, ''));
    
    const bookingData = {
      groupBooking: true,
      groupName,
      type: bookingType,
      destination,
      area,
      selectedOption: bookingType === "hotels" || bookingType === "rental" ? selectedOption : area,
      tripPurpose,
      travelers: numPeople,
      totalCost: parseFloat(totalCost) || 0,
      discount,
      finalAmount: calculateFinalAmount(),
      splitPayment,
      perPersonAmount: splitPayment ? calculatePerPerson() : parseFloat(totalCost) || 0,
      userEmail: emails[0] || "",
      travelersList: Array.from({ length: numPeople }).map((_, i) => ({
        name: names[i],
        email: emails[i],
        phone: cleanedPhones[i] || phones[i],
        cnic: cleanedCNICs[i] || cnicNumbers[i]
      }))
    };
    
    console.log("Submitting group booking:", bookingData);
    
    // Navigate to payment page
    navigate("/payment", {
      state: bookingData
    });
  };

  const calculatePerPerson = () => {
    if (!totalCost) return 0;
    const finalAmount = calculateFinalAmount();
    return splitPayment ? (finalAmount / numPeople).toFixed(2) : finalAmount;
  };

  const calculateFinalAmount = () => {
    if (!totalCost) return 0;
    const amount = parseFloat(totalCost);
    const discountAmount = amount * (discount / 100);
    return (amount - discountAmount).toFixed(2);
  };

  const getCitiesForType = () => {
    if (bookingType === "flights") {
      return ["Islamabad", "Karachi", "Lahore", "Peshawar", "Quetta", "Sialkot", "Faisalabad", "Multan"];
    }
    return ["Islamabad", "Karachi", "Lahore", "Peshawar", "Quetta", "Rawalpindi", "Faisalabad", "Multan", "Sialkot", "Bahawalpur", "Gujranwala", "Sargodha"];
  };

  const formatPrice = (price) => {
    return `PKR ${price?.toLocaleString('en-PK') || '0'}`;
  };

  // UPDATED: renderStep2 includes CNIC field
  const renderStep2 = () => (
    <div className="step-card">
      <div className="step-header">
        <h2>Traveler Information</h2>
        <p className="step-subtitle">
          {splitPayment 
            ? `Enter details for all ${numPeople} travelers (Required for split payment)`
            : `Enter details for all ${numPeople} travelers (Only first traveler required for single payment)`}
        </p>
      </div>

      <div className="travelers-grid">
        {Array.from({ length: numPeople }).map((_, index) => (
          <div className="traveler-card" key={index}>
            <div className="traveler-header">
              <div className="traveler-number">
                <FontAwesomeIcon icon={faUser} />
                <span>Traveler {index + 1}</span>
                {index === 0 && !splitPayment && (
                  <span className="primary-traveler-badge">Primary Traveler</span>
                )}
              </div>
            </div>
            <div className="traveler-fields">
              <div className="field-group">
                <label>
                  Full Name
                  {splitPayment && <span className="required-star"> *</span>}
                  {index === 0 && !splitPayment && <span className="required-star"> *</span>}
                </label>
                <input 
                  type="text" 
                  placeholder="Enter full name"
                  value={names[index]}
                  onChange={(e) => handleNameChange(index, e.target.value)}
                  required={splitPayment || index === 0}
                  className={errors[`name-${index}`] ? 'error' : ''}
                />
                {errors[`name-${index}`] && (
                  <div className="error-message">
                    <FontAwesomeIcon icon={faExclamationCircle} />
                    <span>{errors[`name-${index}`]}</span>
                  </div>
                )}
              </div>
              <div className="field-group">
                <label>
                  Email Address
                  {splitPayment && <span className="required-star"> *</span>}
                  {index === 0 && !splitPayment && <span className="required-star"> *</span>}
                </label>
                <div className="input-with-icon">
                  <FontAwesomeIcon icon={faEnvelope} className="input-icon" />
                  <input 
                    type="email" 
                    placeholder="name@example.com"
                    value={emails[index]}
                    onChange={(e) => handleEmailChange(index, e.target.value)}
                    required={splitPayment || index === 0}
                    className={errors[`email-${index}`] ? 'error' : ''}
                    onBlur={(e) => {
                      const formatted = formatEmailInput(e.target.value);
                      if (formatted !== e.target.value) {
                        handleEmailChange(index, formatted);
                      }
                    }}
                  />
                </div>
                {errors[`email-${index}`] && (
                  <div className="error-message">
                    <FontAwesomeIcon icon={faExclamationCircle} />
                    <span>{errors[`email-${index}`]}</span>
                  </div>
                )}
              </div>
              <div className="field-group">
                <label>
                  Phone Number (Pakistani)
                  {splitPayment && <span className="required-star"> *</span>}
                  {index === 0 && !splitPayment && <span className="required-star"> *</span>}
                </label>
                <div className="input-with-icon">
                  <FontAwesomeIcon icon={faPhone} className="input-icon" />
                  <input 
                    type="text" 
                    placeholder="0300 123 4567"
                    value={phones[index]}
                    onChange={(e) => handlePhoneChange(index, e.target.value)}
                    required={splitPayment || index === 0}
                    className={errors[`phone-${index}`] ? 'error' : ''}
                  />
                </div>
                {errors[`phone-${index}`] && (
                  <div className="error-message">
                    <FontAwesomeIcon icon={faExclamationCircle} />
                    <span>{errors[`phone-${index}`]}</span>
                  </div>
                )}
              </div>
              <div className="field-group">
                <label>
                  CNIC Number
                  {splitPayment && <span className="required-star"> *</span>}
                  {index === 0 && !splitPayment && <span className="optional-text"> (Optional)</span>}
                </label>
                <div className="input-with-icon">
                  <FontAwesomeIcon icon={faIdCard} className="input-icon" />
                  <input 
                    type="text" 
                    placeholder="12345-1234567-1"
                    value={cnicNumbers[index]}
                    onChange={(e) => handleCNICChange(index, e.target.value)}
                    required={splitPayment}
                    className={errors[`cnic-${index}`] ? 'error' : ''}
                  />
                </div>
                {errors[`cnic-${index}`] && (
                  <div className="error-message">
                    <FontAwesomeIcon icon={faExclamationCircle} />
                    <span>{errors[`cnic-${index}`]}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="step-actions">
        <button className="btn-secondary" onClick={handlePrev}>
          <FontAwesomeIcon icon={faArrowLeft} />
          Back
        </button>
        <button className="btn-primary" onClick={handleNext}>
          Review & Confirm
          <FontAwesomeIcon icon={faArrowRight} />
        </button>
      </div>
    </div>
  );

  // UPDATED: renderStep3 includes travelers summary
  const renderStep3 = () => (
    <div className="step-card">
      <div className="step-header">
        <h2>Review & Confirm Booking</h2>
        <p className="step-subtitle">Please review all details before payment</p>
      </div>

      <div className="summary-cardss">
        <div className="summary-header">
          <h3>Booking Summary</h3>
          {groupName && <span className="group-tag">{groupName}</span>}
        </div>

        <div className="summary-grid">
          <div className="summary-item">
            <span className="label">Booking Type</span>
            <div className="value type-badge" style={{ 
              backgroundColor: bookingTypes.find(t => t.id === bookingType)?.color + '15',
              color: bookingTypes.find(t => t.id === bookingType)?.color
            }}>
              <FontAwesomeIcon icon={bookingTypes.find(t => t.id === bookingType)?.icon} />
              <span>{bookingTypes.find(t => t.id === bookingType)?.label}</span>
            </div>
          </div>

          {bookingType === "flights" ? (
            <>
              <div className="summary-item">
                <span className="label">Route</span>
                <div className="value">
                  <span className="route">{fromCity} → {destination}</span>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="summary-item">
                <span className="label">Destination</span>
                <div className="value">
                  <FontAwesomeIcon icon={faLocationDot} />
                  <span>{destination}</span>
                </div>
              </div>
              <div className="summary-item">
                <span className="label">Location</span>
                <div className="value">{area}</div>
              </div>
            </>
          )}

          {bookingType === "hotels" && selectedOption && (
            <div className="summary-item">
              <span className="label">Hotel</span>
              <div className="value">
                <FontAwesomeIcon icon={faStar} />
                <span>{selectedOption}</span>
              </div>
            </div>
          )}

          {bookingType === "rental" && selectedOption && (
            <div className="summary-item">
              <span className="label">Rental Company</span>
              <div className="value">
                <FontAwesomeIcon icon={faCar} />
                <span>{selectedOption}</span>
              </div>
            </div>
          )}

          <div className="summary-item">
            <span className="label">Travel Date</span>
            <div className="value">
              <FontAwesomeIcon icon={faCalendarDay} />
              <span>{travelDate}</span>
            </div>
          </div>

          <div className="summary-item">
            <span className="label">Travelers</span>
            <div className="value">
              <FontAwesomeIcon icon={faUsers} />
              <span>{numPeople} Person{numPeople > 1 ? 's' : ''}</span>
            </div>
          </div>

          {tripPurpose && (
            <div className="summary-item">
              <span className="label">Trip Purpose</span>
              <div className="value purpose-badge">
                <FontAwesomeIcon icon={tripPurposes.find(p => p.id === tripPurpose)?.icon} />
                <span>{tripPurposes.find(p => p.id === tripPurpose)?.label}</span>
              </div>
            </div>
          )}
        </div>

        {/* NEW: Travelers List Section */}
        <div className="travelers-summary-section">
          <h4>Travelers Information</h4>
          <div className="travelers-summary-list">
            {Array.from({ length: numPeople }).map((_, index) => (
              <div className="traveler-summary-item" key={index}>
                <div className="traveler-summary-header">
                  <div className="traveler-summary-number">
                    <FontAwesomeIcon icon={faUser} />
                    <span>Traveler {index + 1}</span>
                    {index === 0 && !splitPayment && (
                      <span className="primary-traveler-badge small">Primary</span>
                    )}
                  </div>
                </div>
                <div className="traveler-summary-details">
                  <div className="traveler-detail">
                    <strong>Name:</strong> {names[index] || "Not provided"}
                  </div>
                  <div className="traveler-detail">
                    <strong>Email:</strong> {emails[index] || "Not provided"}
                  </div>
                  <div className="traveler-detail">
                    <strong>Phone:</strong> {phones[index] || "Not provided"}
                  </div>
                  <div className="traveler-detail">
                    <strong>CNIC:</strong> {cnicNumbers[index] || "Not provided"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="cost-summary">
          <h4>Cost Breakdown</h4>
          <div className="cost-items">
            <div className="cost-item">
              <span>Total Cost</span>
              <span>PKR {parseFloat(totalCost || 0).toLocaleString('en-PK')}</span>
            </div>
            {discount > 0 && (
              <div className="cost-item discount">
                <span>
                  <FontAwesomeIcon icon={faPercent} />
                  Group Discount ({discount}%)
                </span>
                <span>- PKR {(parseFloat(totalCost || 0) * discount / 100).toFixed(2)}</span>
              </div>
            )}
            <div className="cost-divider"></div>
            <div className="cost-item total">
              <span>Final Amount</span>
              <span>PKR {calculateFinalAmount()}</span>
            </div>
            {splitPayment && (
              <div className="cost-item per-person">
                <span>Per Person Payment</span>
                <span>PKR {calculatePerPerson()}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="step-actions">
        <button className="btn-secondary" onClick={handlePrev}>
          <FontAwesomeIcon icon={faArrowLeft} />
          Edit Details
        </button>
        <button className="btn-confirm" onClick={handleSubmit}>
          <FontAwesomeIcon icon={faCreditCard} />
          Proceed to Payment
        </button>
      </div>
    </div>
  );

  return (
    <div className="group-booking-container">
      <div className="booking-wrapper">
        
        <div className="progress-container">
          {[1, 2, 3].map((stepNum) => (
            <div key={stepNum} className="progress-step-wrapper">
              <div className={`progress-circle ${step >= stepNum ? 'active' : ''}`}>
                <span>{stepNum}</span>
                {step > stepNum && <FontAwesomeIcon icon={faCheckCircle} />}
              </div>
              <div className="step-l">
                {stepNum === 1 ? "Trip Details" : 
                 stepNum === 2 ? "Traveler Info" : 
                 "Payment"}
              </div>
              {stepNum < 3 && (
                <div className="progress-l">
                  <div 
                    className="progress-fill" 
                    style={{ width: step > stepNum ? '100%' : '0%' }}
                  ></div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="content-grid">
          <div className="left-panel">
            {step === 1 ? (
              <div className="step-card">
                <div className="step-header">
                  <h2>Group Trip Details</h2>
                  <p className="step-subtitle">Fill in the details for your group booking</p>
                </div>

                <div className="input-group">
                  <label>
                    <FontAwesomeIcon icon={faUserGroup} />
                    <span>Group Name (Optional)</span>
                  </label>
                  <input 
                    type="text" 
                    placeholder="E.g., Ali Family Trip, Company Retreat"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                  />
                </div>

                <div className="booking-type-container">
                  <h3 className="section-title">
                    <FontAwesomeIcon icon={faPlane} />
                    <span>Booking Type</span>
                  </h3>
                  <div className="type-grid">
                    {bookingTypes.map((type) => (
                      <div 
                        key={type.id}
                        className={`type-card ${bookingType === type.id ? 'active' : ''}`}
                        onClick={() => {
                          setBookingType(type.id);
                          setDestination("");
                          setFromCity("");
                          setArea("");
                          setSelectedOption("");
                          setTotalCost("");
                          setAutoCalculated(false);
                        }}
                        style={{ '--type-color': type.color }}
                      >
                        <div className="type-icon">
                          <FontAwesomeIcon icon={type.icon} />
                        </div>
                        <span>{type.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {(bookingType === "rental" || bookingType === "hotels") && (
                  <div className="purpose-container">
                    <h3 className="section-title">
                      <FontAwesomeIcon icon={faBriefcase} />
                      <span>Trip Purpose</span>
                    </h3>
                    <div className="purpose-grid">
                      {tripPurposes.map((purpose) => (
                        <button
                          key={purpose.id}
                          type="button"
                          className={`purpose-item ${tripPurpose === purpose.id ? 'active' : ''}`}
                          onClick={() => setTripPurpose(purpose.id)}
                          style={{ '--purpose-color': purpose.color }}
                        >
                          <FontAwesomeIcon icon={purpose.icon} />
                          <span>{purpose.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {bookingType === 'flights' && (
                  <div className="form-row">
                    <div className="input-group">
                      <label>
                        <FontAwesomeIcon icon={faLocationDot} />
                        <span>Departure City</span>
                      </label>
                      <div className="select-wrapper">
                        <select 
                          value={fromCity} 
                          onChange={(e) => setFromCity(e.target.value)} 
                          required
                        >
                          <option value="">Select departure city</option>
                          {getCitiesForType().map(city => (
                            <option key={`from-${city}`} value={city}>
                              {city}
                            </option>
                          ))}
                        </select>
                        <FontAwesomeIcon icon={faPlane} className="select-icon" />
                      </div>
                    </div>

                    <div className="input-group">
                      <label>
                        <FontAwesomeIcon icon={faLocationDot} />
                        <span>Destination City</span>
                      </label>
                      <div className="select-wrapper">
                        <select 
                          value={destination} 
                          onChange={(e) => setDestination(e.target.value)} 
                          required
                        >
                          <option value="">Select destination</option>
                          {getCitiesForType().map(city => (
                            <option key={`to-${city}`} value={city}>
                              {city}
                            </option>
                          ))}
                        </select>
                        <FontAwesomeIcon icon={faLocationDot} className="select-icon" />
                      </div>
                    </div>
                  </div>
                )}

                {bookingType !== 'flights' && (
                  <>
                    <div className="input-group">
                      <label>
                        <FontAwesomeIcon icon={faLocationDot} />
                        <span>Destination City</span>
                      </label>
                      <div className="select-wrapper">
                        <select 
                          value={destination} 
                          onChange={(e) => setDestination(e.target.value)} 
                          required
                        >
                          <option value="">Select city</option>
                          {getCitiesForType().map(city => (
                            <option key={city} value={city}>{city}</option>
                          ))}
                        </select>
                        <FontAwesomeIcon icon={faLocationDot} className="select-icon" />
                      </div>
                    </div>

                    {destination && (
                      <div className="input-group">
                        <label>
                          <FontAwesomeIcon icon={faLocationDot} />
                          <span>Specific Location/Area</span>
                        </label>
                        {availableAreas.length > 0 ? (
                          <div className="select-wrapper">
                            <select 
                              value={area} 
                              onChange={(e) => setArea(e.target.value)} 
                              required
                            >
                              <option value="">Select area</option>
                              {availableAreas.map(areaItem => (
                                <option key={areaItem} value={areaItem}>
                                  {areaItem}
                                </option>
                              ))}
                            </select>
                            <FontAwesomeIcon icon={faLocationDot} className="select-icon" />
                          </div>
                        ) : (
                          <input 
                            type="text" 
                            placeholder={`Enter specific location in ${destination}`}
                            value={area}
                            onChange={(e) => setArea(e.target.value)}
                            required
                          />
                        )}
                      </div>
                    )}

                    {bookingType === "hotels" && destination && (
                      <div className="input-group">
                        <label>
                          <FontAwesomeIcon icon={faHotel} />
                          <span>Select Hotel</span>
                        </label>
                        {availableOptionsWithPrices.length > 0 ? (
                          <div className="select-wrapper with-price">
                            <select 
                              value={selectedOption} 
                              onChange={(e) => setSelectedOption(e.target.value)} 
                              required
                            >
                              <option value="">Choose a hotel</option>
                              {availableOptionsWithPrices.map(hotel => (
                                <option key={hotel.name} value={hotel.name}>
                                  {hotel.name} - {formatPrice(hotel.price)} per night
                                </option>
                              ))}
                            </select>
                            <FontAwesomeIcon icon={faStar} className="select-icon" />
                          </div>
                        ) : (
                          <input 
                            type="text" 
                            placeholder={`Enter hotel name`}
                            value={selectedOption}
                            onChange={(e) => setSelectedOption(e.target.value)}
                            required
                          />
                        )}
                      </div>
                    )}

                    {bookingType === "rental" && destination && (
                      <div className="input-group">
                        <label>
                          <FontAwesomeIcon icon={faCar} />
                          <span>Rental Company</span>
                        </label>
                        {availableOptionsWithPrices.length > 0 ? (
                          <div className="select-wrapper with-price">
                            <select 
                              value={selectedOption} 
                              onChange={(e) => setSelectedOption(e.target.value)} 
                              required
                            >
                              <option value="">Select company</option>
                              {availableOptionsWithPrices.map(company => (
                                <option key={company.name} value={company.name}>
                                  {company.name} - {formatPrice(company.price)} per day
                                </option>
                              ))}
                            </select>
                            <FontAwesomeIcon icon={faCar} className="select-icon" />
                          </div>
                        ) : (
                          <input 
                            type="text" 
                            placeholder={`Enter rental company`}
                            value={selectedOption}
                            onChange={(e) => setSelectedOption(e.target.value)}
                            required
                          />
                        )}
                      </div>
                    )}
                  </>
                )}

                <div className="form-row">
                  <div className="input-group">
                    <label>
                      <FontAwesomeIcon icon={faCalendarDay} />
                      <span>Travel Date</span>
                    </label>
                    <input 
                      type="date" 
                      value={travelDate} 
                      onChange={(e) => setTravelDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      required
                    />
                    {travelDate && (
                      <div className="date-note">
                        <FontAwesomeIcon icon={faCalculator} />
                        <small>Price calculated for {new Date(travelDate).toLocaleDateString('en-US', { weekday: 'long' })}</small>
                      </div>
                    )}
                  </div>

                  <div className="input-group">
                    <label>
                      <FontAwesomeIcon icon={faUsers} />
                      <span>Number of Travelers</span>
                      {discount > 0 && (
                        <span className="discount-badge">
                          <FontAwesomeIcon icon={faPercent} /> {discount}% off
                        </span>
                      )}
                    </label>
                    <div className="counter-control">
                      <button 
                        type="button" 
                        className="counter-btn"
                        onClick={() => setNumPeople(Math.max(1, numPeople - 1))}
                      >
                        -
                      </button>
                      <div className="counter-value">
                        <span>{numPeople}</span>
                        <small>Travelers</small>
                      </div>
                      <button 
                        type="button" 
                        className="counter-btn"
                        onClick={() => setNumPeople(numPeople + 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <div className="input-group">
                  <label>
                    <FontAwesomeIcon icon={faMoneyBillWave} />
                    <span>Total Cost (PKR)</span>
                    {calculating && (
                      <span className="calculating-badge">
                        <FontAwesomeIcon icon={faSync} spin /> Calculating...
                      </span>
                    )}
                    {autoCalculated && totalCost && !calculating && (
                      <span className="auto-calculated-badge">
                        <FontAwesomeIcon icon={faCalculator} /> Auto-calculated
                      </span>
                    )}
                  </label>
                  <div className="cost-input-container">
                    <div className="cost-input-wrapper">
                      <input 
                        type="number" 
                        placeholder="Will calculate automatically..."
                        value={totalCost}
                        onChange={handleTotalCostChange}
                        required
                      />
                      <button 
                        className="recalculate-btn"
                        onClick={recalculateCost}
                        title="Recalculate based on selections"
                        type="button"
                      >
                        <FontAwesomeIcon icon={faSync} />
                      </button>
                    </div>
                    {totalCost && (
                      <div className="cost-display">
                        <span className="cost-formatted">PKR {parseFloat(totalCost || 0).toLocaleString('en-PK')}</span>
                      </div>
                    )}
                  </div>
                  {totalCost && (
                    <div className="cost-breakdown">
                      <small>
                        <FontAwesomeIcon icon={faTag} /> 
                        {bookingType === "flights" && ` ${numPeople} tickets × PKR ${Math.round(parseFloat(totalCost)/numPeople).toLocaleString()} each`}
                        {bookingType === "hotels" && ` ${Math.ceil(numPeople/2)} rooms × 2 nights`}
                        {bookingType === "rental" && ` 3 days rental`}
                        {bookingType === "buses" && ` ${numPeople} seats`}
                      </small>
                    </div>
                  )}
                </div>

                <div className="payment-options">
                  <div className="split-toggle">
                    <label className="toggle-label">
                      <input 
                        type="checkbox" 
                        checked={splitPayment}
                        onChange={() => {
                          setSplitPayment(!splitPayment);
                          // Clear errors when toggling
                          setErrors({});
                        }}
                      />
                      <div className="toggle-slider"></div>
                    </label>
                    <div className="toggle-content">
                      <strong>Split Payment Among Travelers</strong>
                      <small>Each traveler pays their share separately. Requires details for all travelers.</small>
                    </div>
                  </div>
                  
                  {splitPayment && totalCost && (
                    <div className="split-details">
                      <div className="cost-breakdown">
                        <span>Per Person Cost:</span>
                        <strong>PKR {calculatePerPerson()}</strong>
                      </div>
                    </div>
                  )}
                </div>

                <button className="btn-primary btn-next" onClick={handleNext}>
                  Continue to Traveler Details
                  <FontAwesomeIcon icon={faArrowRight} />
                </button>
              </div>
            ) : step === 2 ? renderStep2() : renderStep3()}
          </div>

          <div className="right-panel">
            <div className="benefits-card">
              <div className="benefits-header">
                <h3>
                  <FontAwesomeIcon icon={faUserGroup} />
                  <span>Group Booking Benefits</span>
                </h3>
              </div>
              
              <div className="benefits-list">
                <div className="benefit-item">
                  <div className="benefit-icon" style={{ backgroundColor: '#3B82F620', color: '#3B82F6' }}>
                    <FontAwesomeIcon icon={faPercent} />
                  </div>
                  <div className="benefit-content">
                    <h4>Group Discounts</h4>
                    <p>Up to 15% discount for groups of 4+ travelers</p>
                  </div>
                </div>

                <div className="benefit-item">
                  <div className="benefit-icon" style={{ backgroundColor: '#10B98120', color: '#10B981' }}>
                    <FontAwesomeIcon icon={faMoneyBillWave} />
                  </div>
                  <div className="benefit-content">
                    <h4>Split Payments</h4>
                    <p>Easy payment splitting among all travelers</p>
                  </div>
                </div>

                <div className="benefit-item">
                  <div className="benefit-icon" style={{ backgroundColor: '#8B5CF620', color: '#8B5CF6' }}>
                    <FontAwesomeIcon icon={faUsers} />
                  </div>
                  <div className="benefit-content">
                    <h4>Group Management</h4>
                    <p>Manage all bookings from one dashboard</p>
                  </div>
                </div>

                <div className="benefit-item">
                  <div className="benefit-icon" style={{ backgroundColor: '#F59E0B20', color: '#F59E0B' }}>
                    <FontAwesomeIcon icon={faCheckCircle} />
                  </div>
                  <div className="benefit-content">
                    <h4>Priority Support</h4>
                    <p>Dedicated support for group bookings</p>
                  </div>
                </div>
              </div>

              <div className="quick-stat">
                <div className="stat">
                  <span className="stat-values">{numPeople}</span>
                  <span className="stat-labels">Travelers</span>
                </div>
                <div className="stat">
                  <span className="stat-values">{discount}%</span>
                  <span className="stat-labels">Discount</span>
                </div>
                <div className="stat">
                  <span className="stat-values">PKR {calculateFinalAmount() || "0"}</span>
                  <span className="stat-labels">Total</span>
                </div>
              </div>
            </div>

            <div className="image-container">
              <img src={groupImg} alt="Group Travel" />
              <div className="image-overlay">
                <h4>Travel Together, Save Together!</h4>
                <p>Enjoy exclusive group rates and seamless booking experience</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroupBooking;