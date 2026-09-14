import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext'; 
import "./MyTrips.css";
import jsPDF from "jspdf";
import { 
  FaPlane, FaHotel, FaBus, FaCar, FaCalendarAlt, FaUsers, 
  FaDownload, FaFileInvoice, FaShoppingBag, FaSignOutAlt,
  FaHome, FaHistory, FaTruck, FaRoad, FaPlusCircle, 
  FaQuestionCircle, FaBolt, FaMoneyBill, FaBox, FaUser,
  FaStar, FaComments, FaChartBar, FaThumbsUp,FaCloudSun,
  FaBahai,FaBell, FaBars, FaTimes, FaClock, FaCheckCircle
} from "react-icons/fa";
import { MdFlight, MdDirectionsCar, MdHotel, MdDirectionsBus } from "react-icons/md";

const MyTrips = () => {
  const [currentBookings, setCurrentBookings] = useState([]);
  const [pendingBookings, setPendingBookings] = useState([]);
  const [productOrders, setProductOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);

  // Review states
  const [reviews, setReviews] = useState([]);
  const [reviewCategory, setReviewCategory] = useState("Flights");
  const [reviewName, setReviewName] = useState("");
  const [reviewEmail, setReviewEmail] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [averageRating, setAverageRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  
  const baseURL = window.location.hostname === 'localhost' 
    ? 'http://localhost:5000' 
    : '';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  
  const REVIEW_CATEGORIES = ["Flights", "Hotels", "Buses", "Cars", "Products"];

  // Fetch all trips (confirmed ones)
  const fetchMyTrips = async () => {
    try {
      const savedUser = localStorage.getItem("currentUser");
      if (!savedUser) {
        navigate("/login");
        return;
      }
      
      const user = JSON.parse(savedUser);
      
      if (!user?.email) {
        navigate("/login");
        return;
      }

      const bookingsResponse = await axios.get(`${baseURL}/api/my-trips/all`, { 
        params: { email: currentUser.email } 
      });

      const productsResponse = await axios.get(`${baseURL}/api/product-orders/user`, { 
        params: { email: currentUser.email } 
      });

      if (bookingsResponse.data.success) {
        const allBookings = bookingsResponse.data.bookings || [];
        // Separate pending and confirmed bookings
        const pending = allBookings.filter(b => b.status === 'pending');
        const confirmed = allBookings.filter(b => b.status === 'confirmed');
        setPendingBookings(pending);
        setCurrentBookings(confirmed);
      }

      if (productsResponse.data.success) {
        setProductOrders(productsResponse.data.orders || []);
      }

    } catch (error) {
      console.error("Error fetching trips:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser?.email) {
      fetchMyTrips();
    }
  }, [currentUser, navigate]);

// Combine both arrays so we can filter them by category together
const allUserBookings = [...currentBookings, ...pendingBookings];

const filteredBookings = allUserBookings.filter((trip) => {
  // Normalize the category names (ensure they match your activeTab state)
  const category = trip.tab?.toLowerCase(); 
  
  if (activeTab === "all") return true;
  
  // This ensures a flight (pending or confirmed) only shows in the flight tab
  if (activeTab === "flights") return category === "flights";
  if (activeTab === "hotels") return category === "hotels";
  if (activeTab === "cars") return category === "cars";
  if (activeTab === "buses") return category === "buses";
  
  return false;
});

  // Fetch reviews when review category changes or reviews tab is active
  useEffect(() => {
    if (activeTab === 'reviews') {
      fetchReviews();
      fetchAverageRating();
    }
  }, [reviewCategory, activeTab]);

  const fetchReviews = async () => {
    try {
      const response = await axios.get(`${baseURL}/api/reviews/category/${reviewCategory}`);
      
      if (response.data.success) {
        setReviews(response.data.reviews || []);
        setReviewCount(response.data.reviews?.length || 0);
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
      const saved = localStorage.getItem("reviews");
      if (saved) {
        const allReviews = JSON.parse(saved);
        const categoryReviews = allReviews.filter((r) => r.category === reviewCategory);
        setReviews(categoryReviews);
        setReviewCount(categoryReviews.length);
      }
    }
  };

  const fetchAverageRating = async () => {
    try {
      const response = await axios.get(`${baseURL}/api/reviews/average/${reviewCategory}`);
      if (response.data.success) {
        setAverageRating(response.data.average || 0);
      }
    } catch (error) {
      console.error("Error fetching average rating:", error);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    
    if (!reviewName || !reviewTitle || !reviewMessage) {
      alert("Please fill in all required fields!");
      return;
    }

    try {
      setReviewSubmitting(true);
      
      const newReview = {
        name: reviewName,
        email: reviewEmail,
        category: reviewCategory,
        rating: Number(reviewRating),
        title: reviewTitle,
        message: reviewMessage,
        createdAt: new Date().toLocaleString(),
      };

      const response = await axios.post(`${baseURL}/api/reviews/add`, newReview);
      
      if (response.data.success) {
        setReviews([response.data.review, ...reviews]);
        setReviewCount(reviewCount + 1);
        
        const existingReviews = JSON.parse(localStorage.getItem("reviews") || "[]");
        localStorage.setItem("reviews", JSON.stringify([newReview, ...existingReviews]));
        
        setReviewName("");
        setReviewEmail("");
        setReviewTitle("");
        setReviewMessage("");
        setReviewRating(5);
        
        fetchAverageRating();
      }
    } catch (error) {
      console.error("Error submitting review:", error);
      
      const newReview = {
        id: Date.now(),
        name: reviewName,
        email: reviewEmail,
        category: reviewCategory,
        rating: Number(reviewRating),
        title: reviewTitle,
        message: reviewMessage,
        createdAt: new Date().toLocaleString(),
      };
      
      const existingReviews = JSON.parse(localStorage.getItem("reviews") || "[]");
      localStorage.setItem("reviews", JSON.stringify([newReview, ...existingReviews]));
      
      setReviews([newReview, ...reviews]);
      setReviewCount(reviewCount + 1);
      
      setReviewName("");
      setReviewEmail("");
      setReviewTitle("");
      setReviewMessage("");
      setReviewRating(5);
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleMenuClick = (tab) => {
    setActiveTab(tab);
    setMobileOpen(false);
  };

  const getItemPrice = (item) => {
    if (item.type === 'product') {
      return item.totalAmount || item.totalPrice || 0;
    } 
    return item.price || item.totalPrice || item.amount || item.fare || 0;
  };

// Complete pending payment
const completePendingPayment = async (booking) => {
  // Redirect to the payment selection page
  navigate("/payment", { 
    state: { 
      bookingId: booking._id,
      totalPrice: booking.price,        //   Make sure this is correct
      calculatedTotal: booking.price,   //   Add this for payment.js
      bookingData: booking.formData,
      type: booking.tab,

      item: booking.formData,
      amount: booking.price             //   Add this too
    } 
  });
};
  const downloadBeautifulTicket = (booking) => {
    const cleanStr = (str) => String(str || "N/A").trim();

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    doc.setFillColor(5, 100, 88);
    doc.rect(0, 0, 210, 25, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text("Trip Pilot", 105, 15, { align: 'center' });

    doc.setTextColor(5, 100, 88);
    doc.setFontSize(18);
    doc.text("Travel Ticket", 105, 40, { align: 'center' });
    
    doc.setDrawColor(5, 100, 88);
    doc.setLineWidth(0.5);
    doc.line(20, 45, 190, 45);

    const startY = 60;
    let y = startY;
    
    doc.setTextColor(60, 60, 60);
    doc.setFontSize(12);
    
    const labelX = 25;
    const valueX = 100;
    
    doc.setFont('helvetica', 'bold');
    doc.text("Ticket Information", labelX, y);
    y += 10;
    
    doc.setFont('helvetica', 'normal');
    
    const bookingPrice = getItemPrice(booking);
    
    const details = [
      { label: "Ticket ID:", value: booking._id?.slice(-10) || `TRP${Date.now()}` },
      { label: "Service Type:", value: getServiceType(booking.tab) },
      { label: "Customer Name:", value: cleanStr(booking.customerName || currentUser?.name) },
      { label: "Route:", value: `${booking.from || "N/A"} → ${booking.to || "N/A"}` },
      { label: "Travel Date:", value: formatDate(booking.travel_date) },
      { label: "Travelers:", value: booking.travelers || "1 Adult" },
      { label: "Booking Date:", value: formatDate(booking.booking_date) },
      { label: "Amount Paid:", value: `PKR ${bookingPrice.toLocaleString()}` },
      { label: "Status:", value: "Confirmed" }
    ];
    
    details.forEach(detail => {
      doc.text(detail.label, labelX, y);
      doc.setFont('helvetica', 'bold');
      doc.text(detail.value, valueX, y, { align: 'left' });
      doc.setFont('helvetica', 'normal');
      y += 8;
    });

    const footerY = 180;
    doc.setDrawColor(200, 200, 200);
    doc.line(20, footerY, 190, footerY);
    
    y = footerY + 10;
    doc.setTextColor(100, 100, 100);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'italic');
    doc.text("Thank you for choosing Trip Pilot", 105, y, { align: 'center' });
    
    y += 6;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(`Generated: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`, 105, y, { align: 'center' });
    
    y += 5;
    doc.text("For assistance: support@trippilot.com", 105, y, { align: 'center' });

    doc.save(`TripPilot_Ticket_${booking._id?.slice(-8) || Date.now()}.pdf`);
  };

  const downloadProductInvoice = (order) => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    doc.setFillColor(5, 100, 88);
    doc.rect(0, 0, 210, 25, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text("Trip Pilot - Invoice", 105, 15, { align: 'center' });

    doc.setTextColor(60, 60, 60);
    doc.setFontSize(12);
    
    let y = 40;
    
    doc.setFont('helvetica', 'bold');
    doc.text(`Invoice #: INV-${order._id?.slice(-6) || "001"}`, 20, y);
    doc.setFont('helvetica', 'normal');
    doc.text(`Date: ${formatDate(order.createdAt)}`, 150, y, { align: 'right' });
    
    y += 15;
    
    doc.setFont('helvetica', 'bold');
    doc.text("Bill To:", 20, y);
    doc.setFont('helvetica', 'normal');
    
    y += 7;
    doc.text(order.billingInfo?.fullName || "Customer", 20, y);
    y += 5;
    doc.text(order.billingInfo?.email || "N/A", 20, y);
    
    doc.setFont('helvetica', 'bold');
    doc.text("Payment:", 150, y - 12, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.text(order.billingInfo?.paymentMethod || "N/A", 150, y - 5, { align: 'right' });

    y += 15;
    
    doc.setFillColor(240, 240, 240);
    doc.rect(20, y, 170, 8, 'F');
    
    doc.setTextColor(60, 60, 60);
    doc.setFont('helvetica', 'bold');
    
    doc.text("Product", 25, y + 5);
    doc.text("Qty", 100, y + 5);
    doc.text("Price", 130, y + 5);
    doc.text("Total", 175, y + 5, { align: 'right' });
    
    y += 12;
    doc.setFont('helvetica', 'normal');
    
    let subtotal = 0;
    order.products?.forEach((product) => {
      const productPrice = product.price || product.unitPrice || 0;
      const quantity = product.quantity || 1;
      const productTotal = productPrice * quantity;
      subtotal += productTotal;
      
      const productName = product.name || "Product";
      const truncatedName = productName.length > 25 ? productName.substring(0, 25) + "..." : productName;
      
      doc.text(truncatedName, 25, y);
      doc.text(`${quantity}`, 100, y);
      doc.text(`PKR ${productPrice.toLocaleString()}`, 130, y);
      doc.text(`PKR ${productTotal.toLocaleString()}`, 175, y, { align: 'right' });
      
      y += 8;
    });

    y += 10;
    doc.setDrawColor(200, 200, 200);
    doc.line(120, y, 190, y);
    
    y += 10;
    doc.setFont('helvetica', 'bold');
    doc.text("Subtotal:", 130, y);
    doc.text(`PKR ${subtotal.toLocaleString()}`, 175, y, { align: 'right' });
    
    y += 8;
    doc.text("Tax:", 130, y);
    doc.text("PKR 0", 175, y, { align: 'right' });
    
    y += 8;
    doc.setFontSize(13);
    doc.setTextColor(5, 100, 88);
    doc.text("Total:", 130, y);
    doc.text(`PKR ${subtotal.toLocaleString()}`, 175, y, { align: 'right' });

    y += 20;
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.setFont('helvetica', 'italic');
    doc.text("Thank you for your purchase!", 105, y, { align: 'center' });
    
    y += 5;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text("Contact: support@trippilot.com | Phone: +92 300 1234567", 105, y, { align: 'center' });

    doc.save(`TripPilot_Invoice_${order._id?.slice(-8) || Date.now()}.pdf`);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Date not specified";
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short', 
        day: 'numeric'
      });
    } catch (error) {
      return "Invalid date";
    }
  };

  const getServiceType = (tab) => {
    const serviceTypes = {
      flights: "Flight",
      hotels: "Hotel", 
      buses: "Bus",
      cars: "Car Rental",
      products: "Product Order"
    };
    return serviceTypes[tab] || tab;
  };

  const getServiceIcon = (tab) => {
    switch(tab) {
      case 'flights': return <FaPlane />;
      case 'hotels': return <FaHotel />;
      case 'buses': return <FaBus />;
      case 'cars': return <FaCar />;
      case 'products': return <FaShoppingBag />;
      default: return <FaPlane />;
    }
  };

  const renderStars = (num, interactive = false) => {
    return [...Array(5)].map((_, i) => (
      <span 
        key={i} 
        className={i < num ? "star filled" : "star"}
        onClick={() => interactive && setReviewRating(i + 1)}
        style={{ cursor: interactive ? 'pointer' : 'default' }}
      >
        ★
      </span>
    ));
  };

  const getFilteredItems = () => {
    const allItems = [
      ...currentBookings.map(b => ({ 
        ...b, 
        type: 'travel'
      })),
        ...pendingBookings.map(b => ({ ...b, type: 'travel' })),
      ...productOrders.map(p => ({ 
        ...p, 
        type: 'product',
        tab: 'products',
        from: "Trip Pilot Store",
        to: "Home Delivery",
        travel_date: p.createdAt,
        booking_date: p.createdAt,
        travelers: `${p.products?.reduce((sum, prod) => sum + (prod.quantity || 1), 0) || 0} items`,
        status: 'confirmed',
        price: p.totalAmount || p.totalPrice || 0 
      }))
    ];


    
    if (activeTab === 'all') {
      return allItems.sort((a, b) => new Date(b.booking_date || b.createdAt) - new Date(a.booking_date || a.createdAt));
    } else if (activeTab === 'products') {
      return allItems.filter(item => item.type === 'product');
    } else {
      return allItems.filter(item => item.type === 'travel' && item.tab === activeTab);
    }
  };

  const filteredItems = activeTab === 'reviews' ? [] : getFilteredItems();
  const totalAllItems = currentBookings.length + productOrders.length;
  
  const displayAverage = averageRating || 
    (reviews.length > 0 ? 
      (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : 0);

  if (loading) {
    return (
      <div className="my-trips-container">
        <div className="loading">
          <h2>Loading your trips...</h2>
          <div className="loading-spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className={`sidebar-overlay ${mobileOpen ? 'active' : ''}`} onClick={() => setMobileOpen(false)}></div>

      {/* SIDEBAR */}
      <div className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
          {((!sidebarCollapsed && window.innerWidth > 768) || mobileOpen) && (
            <div className="user-info">
              <div className="user-avatar">
                <FaUser />
              </div>
              <div className="user-details">
              
                <p>{currentUser?.email}</p>
              </div>
            </div>
          )}
          <button 
            className="toggle-sidebar" 
            onClick={() => {
              if (window.innerWidth <= 768) {
                setMobileOpen(!mobileOpen);
              } else {
                setSidebarCollapsed(!sidebarCollapsed);
              }
            }}
          >
            {mobileOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>

        <nav className="sidebar-menu">
          <div className="menu-section">
            {!sidebarCollapsed && <h4>Navigation</h4>}
            <Link to="/" className="menu-item">
              <FaHome />
              {!sidebarCollapsed && <span>Home</span>}
            </Link>
            <div 
              className={`menu-item ${activeTab === 'all' ? 'active' : ''}`}
              onClick={() => handleMenuClick('all')}
              style={{cursor: 'pointer'}}
            >
              <FaHistory />
              {!sidebarCollapsed && <span>All Trips</span>}
            </div>
          </div>

          <div className="menu-section">
            {!sidebarCollapsed && <h4>Bookings</h4>}
            <div 
              className={`menu-item submenu ${activeTab === 'flights' ? 'active' : ''}`}
              onClick={() => handleMenuClick('flights')}
              style={{cursor: 'pointer'}}
            >
              <MdFlight />
              {!sidebarCollapsed && <span>Flights</span>}
            </div>
            <div 
              className={`menu-item submenu ${activeTab === 'hotels' ? 'active' : ''}`}
              onClick={() => handleMenuClick('hotels')}
              style={{cursor: 'pointer'}}
            >
              <MdHotel />
              {!sidebarCollapsed && <span>Hotels</span>}
            </div>
            <div 
              className={`menu-item submenu ${activeTab === 'buses' ? 'active' : ''}`}
              onClick={() => handleMenuClick('buses')}
              style={{cursor: 'pointer'}}
            >
              <MdDirectionsBus />
              {!sidebarCollapsed && <span>Buses</span>}
            </div>
            <div 
              className={`menu-item submenu ${activeTab === 'cars' ? 'active' : ''}`}
              onClick={() => handleMenuClick('cars')}
              style={{cursor: 'pointer'}}
            >
              <MdDirectionsCar />
              {!sidebarCollapsed && <span>Cars</span>}
            </div>
          </div>

          <div className="menu-section">
            {!sidebarCollapsed && <h4>Products</h4>}
            <div 
              className={`menu-item ${activeTab === 'products' ? 'active' : ''}`}
              onClick={() => handleMenuClick('products')}
              style={{cursor: 'pointer'}}
            >
              <FaShoppingBag />
              {!sidebarCollapsed && <span>My Orders</span>}
            </div>
          </div>

          <div className="menu-section">
            {!sidebarCollapsed && <h4>Account</h4>}
            <div 
              className={`menu-item ${activeTab === 'reviews' ? 'active' : ''}`}
              onClick={() => handleMenuClick('reviews')}
              style={{cursor: 'pointer'}}
            >
              <FaStar />
              {!sidebarCollapsed && <span>Leave Reviews</span>}
            </div>
            
            <div className={`menu-item ${activeTab === 'notifications' ? 'active': ''}`} 
              onClick={() => {
                navigate("/mapsweather");
                setMobileOpen(false);
              }}
              style={{cursor: 'pointer'}} >
              <FaCloudSun />
              {!sidebarCollapsed && <span> Check Weather</span>}
            </div>

          <div className={`menu-item ${activeTab === 'notifications' ? 'active': ''}`} 
          onClick={() => {
            navigate("/usernotification");
            setMobileOpen(false);
          }}
          style={{cursor: 'pointer'}} >
            <FaBell />
            {!sidebarCollapsed && <span> Notification</span>}
          </div>
            <button 
              className="menu-item logout-btn"
              onClick={handleLogout}
            >
              <FaSignOutAlt />
              {!sidebarCollapsed && <span>Logout</span>}
            </button>
          </div>
        </nav>
      </div>

      {/* MAIN CONTENT */}
      <div className="main-content">
        <div className="my-trips-container">
          {activeTab !== 'reviews' ? (
            <>
              {/* TRIPS SECTION */}
              <div className="trips-header">
                <h1>
                  {activeTab === 'all' && <FaHistory />}
                  {activeTab === 'flights' && <FaPlane />}
                  {activeTab === 'hotels' && <FaHotel />}
                  {activeTab === 'buses' && <FaBus />}
                  {activeTab === 'cars' && <FaCar />}
                  {activeTab === 'products' && <FaShoppingBag />}
                  {' '}
                  {activeTab === 'all' ? 'All Trips' : 
                   activeTab === 'flights' ? 'Flight Bookings' :
                   activeTab === 'hotels' ? 'Hotel Bookings' :
                   activeTab === 'buses' ? 'Bus Bookings' :
                   activeTab === 'cars' ? 'Car Rentals' : 'Product Orders'}
                </h1>
                <p className="welcome-message">
                  Welcome back, {currentUser?.name || currentUser?.email?.split('@')[0] || "Traveler"}!
                </p>
              </div>

              <div className="trips-section">
                <h2 className="section-title">
                  {activeTab === 'all' && <FaHistory />}
                  {activeTab === 'flights' && <FaPlane />}
                  {activeTab === 'hotels' && <FaHotel />}
                  {activeTab === 'buses' && <FaBus />}
                  {activeTab === 'cars' && <FaCar />}
                  {activeTab === 'products' && <FaShoppingBag />}
                  {' '}
                  {activeTab === 'all' ? 'All Trips' : 
                   activeTab === 'flights' ? 'Flight Bookings' :
                   activeTab === 'hotels' ? 'Hotel Bookings' :
                   activeTab === 'buses' ? 'Bus Bookings' :
                   activeTab === 'cars' ? 'Car Rentals' : 'Product Orders'}
                  <span className="badge">{filteredItems.length}</span>
                </h2>
                
                {filteredItems.length === 0 ? (
                  <div className="no-trips-card">
                    <div className="no-trips-icon">
                      {activeTab === 'products' ? <FaShoppingBag /> : <FaHistory />}
                    </div>
                    <h3>No {activeTab === 'all' ? 'trips' : activeTab} found</h3>
                    <p>
                      {activeTab === 'all' ? "You haven't made any bookings yet." :
                       activeTab === 'products' ? "You haven't ordered any products yet." :
                       `You haven't booked any ${activeTab} yet.`}
                    </p>
                    {activeTab === 'products' ? (
                      <Link to="/productdelivery" className="primary-btn">
                        <FaShoppingBag /> Shop Travel Products
                      </Link>
                    ) : (
                      <Link to={`/booking?type=${activeTab === 'all' ? 'flight' : activeTab}`} className="primary-btn">
                        <FaCalendarAlt /> Book Your First {activeTab === 'all' ? 'Trip' : activeTab.slice(0, -1)}
                      </Link>
                    )}
                  </div>
                ) : (
       <div className="trips-grid">
  {filteredItems.map((item) => (
    <div className="trip-card" key={item._id}>
      <div className={`trip-header unified`}>
        <div className="service-icon">
          {getServiceIcon(item.tab)}
        </div>
        <div className="trip-title">
          <h3>
            {item.type === 'product' ? 'Product Order' : getServiceType(item.tab) + ' Booking'}
            {item.type === 'product' && (
              <span style={{fontSize: '0.8rem', color: '#666', display: 'block'}}>
                {item.products?.length || 0} products • PKR {getItemPrice(item).toLocaleString()}
              </span>
            )}
          </h3>
          <p className="booking-id">
            {item.transactionId ? `TXN: ${item.transactionId}` : `ID: ${item._id?.slice(-8)}`}
          </p>
        </div>
        <span className={`status-badge ${item.status === 'pending' ? 'pending' : 'confirmed'}`}>
          {item.status === 'pending' ? 'Pending Payment' : 'Confirmed'}
        </span>
      </div>
      
      <div className="trip-details">
        {item.type === 'product' ? (
          <>
            <div className="detail-row">
              <span className="detail-label"><FaBox /> Store</span>
              <span className="detail-value">{item.from || "Trip Pilot Store"}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label"><FaTruck /> Delivery</span>
              <span className="detail-value">{item.to || "Home Delivery"}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label"><FaCalendarAlt /> Order Date</span>
              <span className="detail-value">{formatDate(item.travel_date)}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label"><FaBox /> Items</span>
              <span className="detail-value">{item.travelers || `${item.products?.reduce((sum, prod) => sum + (prod.quantity || 1), 0) || 0} items`}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label"><FaMoneyBill /> Amount</span>
              <span className="detail-value">PKR {getItemPrice(item).toLocaleString()}</span>
            </div>
          </>
        ) : (
          <>
            {item.customerName && (
              <div className="detail-row">
                <span className="detail-label"><FaUser /> Booked By</span>
                <span className="detail-value">{item.customerName}</span>
              </div>
            )}

            {/* Show customer name if available */}
{(item.customerName || item.userEmail) && (
  <div className="detail-row">
    <span className="detail-label"><FaUser /> Booked By</span>
    <span className="detail-value">{item.customerName || item.userEmail?.split('@')[0] || "Customer"}</span>
  </div>
)}
            <div className="detail-row">
              <span className="detail-label"><FaRoad /> Route</span>
              <span className="detail-value">{item.from || "N/A"} → {item.to || "N/A"}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label"><FaCalendarAlt /> Date</span>
              <span className="detail-value">{formatDate(item.travel_date)}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label"><FaUsers /> Travelers</span>
              <span className="detail-value">{item.travelers || "1 Adult"}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label"><FaPlusCircle /> Booked On</span>
              <span className="detail-value">{formatDate(item.booking_date)}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label"><FaMoneyBill /> Amount</span>
              <span className="detail-value">PKR {getItemPrice(item).toLocaleString()}</span>
            </div>
          </>
        )}
      </div>
      
      <div className="trip-actions">
        {item.type === 'product' ? (
          <button 
            className="action-btn primary"
            onClick={() => downloadProductInvoice(item)}
            style={{width: '100%', justifyContent: 'center'}}
          >
            <FaFileInvoice /> Download Invoice
          </button>
        ) : item.status === 'pending' ? (
          <button 
            className="action-btn primary"
            onClick={() => completePendingPayment(item)}
            style={{width: '100%', justifyContent: 'center'}}
          >
            <FaMoneyBill /> Complete Payment
          </button>
        ) : (
          <button 
            className="action-btn primary"
            onClick={() => downloadBeautifulTicket(item)}
            style={{width: '100%', justifyContent: 'center'}}
          >
            <FaDownload /> Download Ticket
          </button>
        )}
      </div>
    </div>
  ))}
</div>
                )}
              </div>

              {filteredItems.length > 0 && (
                <div className="quick-actions">
                  <h3><FaBolt /> Quick Actions</h3>
                  <div className="actions-grid">
                    {activeTab !== 'products' && (
                      <Link to={`/booking?type=${activeTab === 'all' ? 'flight' : activeTab}`} className="quick-btn">
                        <FaPlusCircle /> Book {activeTab === 'all' ? 'New Trip' : 'More'}
                      </Link>
                    )}
                    {activeTab !== 'products' && (
                      <Link to="/productdelivery" className="quick-btn">
                        <FaShoppingBag /> Shop Products
                      </Link>
                    )}
                    <Link to="/contact" className="quick-btn">
                      <FaQuestionCircle /> Need Help?
                    </Link>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              {/* REVIEWS SECTION */}
              <div className="reviews-page">
                <div className="reviews-header">
                  <h1 className="page-title">
                    <FaStar /> Reviews & Ratings
                  </h1>
                  <p className="welcome-message">
                    Welcome back, {currentUser?.name || currentUser?.email?.split('@')[0] || "Traveler"}!
                  </p>
                </div>

                <div className="categories">
                  {REVIEW_CATEGORIES.map((c) => (
                    <button
                      key={c}
                      onClick={() => setReviewCategory(c)}
                      className={reviewCategory === c ? "active" : ""}
                    >
                      {c === "Flights" && <FaPlane />}
                      {c === "Hotels" && <FaHotel />}
                      {c === "Buses" && <FaBus />}
                      {c === "Cars" && <FaCar />}
                      {c === "Products" && <FaShoppingBag />}
                      {c}
                    </button>
                  ))}
                </div>

                <div className="average-rating-card">
                  <h2>
                    <FaChartBar /> Average Rating ({reviewCategory})
                  </h2>
                  <div className="stars-large">{renderStars(Math.round(displayAverage))}</div>
                  <p className="rating-number">{displayAverage} / 5</p>
                  <p className="review-count">
                    <FaComments /> {reviewCount} reviews
                  </p>
                </div>

                <div className="review-form-card">
                  <h2>
                    <FaThumbsUp /> Share Your Experience
                  </h2>
                  <form onSubmit={handleReviewSubmit} className="review-form">
                    <div className="form-row">
                      <input
                        type="text"
                        placeholder="Your Name *"
                        value={reviewName}
                        onChange={(e) => setReviewName(e.target.value)}
                        required
                      />
                      <input
                        type="email"
                        placeholder="Your Email (optional)"
                        value={reviewEmail}
                        onChange={(e) => setReviewEmail(e.target.value)}
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Review Title *"
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                      required
                    />
                    <textarea
                      placeholder="Write your review... *"
                      value={reviewMessage}
                      onChange={(e) => setReviewMessage(e.target.value)}
                      rows="4"
                      required
                    />
                    <div className="rating-input">
                      <label>Rating: {reviewRating}★</label>
                      <div className="interactive-stars">
                        {renderStars(reviewRating, true)}
                      </div>
                    </div>
                    <button type="submit" disabled={reviewSubmitting} className="submit-review-btn">
                      {reviewSubmitting ? "Submitting..." : "Submit Review"}
                    </button>
                  </form>
                </div>

                <div className="reviews-list">
                  <h2>
                    <FaComments /> All Reviews ({reviewCategory})
                  </h2>
                  {reviews.length === 0 ? (
                    <div className="no-reviews">
                      <FaComments />
                      <h3>No reviews yet</h3>
                      <p>Be the first to share your experience!</p>
                    </div>
                  ) : (
                    reviews.map((r) => (
                      <div key={r._id || r.id} className="review-card">
                        <div className="review-header">
                          <div className="reviewer-info">
                            <strong>{r.name}</strong>
                            {r.email && <span className="reviewer-email">({r.email})</span>}
                          </div>
                          <div className="stars">{renderStars(r.rating)}</div>
                        </div>
                        <h3>{r.title}</h3>
                        <p className="review-message">{r.message}</p>
                        <div className="review-footer">
                          <span className="review-category">
                            {r.category === "Flights" && <FaPlane />}
                            {r.category === "Hotels" && <FaHotel />}
                            {r.category === "Buses" && <FaBus />}
                            {r.category === "Cars" && <FaCar />}
                            {r.category === "Products" && <FaShoppingBag />}
                            {r.category}
                          </span>
                          <small className="review-date">{r.createdAt}</small>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyTrips;