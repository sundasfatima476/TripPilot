// TestimonialSection.js
import React, { useEffect, useState } from "react";
import axios from "axios";
import "./testimonial.css";

const TestimonialSection = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);

    const baseURL = window.location.hostname === 'localhost' 
    ? 'http://localhost:5000' 
    : '';


  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${baseURL}/api/reviews/testimonials`);
      
      if (response.data.success) {
        const fetchedTestimonials = response.data.testimonials || [];
        
        // Ensure testimonials have proper date format
        const formattedTestimonials = fetchedTestimonials.map(testimonial => ({
          ...testimonial,
          createdAt: testimonial.createdAt || testimonial.date || new Date().toISOString()
        }));
        
        setTestimonials(formattedTestimonials);
      }
    } catch (error) {
      console.error("Error fetching testimonials:", error);
      // Fallback to localStorage
      const saved = localStorage.getItem("reviews");
      if (saved) {
        try {
          const allReviews = JSON.parse(saved);
          // Get top 3 reviews sorted by rating
          const topReviews = allReviews
            .map(review => ({
              ...review,
              createdAt: review.createdAt || review.date || new Date().toISOString()
            }))
            .sort((a, b) => b.rating - a.rating)
            .slice(0, 3);
          setTestimonials(topReviews);
        } catch (parseError) {
          console.error("Error parsing localStorage data:", parseError);
          setTestimonials([]);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating) => {
    return [...Array(5)].map((_, i) => (
      <span 
        key={i} 
        className={i < rating ? "testimonial-star filled" : "testimonial-star"}
      >
        ★
      </span>
    ));
  };

  const formatDate = (dateString) => {
    if (!dateString || dateString === "Invalid Date") {
      return "Recently";
    }
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return "Recently";
      }
      
      return date.toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric'
      });
    } catch (error) {
      return "Recently";
    }
  };

  const averageRating = testimonials.length > 0 
    ? (testimonials.reduce((sum, t) => sum + (t.rating || 0), 0) / testimonials.length).toFixed(1)
    : "0.0";

  return (
    <section className="testimonial-section">
      <div className="testimonial-container">
        <div className="section-header">
          <h2 className="section-title">What Our Travelers Say</h2>
          <p className="section-subtitle">
           Read stories from fellow travelers who embraced adventure with TripPilot.
          </p>
        </div>

        {/* Stats Section - OUTSIDE cards */}
        <div className="testimonial-stats">
          <div className="stat-items">
            <h3>{testimonials.length}+</h3>
            <p>Happy Travelers</p>
          </div>
          <div className="stat-items">
            <h3>{averageRating}/5</h3>
            <p>Average Rating</p>
          </div>
          <div className="stat-items">
            <h3>100%</h3>
            <p>Satisfaction Rate</p>
          </div>
        </div>

        {loading ? (
          <div className="testimonial-loading">
            <div className="loading-spinner"></div>
            <p>Loading testimonials...</p>
          </div>
        ) : testimonials.length === 0 ? (
          <div className="no-testimonials">
            <p>Be the first to share your experience!</p>
          </div>
        ) : (
          <div className="testimonials-grid">
            {testimonials.map((testimonial, index) => (
              <div key={testimonial._id || index} className="testimonial-card">
                <div className="testimonial-content">
                  {/* Quote icon */}
                  <div className="quote-icon">"</div>
                  
                  <div className="testimonial-message">
                    "{testimonial.message || testimonial.review || "Great experience!"}"
                  </div>
                  
                  <div className="testimonial-rating">
                    {renderStars(testimonial.rating || 5)}
                  </div>
                </div>
                
                <div className="testimonial-footer">
                  <div className="testimonial-author">
                    <div className="author-avatar">
                      {testimonial.name ? testimonial.name.charAt(0).toUpperCase() : "U"}
                    </div>
                    <div className="author-info">
                      <h4>{testimonial.name || "Anonymous Traveler"}</h4>
                      <p className="author-category">{testimonial.category || "Traveler"}</p>
                      <p className="author-date">{formatDate(testimonial.createdAt)}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </section>
  );
};

export default TestimonialSection;