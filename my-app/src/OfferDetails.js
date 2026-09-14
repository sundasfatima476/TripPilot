import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Link } from 'react-router-dom';
import './OfferDetails.css';
import lahore from './images/icon12.webp';
import karachi from './images/karachi.jpg';
import islamabad from './images/icon3.jpg';
import rawalpindi from './images/rawalpindi.webp';
import peshawar from './images/peshawar.jpeg';
import quetta from './images/quetta.jpeg';
import multan from './images/multan.jpeg'; 
import faisalabad from './images/faisalabad.jpeg'; 

const PakistaniCities = () => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('lahore');
  const [currentSlide, setCurrentSlide] = useState(0);
  const sliderRef = useRef(null);
  const cityDetailsRef = useRef(null);
  
  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }, [activeTab]);
  
  const citiesData = {
    lahore: {
      name: 'Lahore',
      title: 'The Heart of Pakistan',
      description: 'Lahore is known as the cultural capital of Pakistan. Famous for its rich Mughal heritage, delicious food, and vibrant festivals.',
      image: lahore,
      highlights: [
        'Badshahi Mosque - One of the largest mosques in the world',
        'Lahore Fort - UNESCO World Heritage Site',
        'Shalimar Gardens - Mughal-era paradise garden',
        'Food Street - Famous for Lahori cuisine',
        'Wagah Border - Daily flag ceremony'
      ],
      bestTime: 'October to March',
      famousFor: 'Food, Culture, History'
    },
    karachi: {
      name: 'Karachi',
      title: 'The City of Lights',
      description: 'Karachi is the economic hub and largest city of Pakistan. Known for its beaches, business centers, and diverse culture.',
      image: karachi,
      highlights: [
        'Clifton Beach - Popular beach destination',
        'Mazar-e-Quaid - Tomb of founder Muhammad Ali Jinnah',
        'Pakistan Maritime Museum',
        'Dolmen Mall - Largest shopping mall',
        'Port Grand - Entertainment complex'
      ],
      bestTime: 'November to February',
      famousFor: 'Business, Beaches, Food'
    },
    islamabad: {
      name: 'Islamabad',
      title: 'The Green City',
      description: 'Islamabad is the capital city of Pakistan, known for its cleanliness, modern infrastructure, and beautiful natural surroundings.',
      image: islamabad,
      highlights: [
        'Faisal Mosque - Largest mosque in South Asia',
        'Margalla Hills - Hiking and nature trails',
        'Pakistan Monument - National monument',
        'Lok Virsa Museum - Cultural heritage museum',
        'Daman-e-Koh - Scenic viewpoint'
      ],
      bestTime: 'March to May, September to November',
      famousFor: 'Natural Beauty, Modern Infrastructure'
    },
    rawalpindi: {
      name: 'Rawalpindi',
      title: 'The Twin City',
      description: 'Rawalpindi is the twin city of Islamabad, known for its historic bazaars, military significance, and vibrant markets.',
      image: rawalpindi,
      highlights: [
        'Raja Bazaar - Largest traditional market',
        'Ayub National Park',
        'Rawalpindi Cricket Stadium',
        'Army Museum',
        'Ghanta Ghar - Historic clock tower'
      ],
      bestTime: 'October to March',
      famousFor: 'Markets, Military History'
    },
    peshawar: {
      name: 'Peshawar',
      title: 'The City of Flowers',
      description: 'Peshawar is one of the oldest cities in South Asia, known for its rich history, traditional markets, and Pathan culture.',
      image: peshawar,
      highlights: [
        'Qissa Khawani Bazaar - Storytellers Market',
        'Peshawar Museum',
        'Bala Hisar Fort - Historic fort',
        'Mahabat Khan Mosque',
        'Khyber Pass - Historic mountain pass'
      ],
      bestTime: 'October to April',
      famousFor: 'History, Culture, Hospitality'
    },
    quetta: {
      name: 'Quetta',
      title: 'The Fruit Garden',
      description: 'Quetta is the provincial capital of Balochistan, famous for its fruit gardens, dry fruits, and beautiful mountain landscapes.',
      image: quetta,
      highlights: [
        'Hanna Lake - Beautiful mountain lake',
        'Urak Valley',
        'Quetta Geological Museum',
        'Hazarganji Chiltan National Park',
        'Ziarat Residency - Historic building'
      ],
      bestTime: 'April to June, September to November',
      famousFor: 'Fruits, Mountains, Natural Beauty'
    },
    multan: {
      name: 'Multan',
      title: 'The City of Saints',
      description: 'Multan is known as the City of Saints due to its large number of Sufi shrines. Famous for its blue pottery and handicrafts.',
      image: multan,
      highlights: [
        'Shrine of Bahauddin Zakariya',
        'Multan Fort',
        'Shahi Eid Gah Mosque',
        'Ghanta Ghar - Clock Tower',
        'Tomb of Shah Rukn-e-Alam'
      ],
      bestTime: 'October to March',
      famousFor: 'Sufi Shrines, Handicrafts'
    },
    faisalabad: {
      name: 'Faisalabad',
      title: 'The Manchester of Pakistan',
      description: 'Faisalabad is the industrial hub of Pakistan, known for its textile industry, clock tower, and agricultural university.',
      image: faisalabad,
      highlights: [
        'Clock Tower - Ghanta Ghar',
        'Jinnah Gardens',
        'Lyallpur Museum',
        'Chenab Club',
        'Faisalabad Hockey Stadium'
      ],
      bestTime: 'October to March',
      famousFor: 'Textile Industry, Agriculture'
    }
  };

  const otherCities = Object.keys(citiesData).filter(cityKey => cityKey !== activeTab);
  const slidesToShow = 3;

  useEffect(() => {
    if (location.state && location.state.selectedCity) {
      setActiveTab(location.state.selectedCity);
    }
  }, [location.state]);


  

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % otherCities.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + otherCities.length) % otherCities.length);
  };

  const getVisibleCards = () => {
    const cards = [];
    for (let i = 0; i < slidesToShow; i++) {
      const index = (currentSlide + i) % otherCities.length;
      cards.push(otherCities[index]);
    }
    return cards;
  };

  const city = citiesData[activeTab];

  return (
    <div className="pakistani-cities-container">
      <div className="cities-header">
        <h2>
          Explore Pakistani Cities
        </h2>
        <p>
          Discover the beauty, culture, and heritage of Pakistan's most famous cities
        </p>
      </div>

      <div ref={cityDetailsRef} className="city-details-container">
        <div className="city-image-section">
          <div className="city-image-wrapper">
            <img src={city.image} alt={city.name} className="city-main-image" />
            <div className="city-image-overlay">
              <h2><i className="fas fa-map-marker-alt overlay-icon"></i>{city.name}</h2>
              <p><i className="fas fa-crown overlay-icon"></i>{city.title}</p>
            </div>
          </div>
          
          <div className="city-quick-info">
            <div className="info-card">
              <span className="info-icon"><i className="fas fa-calendar-alt calendar-icon"></i></span>
              <div>
                <h4>Best Time to Visit</h4>
                <p>{city.bestTime}</p>
              </div>
            </div>
            
            <div className="info-card">
              <span className="info-icon"><i className="fas fa-trophy trophy-icon"></i></span>
              <div>
                <h4>Famous For</h4>
                <p>{city.famousFor}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="city-info-section">
          <h2 className="city-name">{city.name}</h2>
          <h3 className="city-title">{city.title}</h3>
          
          <p className="city-description"><i className="fas fa-info-circle description-icon"></i>{city.description}</p>
          
          <div className="city-highlights">
            <h4><i className="fas fa-gem highlights-icon"></i>Top Attractions</h4>
            <ul>
              {city.highlights.map((highlight, index) => (
                <li key={index}>
                  <span className="highlight-icon"><i className="fas fa-map-pin pin-icon"></i></span>
                  {highlight}
                </li>
              ))}
            </ul>
          </div>

          <div className="city-travel-tips">
            <h4><i className="fas fa-lightbulb tips-icon"></i>Travel Tips</h4>
            <div className="tips-grid">
              <div className="tip-card">
                <h5><i className="fas fa-bus transport-icon"></i>Transport</h5>
                <p>Local rickshaws and taxis available. Metro bus available in major cities.</p>
              </div>
              <div className="tip-card">
                <h5><i className="fas fa-utensils food-icon"></i>Food</h5>
                <p>Must try local cuisine. Street food is delicious but ensure hygiene.</p>
              </div>
              <div className="tip-card">
                <h5><i className="fas fa-hotel hotel-icon"></i>Accommodation</h5>
                <p>Hotels range from budget to 5-star. Book in advance during peak season.</p>
              </div>
              <div className="tip-card">
                <h5><i className="fas fa-hands-helping culture-icon"></i>Culture</h5>
                <p>Respect local customs and dress modestly, especially when visiting religious sites.</p>
              </div>
            </div>
          </div>

          <div className="city-actions">
           
            <Link to='/booking' className="book-btn">
              <i className="fas fa-plane book-icon"></i>
              Book a Trip to {city.name}
            </Link>
          </div>
        </div>
      </div>

      <div className="other-cities-section">
        <h3>
          Explore Other Cities
        </h3>
        
        <div className="slider-container">
          <button className="slider-btn prev-btn" onClick={prevSlide}>
            <i className="fas fa-chevron-left"></i>
          </button>
          
          <div className="slider-track" ref={sliderRef}>
            <div className="slider-inner">
              {getVisibleCards().map((cityKey, index) => {
                const otherCity = citiesData[cityKey];
                return (
                  <div 
                    key={`${cityKey}-${index}`}
                    className={`other-city-card ${index === 0 ? 'active' : ''}`}
                    onClick={() => {
                      setActiveTab(cityKey);
                      const cardIndex = otherCities.indexOf(cityKey);
                      setCurrentSlide(cardIndex);
                    }}
                  >
                    <div className="other-city-image">
                      <img src={otherCity.image} alt={otherCity.name} />
                    </div>
                    <div className="other-city-info">
                      <h4><i className="fas fa-map-marker card-icons"></i>{otherCity.name}</h4>
                      <p><i className="fas fa-certificate card-sub-icon"></i>{otherCity.title}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          
          <button className="slider-btn next-btn" onClick={nextSlide}>
            <i className="fas fa-chevron-right"></i>
          </button>
        </div>
        
        <div className="slider-dots">
          {Array.from({ length: otherCities.length }).map((_, index) => (
            <button
              key={index}
              className={`slider-dot ${currentSlide === index ? 'active' : ''}`}
              onClick={() => setCurrentSlide(index)}
            >
              <i className="fas fa-circle dot-icon"></i>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PakistaniCities;