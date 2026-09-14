
import { Link } from 'react-router-dom';
import React, { useEffect } from 'react';
import './policy.css';

function PrivacyPolicy() {
      useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <div className="policy-page">
      <div className="policy-container">
        <div className="policy-header">
          <h1>Privacy Policy</h1>
          <div className="last-updated">Last updated: December 1, 2024</div>
        </div>
        
        <div className="policy-content">
          <section className="policy-section">
            <h2>1. Information We Collect</h2>
            <p>We collect information to provide better services to all our users. The types of information we collect include:</p>
            
            <h3>Personal Information</h3>
            <ul>
              <li>Name, email address, and phone number</li>
              <li>Billing and shipping addresses</li>
              <li>Payment information (processed securely through our payment partners)</li>
              <li>Travel preferences and requirements</li>
            </ul>
            
            <h3>Automatically Collected Information</h3>
            <ul>
              <li>IP address and browser type</li>
              <li>Device information and operating system</li>
              <li>Usage data and browsing patterns</li>
              <li>Cookies and similar technologies</li>
            </ul>
          </section>

          <section className="policy-section">
            <h2>2. How We Use Your Information</h2>
            <p>We use the information we collect for various purposes:</p>
            <ul>
              <li>To process and manage your bookings</li>
              <li>To provide customer support</li>
              <li>To send booking confirmations and updates</li>
              <li>To improve our services and user experience</li>
              <li>To send promotional offers (with your consent)</li>
              <li>To comply with legal obligations</li>
            </ul>
          </section>

          <section className="policy-section">
            <h2>3. Data Sharing and Disclosure</h2>
            <p>We do not sell your personal information. We may share your information with:</p>
            <ul>
              <li>Travel service providers (hotels, airlines, etc.) to fulfill your bookings</li>
              <li>Payment processors to complete transactions</li>
              <li>Legal authorities when required by law</li>
              <li>Third-party service providers who assist in our operations</li>
            </ul>
          </section>

          <section className="policy-section">
            <h2>4. Data Security</h2>
            <p>We implement appropriate security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction.</p>
          </section>

          <section className="policy-section">
            <h2>5. Your Rights</h2>
            <p>You have the right to:</p>
            <ul>
              <li>Access your personal information</li>
              <li>Correct inaccurate data</li>
              <li>Request deletion of your data</li>
              <li>Opt-out of marketing communications</li>
              <li>Data portability</li>
            </ul>
          </section>

          <div className="policy-info">
            <h3>Contact Us</h3>
            <p>If you have any questions about this Privacy Policy, please contact us at:</p>
            <p>Email: privacy@trippilot.com<br />
            Phone: +92 42 37100115</p>
          </div>

          <Link to="/" className="back-home">← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}

export default PrivacyPolicy;