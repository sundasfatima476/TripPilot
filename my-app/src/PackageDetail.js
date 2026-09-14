
import { useParams, useNavigate } from 'react-router-dom';
import React, { useState, useEffect } from "react";
import './PackageDetail.css';
// Import images directly
import mureeImg from "./images/muree.jpg";
import hunzaImg from "./images/hunza.jpeg";
import karachiImg from "./images/karachi.jpg";
import pearlImg from "./images/pearlcontinentallahore.jpg";
import serenaImg from "./images/serenalhotel.jpg";
import avariImg from "./images/avaritower.jpg";
import swatImg from "./images/swatvalley.webp";
import neelumImg from "./images/neelumvalley.jpg";


const PackageDetail = () => {
      useEffect(() => {
      window.scrollTo(0, 0);
    }, []);
  const { type, id } = useParams();
  const navigate = useNavigate();

  // Package data
  const budgetPackages = [
    { 
      id: 1,
      name: "Weekend in Murree",
      price: "PKR 15,000",
      description: "Enjoy a relaxing weekend getaway in the beautiful hill station of Murree. Perfect for families and couples.",
      duration: "2 Nights, 3 Days",
      includes: [
        "Hotel accommodation (2 nights)",
        "Breakfast & Dinner",
        "Sightseeing tour",
        "Transport from Islamabad",
        "Guide services"
      ],
      itinerary: [
        "Day 1: Arrival in Murree, check-in at hotel",
        "Day 2: Sightseeing - Mall Road, Kashmir Point, Pindi Point",
        "Day 3: Breakfast and departure"
      ],
      bestTime: "October to March",
      img: mureeImg
    },
    { 
      id: 2,
      name: "Hunza Adventure",
      price: "PKR 25,000",
      description: "Experience the majestic beauty of Hunza Valley with this adventure-packed tour.",
      duration: "4 Nights, 5 Days",
      includes: [
        "Hotel accommodation (4 nights)",
        "All meals included",
        "All sightseeing tours",
        "Transport in 4x4 vehicle",
        "Professional guide",
        "Entrance fees to attractions"
      ],
      itinerary: [
        "Day 1: Islamabad to Hunza (travel day)",
        "Day 2: Karimabad, Baltit Fort, Altit Fort",
        "Day 3: Attabad Lake, Passu Cones",
        "Day 4: Khunjerab Pass (subject to availability)",
        "Day 5: Return to Islamabad"
      ],
      bestTime: "April to October",
      img: hunzaImg
    },
    { 
      id: 3,
      name: "Karachi Beach Stay",
      price: "PKR 18,000",
      description: "Experience the vibrant city life and beautiful beaches of Karachi.",
      duration: "3 Nights, 4 Days",
      includes: [
        "Beach resort accommodation",
        "Breakfast included",
        "City tour",
        "Airport transfers",
        "Beach activities"
      ],
      itinerary: [
        "Day 1: Arrival, check-in at beach resort",
        "Day 2: City tour - Mazar-e-Quaid, Clifton Beach",
        "Day 3: Port Grand, Dolphin watching (seasonal)",
        "Day 4: Shopping and departure"
      ],
      bestTime: "November to February",
      img: karachiImg
    }
  ];

  // Hotels data
  const hotels = [
    {
      id: 1,
      name: "Pearl Continental, Lahore",
      rating: "★★★★☆",
      description: "Luxury 5-star hotel located in the heart of Lahore with world-class amenities.",
      price: "PKR 12,000/night",
      amenities: [
        "Free WiFi", "Swimming Pool", "Spa & Wellness Center",
        "Multiple Restaurants", "Fitness Center", "Business Center"
      ],
      location: "Shahrah-e-Quaid-e-Azam, Lahore",
      checkIn: "2:00 PM",
      checkOut: "12:00 PM",
      contact: "+92 42 111 505 505",
      img: pearlImg
    },
    {
      id: 2,
      name: "Serena Hotel, Islamabad",
      rating: "★★★★★",
      description: "Award-winning luxury hotel with beautiful gardens and excellent service.",
      price: "PKR 15,000/night",
      amenities: [
        "Luxury Spa", "Outdoor Pool", "Fine Dining Restaurants",
        "Conference Halls", "Gymnasium", "Beauty Salon"
      ],
      location: "G-5/1, Islamabad",
      checkIn: "3:00 PM",
      checkOut: "12:00 PM",
      contact: "+92 51 111 133 133",
      img: serenaImg
    },
    {
      id: 3,
      name: "Avari Towers, Karachi",
      rating: "★★★★☆",
      description: "Iconic luxury hotel offering panoramic views of the Arabian Sea.",
      price: "PKR 10,000/night",
      amenities: [
        "Sea View Rooms", "Rooftop Pool", "Multiple Restaurants",
        "Shopping Arcade", "Business Center", "24/7 Room Service"
      ],
      location: "Fatima Jinnah Road, Karachi",
      checkIn: "2:00 PM",
      checkOut: "12:00 PM",
      contact: "+92 21 111 282 747",
      img: avariImg
    }
  ];

  // Places data
  const places = [
    {
      id: 1,
      name: "Hunza Valley",
      description: "Famous for breathtaking views and rich culture",
      detailedDescription: "Hunza Valley is a mountainous valley in Gilgit-Baltistan, known for its stunning scenery, friendly people, and ancient forts. Often called 'Heaven on Earth', it offers spectacular views of Rakaposhi, Diran, and Ultar peaks.",
      bestTime: "April to October",
      attractions: [
        "Karimabad Bazaar",
        "Baltit Fort & Altit Fort",
        "Attabad Lake",
        "Passu Cones",
        "Khunjerab Pass"
      ],
      activities: [
        "Trekking and Hiking",
        "Photography",
        "Cultural tours",
        "Lakeside picnics",
        "Shopping for local handicrafts"
      ],
      tips: [
        "Carry warm clothes even in summer",
        "Acclimatize to high altitude",
        "Try local apricots and walnuts",
        "Respect local customs"
      ],
      img: hunzaImg
    },
    {
      id: 2,
      name: "Swat Valley",
      description: "The Switzerland of Pakistan",
      detailedDescription: "Swat Valley is often called the 'Switzerland of the East' due to its stunning alpine scenery, lush green meadows, and flowing rivers. It's a paradise for nature lovers and adventure seekers.",
      bestTime: "March to October",
      attractions: [
        "Malam Jabba Ski Resort",
        "Mahodand Lake",
        "Mingora City",
        "Ushu Forest",
        "Kalam Valley"
      ],
      activities: [
        "Skiing (winter)",
        "Trekking and camping",
        "Fishing in River Swat",
        "Photography",
        "Exploring archaeological sites"
      ],
      tips: [
        "Carry comfortable trekking shoes",
        "Book accommodation in advance during peak season",
        "Try local trout fish",
        "Carry rain gear in monsoon"
      ],
      img: swatImg
    },
    {
      id: 3,
      name: "Neelum Valley",
      description: "Nature lovers' paradise",
      detailedDescription: "Neelum Valley in Azad Kashmir is named after the Neelum River which flows through it. Known for its pristine beauty, crystal clear rivers, and lush green forests.",
      bestTime: "May to September",
      attractions: [
        "Kutton Waterfall",
        "Sharda Forest",
        "Kel Valley",
        "Arang Kel Village",
        "Ratti Gali Lake"
      ],
      activities: [
        "River rafting",
        "Trekking to remote villages",
        "Camping by riverside",
        "Photography",
        "Trout fishing"
      ],
      tips: [
        "Permit required for some areas",
        "Carry warm clothing",
        "Fuel stations are limited",
        "Respect local customs and traditions"
      ],
      img: neelumImg
    }
  ];

  // Get current item based on type and id
  let currentItem;
  if (type === 'package') {
    currentItem = budgetPackages.find(pkg => pkg.id === parseInt(id));
  } else if (type === 'hotel') {
    currentItem = hotels.find(hotel => hotel.id === parseInt(id));
  } else if (type === 'place') {
    currentItem = places.find(place => place.id === parseInt(id));
  }

  if (!currentItem) {
    return (
      <div className="package-detail">
        <div className="package-not-found">
          <h2>Item Not Found</h2>
          <p>The requested package/hotel/place could not be found.</p>
          <button onClick={() => navigate('/recommendations')}>Back to Recommendations</button>
        </div>
      </div>
    );
  }

//  const handleBookNow = () => {
//   // If it's a hotel package, go to hotels tab, otherwise go to buses tab
//   const targetTab = type === 'hotel' || (type === 'package' && currentItem.name.toLowerCase().includes('hotel')) 
//     ? 'hotels' 
//     : 'buses';

//   navigate('/booking', { 
//     state: { 
//       activeTab: targetTab
//     } 
//   });
// };

// In PackageDetail.js - update the handleBookNow function
const handleBookNow = () => {
  // Determine target tab
  const targetTab = type === 'hotel' || (type === 'package' && currentItem.name.toLowerCase().includes('hotel')) 
    ? 'hotels' 
    : 'buses';

  // Extract hotel name for hotel packages
  let hotelName = null;
  if (type === 'hotel') {
    hotelName = currentItem.name;
  } else if (type === 'package' && currentItem.name.toLowerCase().includes('hotel')) {
    // Extract hotel name from package name
    if (currentItem.name.includes('Pearl')) hotelName = 'Pearl Continental';
    else if (currentItem.name.includes('Serena')) hotelName = 'Serena Hotel';
    else if (currentItem.name.includes('Avari')) hotelName = 'Avari Towers';
    else if (currentItem.name.includes('Lockwood')) hotelName = 'Lockwood Hotel';
    else if (currentItem.name.includes('Swiss')) hotelName = 'Swiss Hotel';
  }

  navigate('/booking', { 
    state: { 
      activeTab: targetTab,
      packageData: {
        name: currentItem.name,
        duration: currentItem.duration,
        price: currentItem.price,
        description: currentItem.description,
        type: type,
        hotelName: hotelName // Pass hotel name for auto-selection
      }
    } 
  });
};

  return (
    <div className="package-detail">
      <button className="back-btn" onClick={() => navigate('/recommendation')}>
        ← Back to Recommendations
      </button>

      <div className="package-header">
        <img src={currentItem.img} alt={currentItem.name} className="detail-img" />
        <div className="package-info">
          <h1>{currentItem.name}</h1>
          {currentItem.price && <h2 className="package-price">{currentItem.price}</h2>}
          {currentItem.rating && <div className="package-rating">{currentItem.rating}</div>}
          <p className="package-description">{currentItem.description || currentItem.detailedDescription}</p>
          
          {currentItem.duration && (
            <div className="package-meta">
              <span><i className="fas fa-calendar"></i> {currentItem.duration}</span>
              {currentItem.bestTime && <span><i className="fas fa-sun"></i> Best Time: {currentItem.bestTime}</span>}
            </div>
          )}

          <button className="book-now-btn" onClick={handleBookNow}>
            <i className="fas fa-calendar-check"></i> Book Now
          </button>
        </div>
      </div>

      <div className="package-content">
        {type === 'package' && (
          <>
            <div className="content-section">
              <h3><i className="fas fa-list-check"></i> Package Includes</h3>
              <ul>
                {currentItem.includes.map((item, index) => (
                  <li key={index}><i className="fas fa-check"></i> {item}</li>
                ))}
              </ul>
            </div>

            <div className="content-section">
              <h3><i className="fas fa-route"></i> Itinerary</h3>
              <div className="itinerary">
                {currentItem.itinerary.map((day, index) => (
                  <div className="day" key={index}>
                    <span className="day-number">Day {index + 1}</span>
                    <p>{day}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {type === 'hotel' && (
          <>
            <div className="content-section">
              <h3><i className="fas fa-map-marker-alt"></i> Location</h3>
              <p>{currentItem.location}</p>
              <div className="hotel-timings">
                <div>
                  <strong>Check-in:</strong> {currentItem.checkIn}
                </div>
                <div>
                  <strong>Check-out:</strong> {currentItem.checkOut}
                </div>
              </div>
              <div className="contact-info">
                <strong>Contact:</strong> {currentItem.contact}
              </div>
            </div>

            <div className="content-section">
              <h3><i className="fas fa-spa"></i> Amenities & Facilities</h3>
              <div className="amenities-grid">
                {currentItem.amenities.map((amenity, index) => (
                  <div className="amenity" key={index}>
                    <i className="fas fa-check-circle"></i> {amenity}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {type === 'place' && (
          <>
            <div className="content-section">
              <h3><i className="fas fa-map-pin"></i> Main Attractions</h3>
              <div className="attractions">
                {currentItem.attractions.map((attraction, index) => (
                  <div className="attraction" key={index}>
                    <i className="fas fa-mountain"></i> {attraction}
                  </div>
                ))}
              </div>
            </div>

            <div className="content-section">
              <h3><i className="fas fa-hiking"></i> Activities</h3>
              <div className="activities">
                {currentItem.activities.map((activity, index) => (
                  <div className="activity" key={index}>
                    <i className="fas fa-check"></i> {activity}
                  </div>
                ))}
              </div>
            </div>

            <div className="content-section">
              <h3><i className="fas fa-lightbulb"></i> Travel Tips</h3>
              <div className="tips">
                {currentItem.tips.map((tip, index) => (
                  <div className="tip" key={index}>
                    <i className="fas fa-info-circle"></i> {tip}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        <div className="content-section">
          <h3><i className="fas fa-star"></i> Why Choose This?</h3>
          <div className="highlights">
            {type === 'package' && (
              <>
                <div className="highlight">
                  <i className="fas fa-wallet"></i>
                  <div>
                    <h4>Great Value</h4>
                    <p>Best price for the included services</p>
                  </div>
                </div>
                <div className="highlight">
                  <i className="fas fa-shield-alt"></i>
                  <div>
                    <h4>Hassle-Free</h4>
                    <p>Everything arranged for you</p>
                  </div>
                </div>
                <div className="highlight">
                  <i className="fas fa-users"></i>
                  <div>
                    <h4>Group Discounts</h4>
                    <p>Special rates for groups</p>
                  </div>
                </div>
              </>
            )}

            {type === 'hotel' && (
              <>
                <div className="highlight">
                  <i className="fas fa-crown"></i>
                  <div>
                    <h4>Luxury Experience</h4>
                    <p>Premium services and amenities</p>
                  </div>
                </div>
                <div className="highlight">
                  <i className="fas fa-location-dot"></i>
                  <div>
                    <h4>Prime Location</h4>
                    <p>Centrally located for easy access</p>
                  </div>
                </div>
                <div className="highlight">
                  <i className="fas fa-utensils"></i>
                  <div>
                    <h4>Fine Dining</h4>
                    <p>Multiple restaurant options</p>
                  </div>
                </div>
              </>
            )}

            {type === 'place' && (
              <>
                <div className="highlight">
                  <i className="fas fa-camera"></i>
                  <div>
                    <h4>Photographer's Paradise</h4>
                    <p>Breathtaking views at every turn</p>
                  </div>
                </div>
                <div className="highlight">
                  <i className="fas fa-leaf"></i>
                  <div>
                    <h4>Eco-Friendly</h4>
                    <p>Preserved natural beauty</p>
                  </div>
                </div>
                <div className="highlight">
                  <i className="fas fa-heart"></i>
                  <div>
                    <h4>Cultural Richness</h4>
                    <p>Deep cultural heritage</p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="cta-section">
          <h2>Ready to Experience This?</h2>
          <p>Book now to secure your spot and create unforgettable memories!</p>
          <button className="cta-book-btn" onClick={handleBookNow}>
            <i className="fas fa-calendar-plus"></i> Book Now
          </button>
          <button className="cta-inquiry-btn" onClick={() => alert('Our team will contact you soon!')}>
            <i className="fas fa-question-circle"></i> Make Inquiry
          </button>
        </div>
      </div>
    </div>
  );
};

export default PackageDetail;