import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './App.css';
import Logo from './images/logo3.png';
function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
     
          <div className="footer-section">
           
               <div className='header-logo'>
              <img src={Logo} alt='Logo' /> 
            
          
             <h3> TripPilot</h3>
             </div>
            <p>Your trusted partner for unforgettable travel experiences. We make your dream vacations come true with the best deals and services.</p>
          </div>
 

     

<div className="footer-section">
  <h4>Contact Us</h4>
  <Link to='/contact' className="contact-information">
    <div className="contact-items">
      <i className="fas fa-map-marker-alt"></i>
      <span>Islampura, Lahore, Pakistan</span>
    </div>
    <div className="contact-items">
      <i className="fas fa-phone-alt"></i>
      <span>+92 42 37100115</span>
    </div>
    <div className="contact-items">
      <i className="fas fa-envelope"></i>
      <span>info@trippilot.com</span>
    </div>
    <div className="contact-items">
      <i className="fas fa-headset"></i>
      <span>24/7 Customer Support</span>
    </div>
   
  </Link>
</div>

          <div className="footer-section">
            <h4>Support & Legal</h4>
            <ul className="footer-links">
              <li><Link to="/FAQs">FAQs</Link></li>
          
              <li> <Link to="/privacy-policy">Privacy Policy</Link></li>
 <li> <Link to="/terms-conditions">Terms & Conditions</Link></li>
  <li><Link to="/cancellation-policy">Cancellation Policy</Link></li>
  <li><Link to="/refund-policy">Refund Policy</Link></li>
            </ul>
          </div>
        </div>
      </div> {/* Close footer-container here */}
      
      {/* Move footer-bottom OUTSIDE the container */}
      <div className="footer-bottom">
        <div className="footer-bottom-content">
          <p>&copy; 2025 Travel & Trip. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;