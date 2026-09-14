
import { Link } from 'react-router-dom';
import React, { useEffect } from 'react';
import './policy.css';

function TermsConditions() {
      useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <div className="policy-page">
      <div className="policy-container">
        <div className="policy-header">
          <h1>Terms & Conditions</h1>
          <div className="last-updated">Last updated: December 1, 2024</div>
        </div>
        
        <div className="policy-content">
          <section className="policy-section">
            <h2>1. Acceptance of Terms</h2>
            <p>By accessing and using TravelSite services, you accept and agree to be bound by these Terms and Conditions.</p>
          </section>

          <section className="policy-section">
            <h2>2. Booking and Payments</h2>
            <h3>Booking Confirmation</h3>
            <p>All bookings are subject to availability and confirmation. We reserve the right to decline any booking.</p>
            
            <h3>Payment Terms</h3>
            <ul>
              <li>Full payment may be required at time of booking</li>
              <li>Some bookings may require deposit payments</li>
              <li>All prices are in USD unless specified otherwise</li>
              <li>Additional taxes and fees may apply</li>
            </ul>
          </section>

          <section className="policy-section">
            <h2>3. User Responsibilities</h2>
            <p>You agree to:</p>
            <ul>
              <li>Provide accurate and complete information</li>
              <li>Maintain the confidentiality of your account</li>
              <li>Use the service for lawful purposes only</li>
              <li>Not engage in fraudulent activities</li>
            </ul>
          </section>

          <section className="policy-section">
            <h2>4. Travel Documents</h2>
            <p>It is your responsibility to ensure you have valid:</p>
            <ul>
              <li>Passport with sufficient validity</li>
              <li>Required visas and travel permits</li>
              <li>Vaccination certificates if required</li>
              <li>Travel insurance (recommended)</li>
            </ul>
          </section>

          <section className="policy-section">
            <h2>5. Limitation of Liability</h2>
            <p>TravelSite acts as an intermediary between you and travel service providers. We are not liable for:</p>
            <ul>
              <li>Acts or omissions of third-party providers</li>
              <li>Travel disruptions or cancellations</li>
              <li>Loss or damage to personal belongings</li>
              <li>Personal injury or accidents</li>
            </ul>
          </section>

          <div className="contact-info">
            <h3>Questions?</h3>
            <p>Contact us at: support@trippilot.com</p>
          </div>

          <Link to="/" className="back-home">← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}

export default TermsConditions;