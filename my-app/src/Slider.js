import React, { useState, useEffect } from 'react';
import './Slider.css';
import service1 from './images/icon14.jpeg'; 
import service2 from './images/icon15.jpeg'; 
import service3 from './images/icon16.jpg'; 
import service4 from './images/icon17.jpg'; 
import { useNavigate } from 'react-router-dom';

const Slider = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const navigate = useNavigate();
  
  const contents = [
    {
      id: 1,
      icon: service1,
      title: "Hotel Bookings",
      description: "Luxury hotels, resorts, and budget stays worldwide",
      features: ["5,000+ Hotels", "Best Price", "Free Cancellation"],
      buttonText: "Book Hotel",
       tab: "hotels" ,
       action:"booking"
    },
    {
      id: 2,
      icon: service2,
      title: "Flight Tickets", 
      description: "Domestic and international flights at best prices",
      features: ["All Airlines", "Flexible Dates", "24/7 Support"],
      buttonText: "Book Flight",
       tab: "flights",
       action:"booking"

    },
    {
      id: 3,
      icon: service3,
      title: "Tour Packages",
      description: "All-inclusive packages with hotels, meals & transport",
      features: ["Guided Tours", "Meals Included", "Transport"],
      buttonText: "View Packages",
      tab:"package" ,
      action:"recommendation"
    },
    {
      id: 4,
      icon: service4,
      title: "Car Rental",
      description: "Self-drive cars for city tours and road trips",
      features: ["All Car Types", "Insurance", "Unlimited Mileage"],
      buttonText: "Rent Car",
      tab: "cars",
      action:"booking"
    },
  ];
//   Function: Button click karne par appropriate page par jaye
  const handleServiceClick = (content) => {
    if (content.action === "recommendation") {
      // Recommendation page par jaye
      navigate('/recommendation');
    } else {
      // Booking page par specific tab ke saath jaye
      navigate('/booking', { 
        state: { 
          activeTab: content.tab 
        } 
      });
    }
  };
  // Auto-slide functionality
  useEffect(() => {
    if (!isHovered) {
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % contents.length);
      }, 3000);
      
      return () => clearInterval(interval);
    }
  }, [isHovered, contents.length]);

  const changeContentIndex = (direction) => {
    setCurrentIndex((prev) => (prev + direction + contents.length) % contents.length);
  };

  const getContentStyle = (index) => {
    const position = (index - currentIndex + contents.length) % contents.length;
    
    // Only show current slide and immediate neighbors
    if (position === 0) {
      return { transform: 'translateX(0) scale(1)', zIndex: 5, opacity: 1, pointerEvents: 'auto' };
    } else if (position === 1) {
      return { transform: 'translateX(80px) scale(0.9)', zIndex: 4, opacity: 0.7, pointerEvents: 'none' };
    } else if (position === contents.length - 1) {
      return { transform: 'translateX(-80px) scale(0.9)', zIndex: 4, opacity: 0.7, pointerEvents: 'none' };
    } else {
      return { transform: 'translateX(0) scale(0.7)', zIndex: 1, opacity: 0, pointerEvents: 'none' };
    }
  };

  return (
    <section className="stack-carousel-section">
      <div className="stack-container">
        <div className="section-header">
          <h2>Travel Services</h2>
          <p>Explore our premium travel services</p>
        </div>

        <div className="stack-carousel-container">
          <button className="carousel-nav-btn prev-btn" onClick={() => changeContentIndex(-1)}>‹</button>

          <div 
            className="content-stack"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {contents.map((content, index) => (
              <div
                key={content.id}
                className="stack-content"
                style={getContentStyle(index)}
                // Remove onClick from individual slides
              >
                <div className="content-wrapper">
                  <div className="content-image">
                    <img src={content.icon} alt={content.title} className='content-img' />
                  </div>
                  
                  <div className="content-details">
                    <h3>{content.title}</h3>
                    <p className="content-description">{content.description}</p>
                    
                    <div className="content-features">
                      {content.features.map((feature, i) => (
                        <span key={i} className="feature-tag">{feature}</span>
                      ))}
                    </div>
                    
                    <button className="service-btn"
                      onClick={() => handleServiceClick(content)} >
                      {content.buttonText}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button className="carousel-nav-btn next-btns" onClick={() => changeContentIndex(1)}>›</button>
        </div>

        {/* Indicators */}
        <div className="stack-indicators">
          {contents.map((_, index) => (
            <button
              key={index}
              className={`stack-indicator ${index === currentIndex ? 'active' : ''}`}
              onClick={() => setCurrentIndex(index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default Slider;