
import { Link } from 'react-router-dom';
import React, { useEffect } from 'react';
import './policy.css';

function RefundPolicy() {
      useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <div className="policy-page">
      <div className="policy-container">
        <div className="policy-header">
          <h1>Refund Policy</h1>
          <div className="last-updated">Last updated: December 1, 2024</div>
        </div>
        
        <div className="policy-content">
          <section className="policy-section">
            <h2>1. Refund Eligibility</h2>
            <p>Refunds are processed according to our cancellation policy and the following guidelines:</p>
          </section>

          <section className="policy-section">
            <h2>2. Refund Processing</h2>
            
            <h3>Processing Time</h3>
            <ul>
              <li>Standard refunds: 7-10 business days</li>
              <li>Express processing available for urgent cases</li>
              <li>International refunds may take 14-21 business days</li>
            </ul>

            <h3>Refund Method</h3>
            <ul>
              <li>Refunds are issued to the original payment method</li>
              <li>Credit card refunds appear in 3-5 business days</li>
              <li>Bank transfers may take 5-7 business days</li>
            </ul>
          </section>

          <section className="policy-section">
            <h2>3. Non-Refundable Items</h2>
            <p>The following are typically non-refundable:</p>
            <ul>
              <li>Processing and service fees</li>
              <li>Third-party provider fees</li>
              <li>Special event tickets</li>
              <li>Customized or personalized services</li>
            </ul>
          </section>

          <section className="policy-section">
            <h2>4. Partial Refunds</h2>
            <p>Partial refunds may be issued in cases of:</p>
            <ul>
              <li>Service disruptions</li>
              <li>Partial cancellations by providers</li>
              <li>Significant changes to booked services</li>
            </ul>
          </section>

          <section className="policy-section">
            <h2>5. Dispute Resolution</h2>
            <p>If you believe a refund was processed incorrectly:</p>
            <ul>
              <li>Contact customer support within 30 days</li>
              <li>Provide booking details and supporting documents</li>
              <li>We will investigate and respond within 5 business days</li>
            </ul>
          </section>

          <div className="contact-info">
            <h3>Refund Questions?</h3>
            <p>Our support team is here to help:<br />
            Email: refunds@trippilot.com<br />
            Phone: +92 42 37100115</p>
          </div>

          <Link to="/" className="back-home">← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}

export default RefundPolicy;