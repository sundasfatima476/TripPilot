import React, { useState, useEffect, useMemo } from "react";
import "./Booking.css";
import axios from "axios";
import { useNavigate, useLocation } from 'react-router-dom';
import flight1 from './images/icon15.jpeg';
import flight2 from './images/flight3.jpg';
import hotel1 from './images/hotel1.jpg';
import hotel2 from './images/hotel2.jpg';
import car1 from './images/icon17.jpg';
import car2 from './images/car4.jpg';
import bus1 from './images/bus2.jpg';
import bus2 from './images/bus1.jpg';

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

//   Get today's date in YYYY-MM-DD format
const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

//   Get tomorrow's date
const getTomorrowDate = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const year = tomorrow.getFullYear();
  const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const day = String(tomorrow.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

//   Get current date-time for datetime-local input
const getCurrentDateTime = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

//   Validate date (should not be in past)
const validateDate = (dateString, isDateTime = false) => {
  if (!dateString) return false;

  const inputDate = new Date(dateString);
  const now = new Date();

  if (isDateTime) {
    return inputDate >= now;
  }

  // For date-only inputs, compare dates (ignore time)
  const inputDateOnly = new Date(inputDate.getFullYear(), inputDate.getMonth(), inputDate.getDate());
  const nowDateOnly = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  return inputDateOnly >= nowDateOnly;
};

//   Validate check-in vs check-out
const validateCheckout = (checkin, checkout) => {
  if (!checkin || !checkout) return true;
  return new Date(checkout) > new Date(checkin);
};

//   Validate return date vs departure date
const validateReturnDate = (departure, returnDate) => {
  if (!departure || !returnDate) return true;
  return new Date(returnDate) >= new Date(departure);
};

//   Parse package duration to get number of nights/days
const parsePackageDuration = (duration) => {
  if (!duration) return { nights: 2, days: 3 }; // Default
  
  const nightsMatch = duration.match(/(\d+)\s*Nights?/i);
  const daysMatch = duration.match(/(\d+)\s*Days?/i);
  
  const nights = nightsMatch ? parseInt(nightsMatch[1]) : 2;
  const days = daysMatch ? parseInt(daysMatch[1]) : nights + 1;
  
  return { nights, days };
};

const Booking = () => {
  
useEffect(() => {
    window.scrollTo(0, 0);
  }, []);


  const location = useLocation();
  const [activeTab, setActiveTab] = useState("flights");
  const [currentImage, setCurrentImage] = useState(0);
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedArea, setSelectedArea] = useState("");
  const [formInputs, setFormInputs] = useState({});
  const [dateErrors, setDateErrors] = useState({});
  const [packageData, setPackageData] = useState(null);
  const navigate = useNavigate();

  const baseURL = window.location.hostname === "localhost" ? "http://localhost:5000" : "";

  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const today = getTodayDate();
  const tomorrow = getTomorrowDate();
  const currentDateTime = getCurrentDateTime();

  //   Cities with airports
  const citiesWithAirports = useMemo(() => [
    "Islamabad (ISB)", "Karachi (KHI)", "Lahore (LHE)", "Peshawar (PEW)", "Quetta (UET)",
    "Faisalabad (LYP)", "Multan (MUX)", "Sialkot (SKT)", "Bahawalpur (BHV)",
    "Gwadar (GWD)", "Sukkur (SKZ)", "Chitral (CJL)", "Gilgit (GIL)", "Rahim Yar Khan (RYK)"
  ], []);

  //   Areas and famous hotels for each city
  const cityAreasAndHotels = useMemo(() => ({
    "Islamabad": {
      areas: ["F-6", "F-7", "G-6", "G-7", "Blue Area", "E-7", "I-8", "DHA Phase 2"],
      hotels: ["Serena Hotel", "Islamabad Marriott", "Ramada by Wyndham", "Pearl Continental", "Best Western"]
    },
    "Karachi": {
      areas: ["Clifton", "DHA", "Gulshan-e-Iqbal", "Saddar", "North Nazimabad", "Defence"],
      hotels: ["Avari Towers", "Pearl Continental", "Marriott", "Beach Luxury", "Ramada"]
    },
    "Lahore": {
      areas: ["Gulberg", "DHA", "Bahria Town", "Model Town", "Johar Town", "Liberty Market"],
      hotels: ["Pearl Continental", "Nishat Hotel", "Avari", "Royal Swiss", "Hospitality Inn"]
    },
    "Rawalpindi": {
      areas: ["Saddar", "Bahria Town", "DHA", "G-10", "G-9", "Raja Bazaar"],
      hotels: ["Pearl Continental", "Hotel de Papae", "Flashman's Hotel", "Ramada"]
    },
    "Faisalabad": {
      areas: ["D-Ground", "Kohinoor City", "Jaranwala Road", "Peoples Colony", "Madina Town"],
      hotels: ["Hotel One", "Chenab Club", "Serena", "Royalton", "Grand"]
    },
    "Multan": {
      areas: ["Bosan Road", "LMQ Road", "Shah Rukn-e-Alam", "Gulgasht", "Cantt"],
      hotels: ["Ramada", "Hotel One", "Avari", "Royalton", "Chenab"]
    },
    "Peshawar": {
      areas: ["University Town", "Hayatabad", "Cantt", "Saddar", "Ring Road"],
      hotels: ["Pearl Continental", "Shelton's Rezidor", "Dean's", "Grand"]
    },
    "Quetta": {
      areas: ["Jinnah Town", "Samungli Road", "Airport Road", "Cantt", "Hannah Road"],
      hotels: ["Serena", "Bloomstar", "Lourdes", "Quetta Inn"]
    },
    "Murree": {
      areas: ["Mall Road", "Kashmir Point", "Pindi Point", "Bhurban", "GPO"],
      hotels: ["Lockwood Hotel", "Swiss Hotel", "Shangrila Resort", "Pearl Continental Bhurban"]
    },
    "Mingora": {
      areas: ["Mingora City", "Fizagat", "Malam Jabba Road", "Bahrin"],
      hotels: ["Faisal Hotel", "Swat Continental", "Al-Noor Hotel", "Malam Jabba Resort"]
    },
    "Muzaffarabad": {
      areas: ["Muzaffarabad City", "Chattar", "Kohala", "Upper Neelum"],
      hotels: ["Neelum View Hotel", "Deodar Hotel", "Kashmir Inn", "Shounter Resort"]
    },
    "Gilgit": {
      areas: ["Gilgit City", "Jutial", "Nomal", "Minawar"],
      hotels: ["Serena Gilgit", "PTDC Motel", "Hunza Inn", "Gilgit Continental"]
    },
    "Hunza": {
      areas: ["Karimabad", "Aliabad", "Gulmit", "Passu", "Hussaini"],
      hotels: ["Hunza Serena Inn", "Eagle's Nest Hotel", "Darbar Hotel", "Hill Top Hotel"]
    }
  }), []);

  //   All Pakistani cities (for buses)
  const pakistaniCities = useMemo(() => [
    "Islamabad", "Karachi", "Lahore", "Peshawar", "Quetta", "Rawalpindi",
    "Faisalabad", "Multan", "Sialkot", "Bahawalpur", "Sargodha",
    "Sukkur", "Larkana", "Jhang", "Rahim Yar Khan", "Hyderabad",
    "Mardan", "Gujrat", "Mingora", "Nawabshah", "Chiniot", "Kamoke",
    "Kotli", "Khanpur", "Dadu", "Gujranwala", "Abbottabad", "Muzaffarabad",
    "Murree", "Gilgit", "Hunza"
  ], []);

  //   Bus stations/areas for cities
  const busStations = useMemo(() => ({
    "Islamabad": ["Pirwadhai Bus Stand", "Faizabad Bus Terminal", "Zero Point"],
    "Karachi": ["Sohrab Goth", "Gulshan-e-Iqbal", "Tower", "Saddar"],
    "Lahore": ["Thokar Niaz Baig", "Bund Road", "Jalo Mor", "Shahdara"],
    "Rawalpindi": ["Pirwadhai", "Raja Bazaar", "Sadr"],
    "Faisalabad": ["Canal Road", "D-Ground", "Jaranwala Road"],
    "Multan": ["Bosan Road", "LMQ Road", "Cantt"],
    "Peshawar": ["Karkhano", "University Road", "Sadr"],
    "Quetta": ["Meezan Chowk", "Joint Road", "Saryab Road"],
    "Bahawalpur": ["Circular Road", "Model Town", "Cantt"],
    "Hyderabad": ["Hala Road", "Qasim Chowk", "Latifabad"],
    "Murree": ["Mall Road", "General Bus Stand", "Kashmir Point"],
    "Mingora": ["Mingora Bus Terminal", "Fizagat", "Main City"],
    "Muzaffarabad": ["Muzaffarabad Bus Stand", "Chattar", "Kohala Bridge"],
    "Gilgit": ["Gilgit Bus Terminal", "Jutial", "Central Bus Stand"],
    "Hunza": ["Karimabad Bus Stop", "Aliabad", "Central Hunza"]
  }), []);

  const images = useMemo(() => ({
    flights: [flight1, flight2],
    hotels: [hotel1, hotel2],
    cars: [car1, car2],
    buses: [bus1, bus2],
  }), []);

  //   Process package data when coming from PackageDetail
  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
      
      // Check if we have package data
      if (location.state.packageData) {
        setPackageData(location.state.packageData);
        
        // Auto-populate form based on package type
        const packageInfo = location.state.packageData;
        
        // Extract city from package name - improved mapping
        let packageCity = "";
        let packageHotel = null;
        
        if (packageInfo.name.includes("Murree")) {
          packageCity = "Murree";
          if (packageInfo.name.includes("Lockwood")) packageHotel = "Lockwood Hotel";
          else if (packageInfo.name.includes("Swiss")) packageHotel = "Swiss Hotel";
          else if (packageInfo.name.includes("Shangrila")) packageHotel = "Shangrila Resort";
          else if (packageInfo.name.includes("Pearl")) packageHotel = "Pearl Continental Bhurban";
        }
        else if (packageInfo.name.includes("Hunza")) {
          packageCity = "Hunza";
          if (packageInfo.name.includes("Serena")) packageHotel = "Hunza Serena Inn";
          else if (packageInfo.name.includes("Eagle")) packageHotel = "Eagle's Nest Hotel";
        }
        else if (packageInfo.name.includes("Karachi")) {
          packageCity = "Karachi";
          if (packageInfo.name.includes("Avari")) packageHotel = "Avari Towers";
          else if (packageInfo.name.includes("Pearl")) packageHotel = "Pearl Continental";
        }
        else if (packageInfo.name.includes("Lahore")) {
          packageCity = "Lahore";
          if (packageInfo.name.includes("Pearl")) packageHotel = "Pearl Continental";
          else if (packageInfo.name.includes("Nishat")) packageHotel = "Nishat Hotel";
        }
        else if (packageInfo.name.includes("Islamabad")) {
          packageCity = "Islamabad";
          if (packageInfo.name.includes("Serena")) packageHotel = "Serena Hotel";
          else if (packageInfo.name.includes("Marriott")) packageHotel = "Islamabad Marriott";
        }
        else if (packageInfo.name.includes("Swat")) packageCity = "Mingora";
        else if (packageInfo.name.includes("Neelum")) packageCity = "Muzaffarabad";
        else if (packageInfo.name.includes("Gilgit")) packageCity = "Gilgit";
        
        // Create pre-filled form data based on tab
        const prefilledData = {};
        
        if (location.state.activeTab === 'hotels') {
          prefilledData.city = packageCity;
          prefilledData.travelers = "2"; // Default for package
          prefilledData.rooms = "1";
          
          // Auto-select area if city exists
          if (packageCity && cityAreasAndHotels[packageCity]) {
            setSelectedCity(packageCity);
            if (cityAreasAndHotels[packageCity].areas.length > 0) {
              prefilledData.area = cityAreasAndHotels[packageCity].areas[0];
            }
          }
          
          // Auto-select hotel if it matches a known hotel
          if (packageHotel) {
            prefilledData.hotel = packageHotel;
          }
          
          // Parse package duration and set initial dates
          if (packageInfo.duration) {
            const { nights } = parsePackageDuration(packageInfo.duration);
            // Don't set checkin date automatically - let user choose
            // But store nights for later calculation
            prefilledData.packageNights = nights;
          }
        } 
        else if (location.state.activeTab === 'buses') {
          // For bus travel to the destination - DON'T auto-select FROM city
          // Let user manually select from city
          prefilledData.toCity = packageCity;
          prefilledData.travelers = "2";
          prefilledData.tripType = "round-trip"; // Set as round trip for packages
          
          // Set boarding point based on destination
          if (busStations[packageCity]) {
            prefilledData.boardingPoint = busStations[packageCity][0];
          }
          
          // Parse package duration for return date calculation
          if (packageInfo.duration) {
            const { days } = parsePackageDuration(packageInfo.duration);
            prefilledData.packageDays = days;
          }
        }
        else if (location.state.activeTab === 'cars') {
          prefilledData.city = packageCity;
          prefilledData.purpose = "tour";
          prefilledData.pickupArea = packageCity && cityAreasAndHotels[packageCity] 
            ? cityAreasAndHotels[packageCity]?.areas[0] 
            : "";
        }
        
        setFormInputs(prefilledData);
      }
    }
  }, [location, cityAreasAndHotels, busStations]);

  const handleGroupBooking = () => {
    setActiveTab("group");
  };

  useEffect(() => {
    if (activeTab === "group") {
      navigate("/GroupBooking", {
        state: {
          serviceType: "group",
          currentInputs: formInputs,
          packageData: packageData
        }
      });
    }
  }, [activeTab, navigate, formInputs, packageData]);

  //   Date validation for each field
  const validateAllDates = () => {
    const errors = {};

    switch (activeTab) {
      case "flights":
        if (formInputs.departure && !validateDate(formInputs.departure, false)) {
          errors.departure = "Departure date cannot be in the past";
        }
        if (formInputs.return && formInputs.departure && !validateReturnDate(formInputs.departure, formInputs.return)) {
          errors.return = "Return date cannot be before departure date";
        }
        break;

      case "hotels":
        if (formInputs.checkin && !validateDate(formInputs.checkin, false)) {
          errors.checkin = "Check-in date cannot be in the past";
        }
        if (formInputs.checkout && formInputs.checkin && !validateCheckout(formInputs.checkin, formInputs.checkout)) {
          errors.checkout = "Check-out date must be after check-in date";
        }
        if (formInputs.checkout && !validateDate(formInputs.checkout, false)) {
          errors.checkout = "Check-out date cannot be in the past";
        }
        break;

      case "cars":
        if (formInputs.pickupDateTime && !validateDate(formInputs.pickupDateTime, true)) {
          errors.pickupDateTime = "Pickup date/time cannot be in the past";
        }
        if (formInputs.returnDateTime && formInputs.pickupDateTime &&
          new Date(formInputs.returnDateTime) <= new Date(formInputs.pickupDateTime)) {
          errors.returnDateTime = "Return date/time must be after pickup";
        }
        break;

      case "buses":
        if (formInputs.travelDate && !validateDate(formInputs.travelDate, false)) {
          errors.travelDate = "Travel date cannot be in the past";
        }
        if (formInputs.returnDate && formInputs.travelDate && 
            new Date(formInputs.returnDate) < new Date(formInputs.travelDate)) {
          errors.returnDate = "Return date cannot be before departure date";
        }
        break;
    }

    setDateErrors(errors);
    return Object.keys(errors).length === 0;
  };

  
