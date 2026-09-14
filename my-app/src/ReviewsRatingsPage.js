// ReviewsRatingsPage.js - With Sidebar
import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import "./ReviewsRatingsPage.css";

// Import sidebar icons
import { 
  FaHome, FaHistory, FaPlane, FaHotel, FaBus, 
  FaCar, FaShoppingBag, FaUser, FaSignOutAlt,
  FaStar, FaComments, FaChartBar, FaThumbsUp
} from "react-icons/fa";
import { MdFlight, MdDirectionsCar, MdHotel, MdDirectionsBus } from "react-icons/md";

export default function ReviewsRatingsPage() {
  const CATEGORIES = ["Flights", "Hotels", "Buses", "Cars", "General"];
  
  const [category, setCategory] = useState("Flights");
  const [reviews, setReviews] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [averageRating, setAverageRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();

  // Fetch reviews when category changes
  useEffect(() => {
    fetchReviews();
    fetchAverageRating();
  }, [category]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/reviews/category/${category}`);
      
      if (response.data.success) {
        setReviews(response.data.reviews || []);
        setReviewCount(response.data.reviews?.length || 0);
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
      // Fallback to localStorage if backend fails
      const saved = localStorage.getItem("reviews");
      if (saved) {
        const allReviews = JSON.parse(saved);
        const categoryReviews = allReviews.filter((r) => r.category === category);
        setReviews(categoryReviews);
        setReviewCount(categoryReviews.length);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchAverageRating = async () => {
    try {
      const response = await axios.get(`/api/reviews/average/${category}`);
      if (response.data.success) {
        setAverageRating(response.data.average || 0);
      }
    } catch (error) {
      console.error("Error fetching average rating:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    // if (!name || !title || !message) {
    //   alert("Please fill in all required fields!");
    //   return;
    // }

    try {
      setSubmitting(true);
      
      const newReview = {
        name,
        email,
        category,
        rating: Number(rating),
        title,
        message,
        createdAt: new Date().toLocaleString(),
      };

      // Try to save to backend
      const response = await axios.post("/api/reviews/add", newReview);
      
      if (response.data.success) {
        // Success - update state with backend response
        setReviews([response.data.review, ...reviews]);
        setReviewCount(reviewCount + 1);
        
        // Also save to localStorage as fallback
        const existingReviews = JSON.parse(localStorage.getItem("reviews") || "[]");
        localStorage.setItem("reviews", JSON.stringify([newReview, ...existingReviews]));
        
        // Reset form
        setName("");
        setEmail("");
        setTitle("");
        setMessage("");
        setRating(5);
        
        // Refresh average rating
        fetchAverageRating();
        
        // alert("Review submitted successfully!");
      }
    } catch (error) {
      console.error("Error submitting review:", error);
      
      // Fallback: Save to localStorage only
      const newReview = {
        id: Date.now(),
        name,
        email,
        category,
        rating: Number(rating),
        title,
        message,
        createdAt: new Date().toLocaleString(),
      };
      
      const existingReviews = JSON.parse(localStorage.getItem("reviews") || "[]");
      localStorage.setItem("reviews", JSON.stringify([newReview, ...existingReviews]));
      
      setReviews([newReview, ...reviews]);
      setReviewCount(reviewCount + 1);
      
      // Reset form
      setName("");
      setEmail("");
      setTitle("");
      setMessage("");
      setRating(5);
      
      // alert("Review saved locally (Backend connection failed)");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const renderStars = (num, interactive = false) => {
    return [...Array(5)].map((_, i) => (
      <span 
        key={i} 
        className={i < num ? "star filled" : "star"}
        onClick={() => interactive && setRating(i + 1)}
        style={{ cursor: interactive ? 'pointer' : 'default' }}
      >
        ★
      </span>
    ));
  };

  // Calculate local average if backend fails
  const displayAverage = averageRating || 
    (reviews.length > 0 ? 
      (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : 0);

  return (
    <div className="dashboard-container">
      {/* SIDEBAR - Same as MyTrips */}
      <div className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          {!sidebarCollapsed && (
            <div className="user-info">
              <div className="user-avatar">
                <FaUser />
              </div>
              <div className="user-details">
                <h3>{currentUser?.name || "User"}</h3>
                <p>{currentUser?.email}</p>
              </div>
            </div>
          )}
          <button 
            className="toggle-sidebar" 
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          >
            {sidebarCollapsed ? '»' : '«'}
          </button>
        </div>

        <nav className="sidebar-menu">
          <div className="menu-section">
            {!sidebarCollapsed && <h4>Navigation</h4>}
            <Link to="/" className="menu-item">
              <FaHome />
              {!sidebarCollapsed && <span>Home</span>}
            </Link>
            <Link to="/my-trips" className="menu-item">
              <FaHistory />
              {!sidebarCollapsed && <span>My Trips</span>}
            </Link>
          </div>

          <div className="menu-section">
            {!sidebarCollapsed && <h4>Bookings</h4>}
            <Link to="/booking?type=flight" className="menu-item submenu">
              <MdFlight />
              {!sidebarCollapsed && <span>Flights</span>}
            </Link>
            <Link to="/booking?type=hotel" className="menu-item submenu">
              <MdHotel />
              {!sidebarCollapsed && <span>Hotels</span>}
            </Link>
            <Link to="/booking?type=bus" className="menu-item submenu">
              <MdDirectionsBus />
              {!sidebarCollapsed && <span>Buses</span>}
            </Link>
            <Link to="/booking?type=car" className="menu-item submenu">
              <MdDirectionsCar />
              {!sidebarCollapsed && <span>Cars</span>}
            </Link>
          </div>

          <div className="menu-section">
            {!sidebarCollapsed && <h4>Products</h4>}
            <Link to="/productdelivery" className="menu-item">
              <FaShoppingBag />
              {!sidebarCollapsed && <span>Shop Products</span>}
            </Link>
          </div>

          <div className="menu-section">
            {!sidebarCollapsed && <h4>Account</h4>}
            <div className="menu-item active">
              <FaStar />
              {!sidebarCollapsed && <span>Reviews</span>}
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
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={category === c ? "active" : ""}
              >
                {c === "Flights" && <FaPlane />}
                {c === "Hotels" && <FaHotel />}
                {c === "Buses" && <FaBus />}
                {c === "Cars" && <FaCar />}
                {c === "General" && <FaComments />}
                {c}
              </button>
            ))}
          </div>

          <div className="average-rating-card">
            <h2>
              <FaChartBar /> Average Rating ({category})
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
            <form onSubmit={handleSubmit} className="review-form">
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Your Name *"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                
                <input
                  type="email"
                  placeholder="Your Email (optional)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <input
                type="text"
                placeholder="Review Title *"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              <textarea
                placeholder="Write your review... *
                
Roman Urdu Example: 'Mujhe Trip Pilot ka experience bohot acha laga. Booking process bohat aasan tha aur customer service bhi excellent thi!'"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows="4"
                required
              />

              <div className="rating-input">
                <label>Rating: {rating}★</label>
                <div className="interactive-stars">
                  {renderStars(rating, true)}
                </div>
              </div>

              <button type="submit" disabled={submitting} className="submit-review-btn">
                {submitting ? "Submitting..." : "Submit Review"}
              </button>
              
              <p className="form-note">
                * Meharbani kar ke review Roman Urdu mai likhein
              </p>
            </form>
          </div>

          <div className="reviews-list">
            <h2>
              <FaComments /> All Reviews ({category})
            </h2>
            
            {loading ? (
              <div className="loading">Loading reviews...</div>
            ) : reviews.length === 0 ? (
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
                      {r.category === "General" && <FaComments />}
                      {r.category}
                    </span>
                    <small className="review-date">{r.createdAt}</small>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}