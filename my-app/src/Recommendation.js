//   YEH SINGLE LINE HO:
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Recommendation.css";
// Import images directly
import mureeImg from "./images/muree.jpg";
import hunzaImg from "./images/hunza.jpeg";
import karachiImg from "./images/karachi.jpg";
import pearlImg from "./images/pearlcontinentallahore.jpg";
import serenaImg from "./images/serenalhotel.jpg";
import avariImg from "./images/avaritower.jpg";
import swatImg from "./images/swatvalley.webp";
import neelumImg from "./images/neelumvalley.jpg";

const Recommendations = () => {
  
  const navigate = useNavigate();
       useEffect(() => {
      window.scrollTo(0, 0);
    }, []);
  
  // REAL PRICES - Budget Packages (Per Person, including transport + hotel + basic meals)
  const budgetPackages = [
    { 
      id: 1,
      name: "Weekend in Murree", 
      price: "PKR 12,000", 
      img: mureeImg,
      duration: "2 Nights, 3 Days",
      highlights: ["Snowfall", "Chairlift", "Shopping"],
      includes: ["Bus Transport", "2 Star Hotel", "Breakfast"]
    },
    { 
      id: 2,
      name: "Hunza Adventure", 
      price: "PKR 35,000", 
      img: hunzaImg,
      duration: "4 Nights, 5 Days",
      highlights: ["Attabad Lake", "Ancient Forts", "Culture"],
      includes: ["Transport", "Guest House", "3 Meals"]
    },
    { 
      id: 3,
      name: "Karachi Beach Stay", 
      price: "PKR 18,000", 
      img: karachiImg,
      duration: "3 Nights, 4 Days",
      highlights: ["Beaches", "Seafood", "Shopping"],
      includes: ["Train/Bus Ticket", "Hotel near Beach", "City Tour"]
    },
  ];

  // REAL PRICES - Hotels (Per Night, Standard Room)
  const hotels = [
    { 
      id: 1,
      name: "Pearl Continental, Lahore", 
      rating: "★★★★☆", 
      img: pearlImg,
      location: "Lahore, Punjab",
      price: "PKR 28,000/night"
    },
    { 
      id: 2,
      name: "Serena Hotel, Islamabad", 
      rating: "★★★★★", 
      img: serenaImg,
      location: "Islamabad",
      price: "PKR 45,000/night"
    },
    { 
      id: 3,
      name: "Avari Towers, Karachi", 
      rating: "★★★★☆", 
      img: avariImg,
      location: "Karachi, Sindh",
      price: "PKR 32,000/night"
    },
  ];



  // REAL PLACES with estimated trip costs
  const visitedPlaces = [
    { 
      id: 1,
      name: "Hunza Valley", 
      desc: "Famous for breathtaking views and culture", 
      img: hunzaImg,
      bestTime: "April - October",
      highlights: ["Mountains", "Culture", "Lakes"],
      estimatedBudget: "PKR 25,000 - 40,000",
      transportCost: "PKR 8,000 (Islamabad to Hunza)"
    },
    { 
      id: 2,
      name: "Swat Valley", 
      desc: "The Switzerland of Pakistan", 
      img: swatImg,
      bestTime: "March - October",
      highlights: ["Waterfalls", "Valleys", "Adventure"],
      estimatedBudget: "PKR 15,000 - 25,000",
      transportCost: "PKR 4,000 (Islamabad to Swat)"
    },
    { 
      id: 3,
      name: "Neelum Valley", 
      desc: "Nature lovers' paradise", 
      img: neelumImg,
      bestTime: "May - September",
      highlights: ["Rivers", "Trekking", "Nature"],
      estimatedBudget: "PKR 20,000 - 35,000",
      transportCost: "PKR 6,000 (Islamabad to Muzaffarabad)"
    },
  ];

  const handleViewDetails = (type, id) => {
    navigate(`/recommendations/${type}/${id}`);
  };
    

  return (
    <div className="rec-page">
      <header className="rec-header">
        <h1 className="rec-title">
          Travel Recommendations
        </h1>
        <p className="rec-subtitle">
          Discover the best places, hotels, and packages tailored for your next trip!
        </p>
      </header>

      {/* Budget Packages Section */}
      <section className="rec-section">
        <div className="rec-card-container">
          {budgetPackages.map((pkg) => (
            <div className="rec-card" key={pkg.id}>
              <div className="card-images">
                <img src={pkg.img} alt={pkg.name} className="rec-card-img" />
                <div className="card-badge">Best Value</div>
              </div>
              <div className="card-contents">
                <h3 className="rec-card-title">{pkg.name}</h3>
                <div className="card-meta">
                  <span className="duration">
                    <i className="fas fa-clock"></i> {pkg.duration}
                  </span>
                </div>
                <div className="highlights-tags">
                  {pkg.highlights.map((highlight, index) => (
                    <span key={index} className="highlight-tag">{highlight}</span>
                  ))}
                </div>
                <div className="includes-section">
                  <small><i className="fas fa-check-circle"></i> Includes:</small>
                  <div className="includes-tags">
                    {pkg.includes.map((item, index) => (
                      <span key={index} className="include-tag">{item}</span>
                    ))}
                  </div>
                </div>
                <div className="card-footer">
                  <p className="rec-card-price">{pkg.price}</p>
                  
                  <button 
                    className="rec-card-btn"
                    onClick={() => handleViewDetails('package', pkg.id)}
                  >
                    View Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Hotels Section - Luxury */}
      <section className="rec-section">
        <div className="section-headers">
          <h2 className="rec-section-title">
            Luxury Hotels (5-Star)
          </h2>
          <p className="section-subtitle">Premium stays with world-class amenities</p>
        </div>
        
        <div className="rec-card-container">
          {hotels.map((hotel) => (
            <div className="rec-card" key={hotel.id}>
              <div className="card-images">
                <img src={hotel.img} alt={hotel.name} className="rec-card-img" />
                <div className="rating-badge">{hotel.rating}</div>
              </div>
              <div className="card-contents">
                <h3 className="rec-card-title">{hotel.name}</h3>
                <div className="card-meta">
                  <span className="location">
                    <i className="fas fa-map-marker-alt"></i> {hotel.location}
                  </span>
                </div>
                <div className="hotel-features">
                  <span className="feature">
                    <i className="fas fa-wifi"></i> Free WiFi
                  </span>
                  <span className="feature">
                    <i className="fas fa-swimming-pool"></i> Pool
                  </span>
                  <span className="feature">
                    <i className="fas fa-dumbbell"></i> Gym
                  </span>
                </div>
                <div className="card-footer">
                  <p className="rec-card-price">{hotel.price}</p>
                  <button 
                    className="rec-card-btn"
                    onClick={() => handleViewDetails('hotel', hotel.id)}
                  >
                    View Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>


      {/* Places Section */}
      <section className="rec-section">
        <div className="section-headers">
          <h2 className="rec-section-title">
            Most Visited Places in Pakistan
          </h2>
          <p className="section-subtitle">Natural wonders and cultural gems</p>
        </div>
        
        <div className="rec-card-container">
          {visitedPlaces.map((place) => (
            <div className="rec-card" key={place.id}>
              <div className="card-images">
                <img src={place.img} alt={place.name} className="rec-card-img" />
                <div className="best-time-badge">
                  <i className="fas fa-calendar-alt"></i> Best: {place.bestTime}
                </div>
              </div>
              <div className="card-contents">
                <h3 className="rec-card-title">{place.name}</h3>
                <p className="rec-card-desc">{place.desc}</p>
                <div className="place-highlights">
                  {place.highlights.map((highlight, index) => (
                    <span key={index} className="place-tag">
                      <i className="fas fa-check"></i> {highlight}
                    </span>
                  ))}
                </div>
                <div className="cost-info">
                  <div className="estimated-budget">
                    <i className="fas fa-rupee-sign"></i> <strong>Estimated Budget:</strong> {place.estimatedBudget}
                  </div>
                  <div className="transport-cost">
                    <i className="fas fa-bus"></i> <strong>Transport:</strong> {place.transportCost}
                  </div>
                </div>
                <div className="card-footer">
                  <button 
                    className="explore-btn"
                    onClick={() => handleViewDetails('place', place.id)}
                  >
                    <i className="fas fa-hiking"></i> Plan Your Trip
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="why-section">
        <h2>Why Choose TripPilot?</h2>
        <div className="why-cards">
          <div className="why-card">
            <i className="fas fa-shield-alt"></i>
            <h3>Secure Booking</h3>
            <p>100% secure payments with encryption</p>
          </div>
          <div className="why-card">
            <i className="fas fa-headset"></i>
            <h3>24/7 Support</h3>
            <p>Round-the-clock customer service</p>
          </div>
          <div className="why-card">
            <i className="fas fa-tag"></i>
            <h3>Best Price Guarantee</h3>
            <p>We match any legitimate price</p>
          </div>
          <div className="why-card">
            <i className="fas fa-map-marked-alt"></i>
            <h3>Local Experts</h3>
            <p>Guides with local knowledge</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Recommendations;