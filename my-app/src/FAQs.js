import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './FAQs.css';


const FAQ = () => {
  const [activeIndex, setActiveIndex] = useState(null);

  const toggleFAQ = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  const faqData = [
    {
      question: "How do I book a trip?",
      answer: "You can book trips through our website by selecting your destination, travel dates, and preferences. Our booking process is simple and takes only a few minutes."
    },
    {
      question: "What payment methods do you accept?",
      answer: "We accept credit/debit cards (Visa, MasterCard, American Express), PayPal, and bank transfers. All payments are secure and encrypted."
    },
    {
      question: "Can I cancel or modify my booking?",
      answer: "Yes, you can modify or cancel your booking depending on the cancellation policy of your chosen package. Most bookings can be modified up to 24 hours before departure."
    },
    {
      question: "How do I get my travel documents?",
      answer: "All travel documents including e-tickets, hotel vouchers, and itinerary will be sent to your email within 24 hours of confirmed booking."
    },
    {
      question: "What if my flight gets cancelled?",
      answer: "In case of flight cancellations, we immediately work to rebook you on the next available flight or provide a full refund as per airline policies."
    },
    {
      question: "Do you offer group discounts?",
      answer: "Yes, we offer special discounts for groups of 10 or more people. Contact our group booking department for customized packages and pricing."
    },
    {
      question: "Can I request special accommodations?",
      answer: "Absolutely! We can arrange special accommodations for dietary requirements, accessibility needs, or any other special requests. Please mention them during booking."
    },
    {
      question: "How do I contact customer support?",
      answer: "Our 24/7 customer support is available via phone +92-300-1234567, email support@traveltrip.com, or live chat on our website."
    }
  ];
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <div className="faq-page">
    
 
      <div className="faq-container">
        <div className="faq-header">
          <h1>Frequently Asked Questions</h1>
          <p>Find quick answers to common questions about our travel services</p>
        </div>

        <div className="faq-content">
          <div className="faq-list">
            {faqData.map((faq, index) => (
              <div 
                key={index} 
                className={`faq-item ${activeIndex === index ? 'active' : ''}`}
              >
                <div 
                  className="faq-question"
                  onClick={() => toggleFAQ(index)}
                >
                  <h3>{faq.question}</h3>
                  <span className="faq-icon">
                    {activeIndex === index ? '−' : '+'}
                  </span>
                </div>
                <div className="faq-answer">
                  <p>{faq.answer}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="faq-sidebar">
            <div className="contact-card">
              <h3>Still Have Questions?</h3>
              <p>Can't find the answer you're looking for? Please chat with our friendly team.</p>
              
              <div className="contact-methods">
                <div className="contact-method">
                  <span className="contact-icon">📞</span>
                  <div>
                    <strong>Call Us</strong>
                    <p>+92 42 37100115</p>
                  </div>
                </div>
                
                <div className="contact-method">
                  <span className="contact-icon"> </span>
                  <div>
                    <strong>Email Us</strong>
                    <p>support@trippilot.com</p>
                  </div>
                </div>
                
                <div className="contact-method">
                  <span className="contact-icon">💬</span>
                  <div>
                    <strong>Live Chat</strong>
                    <p>Available 24/7</p>
                  </div>
                </div>
              </div>
              
              <button className="contact-btn">Contact Support</button>
            </div>
          </div>
        </div>
           <Link to="/" className="back-home">← Back to Home</Link>
      </div>

    </div>
  );
};

export default FAQ;