
import { Link } from 'react-router-dom';
import React, { useEffect } from 'react';
import './policy.css';

function CancellationPolicy() {
      useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <div className="policy-page">
      <div className="policy-container">
        <div className="policy-header">
          <h1>Cancellation Policy</h1>
          <div className="last-updated">Last updated: December 1, 2024</div>
        </div>
        
        <div className="policy-content">
          <section className="policy-section">
            <h2>1. General Cancellation Policy</h2>
            <p>We understand that plans can change. Our cancellation policy is designed to be fair to both our customers and our travel partners.</p>
          </section>

          <section className="policy-section">
            <h2>2. Cancellation Timeframes</h2>
            
            <h3>24+ Hours Before Travel</h3>
            <ul>
              <li>Full refund minus processing fees (5%)</li>
              <li>Refund processed within 7-10 business days</li>
            </ul>

            <h3>6-24 Hours Before Travel</h3>
            <ul>
              <li>50% refund of total booking amount</li>
              <li>Processing fees may apply</li>
            </ul>

            <h3>Less than 6 Hours Before Travel</h3>
            <ul>
              <li>No refund available</li>
              <li>Rescheduling may be possible with fees</li>
            </ul>
          </section>

          <section className="policy-section">
            <h2>3. Special Circumstances</h2>
            <p>In case of emergencies, we may offer more flexible options:</p>
            <ul>
              <li>Medical emergencies (with documentation)</li>
              <li>Flight cancellations by airlines</li>
              <li>Natural disasters</li>
              <li>Government travel restrictions</li>
            </ul>
          </section>

          <section className="policy-section">
            <h2>4. How to Cancel</h2>
            <p>To cancel your booking:</p>
            <ul>
              <li>Login to your account and navigate to "My Bookings"</li>
              <li>Select the booking you wish to cancel</li>
              <li>Follow the cancellation prompts</li>
              <li>Contact customer support for assistance</li>
            </ul>
          </section>

          <div className="contact-info">
            <h3>Need Help Cancelling?</h3>
            <p>Contact our support team:<br />
            Email: support@trippilot.com<br />
            Phone: +92 42 37100115</p>
          </div>

          <Link to="/" className="back-home">← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}

export default CancellationPolicy;