//   New handleBooking function to save pending status to DB
  const handleBooking = async () => {
    if (!currentUser) {
      alert("Please login to book a trip");
      navigate("/login");
      return;
    }

    try {
      // --- Calculate Price ---
      let price = 0;
      switch (activeTab) {
        case "flights":
          price = 15000 * (parseInt(formInputs.travelers) || 1);
          break;
        case "hotels":
          const nights = calculateNights(formInputs.checkin, formInputs.checkout);
          price = 5000 * nights * (parseInt(formInputs.rooms) || 1);
          break;
        case "cars":
          const days = calculateDays(formInputs.pickupDateTime, formInputs.returnDateTime);
          let multiplier = 1;
          if (formInputs.purpose === 'business') multiplier = 1.5;
          else if (formInputs.purpose === 'wedding') multiplier = 2;
          else if (formInputs.purpose === 'airport') multiplier = 1.2;
          else if (formInputs.purpose === 'tour') multiplier = 1.3;
          price = 3000 * days * multiplier;
          break;
        case "buses":
          price = 2000 * (parseInt(formInputs.travelers) || 1);
          if (formInputs.tripType === "round-trip" || formInputs.returnDate) price *= 2;
          break;
      }

       console.log(" Calculated price:", price);
      // 1. Create the pending booking in DB
    const response = await axios.post(`${baseURL}/api/bookings/initiate`, {
      tab: activeTab,
      formData: formInputs,
      userEmail: currentUser.email,
      totalAmount: price,
      price: price,  //   ADD THIS LINE - save price to booking
      packageName: packageData?.name || null
    });

    console.log(" Booking response:", response.data);

  // Inside handleBooking in Booking.js
if (response.data.success) {
  navigate("/payment", {
    state: {
      // payment.js expects 'type' and 'bookingForm'
      type: activeTab, 
      bookingForm: formInputs, 
      calculatedTotal: price, 
        totalPrice: price,       
      amount: price,  
      bookingId: response.data.bookingId, // The new ID from DB
      // If payment.js uses 'item', include it too
      item: formInputs 
    }
  });
}
    } catch (error) {
      console.error("Error saving pending booking:", error);
      alert("Failed to initiate booking. Please try again.");
    }
  };
  //   Update validation on form change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const updatedInputs = { ...formInputs, [name]: value };
    
    // Clear error for this field
    if (dateErrors[name]) {
      const newErrors = { ...dateErrors };
      delete newErrors[name];
      setDateErrors(newErrors);
    }

    if (name === "city") {
      setSelectedCity(value);
      setSelectedArea("");
    }

    if (name === "area") {
      setSelectedArea(value);
    }
    
    // AUTO-CALCULATE CHECKOUT DATE FOR HOTELS
    if (name === "checkin") {
      // Case 1: Package selected - use package duration from packageData
      if (packageData && packageData.duration) {
        const { nights } = parsePackageDuration(packageData.duration);
        if (value && nights) {
          const checkinDate = new Date(value);
          const checkoutDate = new Date(checkinDate);
          checkoutDate.setDate(checkinDate.getDate() + nights);
          // const checkoutDateStr = checkoutDate.toISOString().split('T')[0];
          
          // updatedInputs.checkout = checkoutDateStr;
          updatedInputs.checkout = checkoutDate.toISOString().split('T')[0];
          
        }
      }
      // Case 2: Manual nights selected
      else  {
        const nights = parseInt(updatedInputs.nights || formInputs.nights|| "1") || 1 ;
        if (value) {
          const checkinDate = new Date(value);
          const checkoutDate = new Date(checkinDate);
          checkoutDate.setDate(checkinDate.getDate() + nights);
          // const checkoutDateStr = checkoutDate.toISOString().split('T')[0];
          
          // updatedInputs.checkout = checkoutDateStr;
          updatedInputs.checkout = checkoutDate.toISOString().split('T')[0];
        }
      }
    }
    
    // When nights change, recalculate checkout if checkin exists
    if (name === "nights" && formInputs.checkin) {
      const nights = parseInt(value) || 1;
      const checkinDate = new Date(formInputs.checkin);
      const checkoutDate = new Date(checkinDate);
      checkoutDate.setDate(checkinDate.getDate() + nights);
      const checkoutDateStr = checkoutDate.toISOString().split('T')[0];
      
      updatedInputs.checkout = checkoutDateStr;
    }
    
    // AUTO-CALCULATE RETURN DATE FOR BUSES
    if (name === "travelDate") {
      // Case 1: Package selected - use package duration
      if (packageData && packageData.duration) {
        const { days } = parsePackageDuration(packageData.duration);
        if (value && days) {
          const travelDate = new Date(value);
          const returnDate = new Date(travelDate);
          returnDate.setDate(travelDate.getDate() + days - 1); // -1 because travel day counts as day 1
          const returnDateStr = returnDate.toISOString().split('T')[0];
          
          updatedInputs.returnDate = returnDateStr;
        }
      }
      // Case 2: Manual trip with round trip selected
      else if (formInputs.tripType === "round-trip") {
        // Default to next day if no return date or if it's before travel date
        if (!formInputs.returnDate || (formInputs.returnDate && new Date(formInputs.returnDate) < new Date(value))) {
          const travelDate = new Date(value);
          const returnDate = new Date(travelDate);
          returnDate.setDate(travelDate.getDate() + 1); // Default to next day
          const returnDateStr = returnDate.toISOString().split('T')[0];
          
          updatedInputs.returnDate = returnDateStr;
        }
      }
    }
    
    // AUTO-CALCULATE CAR RETURN TIME
    if (name === "pickupDateTime" && formInputs.rentalDays) {
      const days = parseInt(formInputs.rentalDays) || 1;
      if (value && days) {
        const pickupDate = new Date(value);
        const returnDate = new Date(pickupDate);
        returnDate.setDate(pickupDate.getDate() + days);
        
        // Format as datetime-local string
        const year = returnDate.getFullYear();
        const month = String(returnDate.getMonth() + 1).padStart(2, '0');
        const day = String(returnDate.getDate()).padStart(2, '0');
        const hours = String(returnDate.getHours()).padStart(2, '0');
        const minutes = String(returnDate.getMinutes()).padStart(2, '0');
        const returnDateTimeStr = `${year}-${month}-${day}T${hours}:${minutes}`;
        
        updatedInputs.returnDateTime = returnDateTimeStr;
      }
    }
    
    if (name === "rentalDays" && formInputs.pickupDateTime) {
      const days = parseInt(value) || 1;
      const pickupDate = new Date(formInputs.pickupDateTime);
      const returnDate = new Date(pickupDate);
      returnDate.setDate(pickupDate.getDate() + days);
      
      const year = returnDate.getFullYear();
      const month = String(returnDate.getMonth() + 1).padStart(2, '0');
      const day = String(returnDate.getDate()).padStart(2, '0');
      const hours = String(returnDate.getHours()).padStart(2, '0');
      const minutes = String(returnDate.getMinutes()).padStart(2, '0');
      const returnDateTimeStr = `${year}-${month}-${day}T${hours}:${minutes}`;
      
      updatedInputs.returnDateTime = returnDateTimeStr;
    }

    setFormInputs(updatedInputs);
  };

  const renderForm = () => {
    switch (activeTab) {
      case "flights":
        return (
          <>
            <div className="form-text">
              <label>From</label>
              <select 
                name="from" 
                onChange={handleInputChange} 
                value={formInputs.from || ""} 
                required
              >
                <option value="" disabled>Select departure city</option>
                {citiesWithAirports.map((city, index) => (
                  <option key={index} value={city}>{city}</option>
                ))}
              </select>
            </div>
            <div className="form-text">
              <label>To</label>
              <select 
                name="to" 
                onChange={handleInputChange} 
                value={formInputs.to || ""} 
                required
              >
                <option value="" disabled>Select destination</option>
                {citiesWithAirports.map((city, index) => (
                  <option key={index} value={city}>{city}</option>
                ))}
              </select>
            </div>
            <div className="form-text">
              <label>Departure Date *</label>
              <input
                type="date"
                name="departure"
                onChange={handleInputChange}
                value={formInputs.departure || ""}
                min={today}
                required
              />
              {dateErrors.departure && <span className="error-message">{dateErrors.departure}</span>}
            </div>
            <div className="form-text">
              <label>Return Date (Optional)</label>
              <input
                type="date"
                name="return"
                onChange={handleInputChange}
                value={formInputs.return || ""}
                min={formInputs.departure || today}
              />
              {dateErrors.return && <span className="error-message">{dateErrors.return}</span>}
            </div>
          </>
        );

      case "hotels":
        return (
          <>
            <div className="form-text">
              <label>City</label>
              <select
                name="city"
                onChange={handleInputChange}
                value={formInputs.city || ""}
                required
              >
                <option value="" disabled>Select city</option>
                {Object.keys(cityAreasAndHotels).map((city, index) => (
                  <option key={index} value={city}>{city}</option>
                ))}
              </select>
            </div>

            {formInputs.city && (
              <div className="form-text">
                <label>Area/Location</label>
                <select
                  name="area"
                  onChange={handleInputChange}
                  value={formInputs.area || ""}
                  required
                >
                  <option value="" disabled>Select area</option>
                  {cityAreasAndHotels[formInputs.city]?.areas.map((area, index) => (
                    <option key={index} value={area}>{area}</option>
                  ))}
                </select>
              </div>
            )}

            {formInputs.city && (
              <div className="form-text">
                <label>Preferred Hotel</label>
                <select 
                  name="hotel" 
                  onChange={handleInputChange}
                  value={formInputs.hotel || ""}
                >
                  <option value="">Any Hotel</option>
                  {cityAreasAndHotels[formInputs.city]?.hotels.map((hotel, index) => (
                    <option key={index} value={hotel}>{hotel}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Show package duration info if package is selected */}
            {/* {packageData && packageData.duration && (
              <div className="package-info-box">
                <p><strong>Package Duration:</strong> {packageData.duration}</p>
                <p className="info-text">Check-out date will auto-calculate when you select check-in date</p>
              </div>
            )} */}

            {/* Show nights input only if no package is selected */}
            {!packageData && (
              <div className="form-text">
                <label>Number of Nights</label>
                <select
                  name="nights"
                  onChange={handleInputChange}
                  value={formInputs.nights || "1"}
                >
                  <option value="1">1 Night</option>
                  <option value="2">2 Nights</option>
                  <option value="3">3 Nights</option>
                  <option value="4">4 Nights</option>
                  <option value="5">5 Nights</option>
                  <option value="6">6 Nights</option>
                  <option value="7">7 Nights</option>
                </select>
                {/* <small className="helper-text">Check-out date will auto-calculate</small> */}
              </div>
            )}

            <div className="form-text">
              <label>Check-in Date *</label>
              <input
                type="date"
                name="checkin"
                onChange={handleInputChange}
                value={formInputs.checkin || ""}
                min={today}
                required
              />
              {dateErrors.checkin && <span className="error-message">{dateErrors.checkin}</span>}
            </div>
            
            <div className="form-text">
              <label>Check-out Date *</label>
              <input
                type="date"
                name="checkout"
                onChange={handleInputChange}
                value={formInputs.checkout || ""}
                min={formInputs.checkin || tomorrow}
                required
                readOnly={!!packageData} // Make read-only if package is selected (auto-calculated)
                className={packageData ? "auto-calculated" : ""}
              />
              {formInputs.checkout && packageData && (
                <small className="auto-calc-indicator">
                
                </small>
              )}
              {!packageData && formInputs.checkout && formInputs.nights && (
                <small className="auto-calc-indicator">
                  Auto-calculated based on {formInputs.nights} {formInputs.nights === '1' ? 'night' : 'nights'}
                </small>
              )}
              {dateErrors.checkout && <span className="error-message">{dateErrors.checkout}</span>}
            </div>
          </>
        );

      case "buses":
        return (
          <>
            <div className="form-text">
              <label>From City</label>
              <select 
                name="fromCity" 
                onChange={handleInputChange} 
                value={formInputs.fromCity || ""} 
                required
              >
                <option value="" disabled>Select boarding city</option>
                {pakistaniCities.map((city, index) => (
                  <option key={index} value={city}>{city}</option>
                ))}
              </select>
            </div>

            {formInputs.fromCity && (
              <div className="form-text">
                <label>Boarding Point</label>
                <select 
                  name="boardingPoint" 
                  onChange={handleInputChange} 
                  value={formInputs.boardingPoint || ""} 
                  required
                >
                  <option value="" disabled>Select boarding point</option>
                  {busStations[formInputs.fromCity] ? (
                    busStations[formInputs.fromCity].map((station, index) => (
                      <option key={index} value={station}>{station}</option>
                    ))
                  ) : (
                    <option value="Main Bus Stand">Main Bus Stand</option>
                  )}
                </select>
              </div>
            )}

            <div className="form-text">
              <label>To City</label>
              <select 
                name="toCity" 
                onChange={handleInputChange} 
                value={formInputs.toCity || ""} 
                required
              >
                <option value="" disabled>Select destination city</option>
                {pakistaniCities.map((city, index) => (
                  <option key={index} value={city}>{city}</option>
                ))}
              </select>
            </div>

            {/* Show package duration info if package is selected */}
            {/* {packageData && packageData.duration && (
              <div className="package-info-box">
                <p><strong>Package Duration:</strong> {packageData.duration}</p>
                <p className="info-text">Return date will auto-calculate when you select departure date</p>
              </div>
            )} */}

            {/* Trip type selection for buses - only show if no package */}
            {!packageData && (
              <div className="form-text">
                <label>Trip Type</label>
                <select
                  name="tripType"
                  onChange={handleInputChange}
                  value={formInputs.tripType || "one-way"}
                >
                  <option value="one-way">One Way</option>
                  <option value="round-trip">Round Trip</option>
                </select>
              </div>
            )}

            <div className="form-text">
              <label>Departure Date *</label>
              <input
                type="date"
                name="travelDate"
                onChange={handleInputChange}
                value={formInputs.travelDate || ""}
                min={today}
                required
              />
              {dateErrors.travelDate && <span className="error-message">{dateErrors.travelDate}</span>}
            </div>

            {/* Show return date for round trips or packages */}
            {(formInputs.tripType === "round-trip" || packageData) && (
              <div className="form-text">
                <label>Return Date</label>
                <input
                  type="date"
                  name="returnDate"
                  onChange={handleInputChange}
                  value={formInputs.returnDate || ""}
                  min={formInputs.travelDate || today}
                  readOnly={!!packageData} // Make read-only if package is selected
                  className={packageData ? "auto-calculated" : ""}
                />
                {formInputs.returnDate && packageData && packageData.duration && (
                  <small className="auto-calc-indicator">
                  </small>
                )}
                {dateErrors.returnDate && <span className="error-message">{dateErrors.returnDate}</span>}
              </div>
            )}
          </>
        );

      case "cars":
        return (
          <>
            <div className="form-text">
              <label>City</label>
              <select 
                name="city" 
                onChange={handleInputChange} 
                value={formInputs.city || ""} 
                required
              >
                <option value="" disabled>Select city</option>
                {Object.keys(cityAreasAndHotels).map((city, index) => (
                  <option key={index} value={city}>{city}</option>
                ))}
              </select>
            </div>

            {formInputs.city && (
              <div className="form-text">
                <label>Pickup Area</label>
                <select 
                  name="pickupArea" 
                  onChange={handleInputChange} 
                  value={formInputs.pickupArea || ""} 
                  required
                >
                  <option value="" disabled>Select pickup area</option>
                  {cityAreasAndHotels[formInputs.city]?.areas.map((area, index) => (
                    <option key={index} value={area}>{area}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="form-text">
              <label>Drop Area (Optional)</label>
              <select 
                name="dropArea" 
                onChange={handleInputChange}
                value={formInputs.dropArea || ""}
              >
                <option value="">Same as pickup</option>
                {formInputs.city && cityAreasAndHotels[formInputs.city]?.areas.map((area, index) => (
                  <option key={index} value={area}>{area}</option>
                ))}
              </select>
            </div>

            <div className="form-text">
              <label>Car Purpose</label>
              <select 
                name="purpose" 
                onChange={handleInputChange} 
                value={formInputs.purpose || ""} 
                required
              >
                <option value="" disabled>Select purpose</option>
                <option value="local">Local Use</option>
                <option value="business">Business</option>
                <option value="tour">Tour/Outstation</option>
                <option value="wedding">Wedding</option>
                <option value="airport">Airport Transfer</option>
              </select>
            </div>

            {/* Rental duration for cars when no package */}
            {!packageData && (
              <div className="form-text">
                <label>Rental Duration (Days)</label>
                <select
                  name="rentalDays"
                  onChange={handleInputChange}
                  value={formInputs.rentalDays || "1"}
                >
                  <option value="1">1 Day</option>
                  <option value="2">2 Days</option>
                  <option value="3">3 Days</option>
                  <option value="4">4 Days</option>
                  <option value="5">5 Days</option>
                  <option value="6">6 Days</option>
                  <option value="7">7 Days</option>
                </select>
              </div>
            )}

            <div className="form-text">
              <label>Pickup Date & Time *</label>
              <input
                type="datetime-local"
                name="pickupDateTime"
                onChange={handleInputChange}
                value={formInputs.pickupDateTime || ""}
                min={currentDateTime}
                required
              />
              {dateErrors.pickupDateTime && <span className="error-message">{dateErrors.pickupDateTime}</span>}
            </div>

            <div className="form-text">
              <label>Return Date & Time</label>
              <input
                type="datetime-local"
                name="returnDateTime"
                onChange={handleInputChange}
                value={formInputs.returnDateTime || ""}
                min={formInputs.pickupDateTime || currentDateTime}
                readOnly={!!packageData}
                className={packageData ? "auto-calculated" : ""}
              />
              {packageData && formInputs.returnDateTime && (
                <small className="auto-calc-indicator">Auto-calculated based on package</small>
              )}
              {!packageData && formInputs.returnDateTime && formInputs.rentalDays && (
                <small className="auto-calc-indicator">
                  Auto-calculated based on {formInputs.rentalDays} {formInputs.rentalDays === '1' ? 'day' : 'days'}
                </small>
              )}
              {dateErrors.returnDateTime && <span className="error-message">{dateErrors.returnDateTime}</span>}
            </div>
          </>
        );

      default:
        return null;
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (activeTab !== "group") {
      const interval = setInterval(() => {
        setCurrentImage((prev) => (prev + 1) % images[activeTab].length);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [activeTab, images]);

  return (
    <div className="booking-body">
      <div className="booking-outside">

        <div className="form-section">
          <div className="booking-header">
            <h1>Plan Your Perfect Trip</h1>
            <p>Book flights, hotels, buses, or cars — all in one place</p>
            {packageData && (
              <div className="package-badge">
                <span>Booking for: <strong>{packageData.name}</strong></span>
              </div>
            )}
          </div>

          <div className="booking-tabs">
            {["flights", "hotels", "buses", "cars"].map((tab) => (
              <button
                key={tab}
                className={activeTab === tab ? "active" : ""}
                onClick={() => {
                  setActiveTab(tab);
                  setSelectedCity("");
                  setSelectedArea("");
                  setDateErrors({});
                }}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          <div className="booking-forms">
            <form>
              {renderForm()}

              {activeTab !== "group" && (
                <>
                  <div className="form-text full-width">
                    <label>Travelers</label>
                    <select 
                      name="travelers" 
                      onChange={handleInputChange} 
                      value={formInputs.travelers || ""} 
                      required
                    >
                      <option value="" disabled>Select number of travelers</option>
                      <option value="1">1 Adult</option>
                      <option value="2">2 Adults</option>
                      <option value="3">3 Adults</option>
                      <option value="4">4 Adults</option>
                      <option value="5">5+ Adults</option>
                    </select>
                  </div>

                  {activeTab === "hotels" && (
                    <div className="form-text">
                      <label>Rooms</label>
                      <select 
                        name="rooms" 
                        onChange={handleInputChange}
                        value={formInputs.rooms || "1"} 
                        required
                      >
                        <option value="1">1 Room</option>
                        <option value="2">2 Rooms</option>
                        <option value="3">3 Rooms</option>
                        <option value="4">4+ Rooms</option>
                      </select>
                    </div>
                  )}

                  {/* Date validation summary */}
                  {Object.keys(dateErrors).length > 0 && (
                    <div className="date-validation-summary">
                      <p><i className="fas fa-exclamation-triangle"></i> Please fix the following date errors:</p>
                      <ul>
                        {Object.values(dateErrors).map((error, index) => (
                          <li key={index}>{error}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleBooking}
                    className="hero-btn"
                    disabled={Object.keys(dateErrors).length > 0}
                  >
                    {packageData ? `Book ${packageData.name}` : "Book Now"}
                  </button>

                  <div className="booking-group">
                    <span>If you want to group booking   <b onClick={handleGroupBooking} className="pointer">click Me</b> </span>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>

        <div className="image-section">
          <img
            src={images[activeTab] ? images[activeTab][currentImage] : bus1}
            alt={activeTab}
            className="slider-image"
          />
          <div className="slider-overlay">
            <h2>
              {activeTab === "flights" && "Book Flights with Ease"}
              {activeTab === "hotels" && "Find Perfect Hotels"}
              {activeTab === "buses" && "Comfortable Bus Travel"}
              {activeTab === "cars" && "Rent Premium Cars"}
            </h2>
            <p>
              {activeTab === "flights" && "Fly to all major Pakistani cities"}
              {activeTab === "hotels" && "Best hotels in prime locations"}
              {activeTab === "buses" && "Travel across Pakistan safely"}
              {activeTab === "cars" && "For local and business use"}
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Booking;