import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const PaymentSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { transactionId, amount } = location.state || {};

  // If someone visits this page directly without payment data
  if (!transactionId) {
    return (
      <div style={{ maxWidth: '600px', margin: '50px auto', padding: '40px', textAlign: 'center' }}>
        <h2>No payment information found.</h2>
        <button
          onClick={() => navigate('/')}
          style={{ padding: '10px 20px', background: '#056458', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
        >
          Go Home
        </button>
      </div>
    );
  }

  return (
    <div style={{
      maxWidth: '600px',
      margin: '50px auto',
      padding: '40px',
      textAlign: 'center',
      borderRadius: '10px',
      boxShadow: '0 0 20px rgba(0,0,0,0.1)'
    }}>
      <div style={{ fontSize: '80px', color: '#28a745', marginBottom: '20px' }}>✓</div>

      <h1 style={{ color: '#056458', marginBottom: '20px' }}>Payment Successful!</h1>

      <div style={{
        background: '#f8f9fa',
        padding: '20px',
        borderRadius: '8px',
        marginBottom: '30px',
        textAlign: 'left'
      }}>
        <h3>Payment Details:</h3>
        <p><strong>Transaction ID:</strong> {transactionId}</p>
        <p><strong>Amount:</strong> PKR {(parseInt(amount) / 100).toFixed(2)}</p>
        <p><strong>Date:</strong> {new Date().toLocaleString()}</p>
        <p><strong>Status:</strong> <span style={{ color: '#28a745' }}>Confirmed  </span></p>
      </div>

      <p>Your booking has been confirmed! You will receive a confirmation shortly.</p>

      <div style={{ marginTop: '30px' }}>
        <button
          onClick={() => navigate('/my-trips')}
          style={{
            padding: '12px 30px',
            background: '#056458',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            marginRight: '10px'
          }}
        >
          View My Trips
        </button>

        <button
          onClick={() => navigate('/')}
          style={{
            padding: '12px 30px',
            background: '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Back to Home
        </button>
      </div>
    </div>
  );
};

export default PaymentSuccess;