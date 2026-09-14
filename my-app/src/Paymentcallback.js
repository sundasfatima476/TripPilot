import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './payment.css';

const PaymentCallback = () => {
  const [status, setStatus] = useState('processing');
  const [paymentData, setPaymentData] = useState({});
  const [gateway, setGateway] = useState('');
  const [bookingId, setBookingId] = useState(null);
  const navigate = useNavigate();

  const baseURL = window.location.hostname === "localhost" 
    ? "http://localhost:5000" 
    : "";

  useEffect(() => {
    window.scrollTo(0, 0);
    const params = new URLSearchParams(window.location.search);
    
    // Stripe params
    const stripeStatus = params.get('stripe_status');
    const sessionId = params.get('session_id');
    const ourTxnId = params.get('our_txn_id');
    const stripeBookingId = params.get('booking_id');
    
    // JazzCash params
    const pp_ResponseCode = params.get('pp_ResponseCode');
    const pp_ResponseMessage = params.get('pp_ResponseMessage');
    const pp_TxnRefNo = params.get('pp_TxnRefNo');
    const pp_Amount = params.get('pp_Amount');
    const pp_BillReference = params.get('pp_BillReference');
    
    //   MOVE DEBUG LOG HERE - INSIDE useEffect
    console.log("  JazzCash Debug:", {
      pp_ResponseCode: pp_ResponseCode,
      pp_ResponseMessage: pp_ResponseMessage,
      pp_TxnRefNo: pp_TxnRefNo,
      ourTxnId: ourTxnId
    });
    
    if (stripeBookingId) {
      setBookingId(stripeBookingId);
      console.log("  Extracted bookingId from URL:", stripeBookingId);
    }

    setPaymentData({
      pp_ResponseCode,
      pp_ResponseMessage,
      pp_TxnRefNo,
      pp_Amount,
      pp_BillReference,
      our_txn_id: ourTxnId
    });
    
    if (stripeStatus) {
      setGateway('stripe');

      if (stripeStatus === 'success' && sessionId && ourTxnId) {
        axios.post(`${baseURL}/api/payments/stripe/confirm-session`, {
          sessionId,
          transactionId: ourTxnId,
          bookingId: stripeBookingId
        })
        .then(res => {
          if (res.data.success) {
            setStatus('success');
          } else {
            setStatus('failed');
          }
        })
        .catch(() => {
          setStatus('failed');
        });

      } else {
        setStatus('failed');
      }

    } else if (pp_ResponseCode) {
      setGateway('jazzcash');
      console.log(" JazzCash Response Code:", pp_ResponseCode);
      console.log(" JazzCash Message:", pp_ResponseMessage);
     
      if (pp_ResponseCode !== '000' ) {
        setStatus('processing');
        
        axios.post(`${baseURL}/api/payments/jazzcash/confirm`, {
          transactionId: ourTxnId,
          pp_TxnRefNo: pp_TxnRefNo,
          pp_ResponseCode: pp_ResponseCode,
          pp_Amount: pp_Amount
        })
        .then(res => {
          if (res.data.success) {
            setStatus('success');
          } else {
            setStatus('failed');
          }
        })
        .catch(() => {
          setStatus('failed');
        });
      } else {
        setStatus('failed');
      }
    }

  }, []);  //   useEffect ends here

  const amountInRupees = paymentData.pp_Amount
    ? parseInt(paymentData.pp_Amount) / 100
    : 0;

  // ===================== PROCESSING =====================
  if (status === 'processing') {
    return (
      <div className="travel-body">
        <div className="travel-payment-app">
          <header className="app-header">
            <h1><i className="fas fa-globe-asia"></i> TripPilot</h1>
            <p>Processing your payment...</p>
          </header>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
            <div style={{ textAlign: 'center' }}>
              <i className="fas fa-spinner fa-spin" style={{ fontSize: '50px', color: '#056458' }}></i>
              <h2 style={{ marginTop: '20px', color: '#056458' }}>Processing Payment...</h2>
              <p style={{ color: '#666' }}>Please wait while we confirm your payment.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ===================== FAILED =====================
  if (status === 'failed' || status === 'error') {
    return (
      <div className="travel-body">
        <div className="travel-payment-app">
          <header className="app-header">
            <h1><i className="fas fa-globe-asia"></i> TripPilot</h1>
            <p>Payment Status</p>
          </header>

          <div style={{ width: 'auto', display: 'flex', justifyContent: 'space-around', margin: '40px auto', padding: '0 20px' }}>
            <div className="modal" style={{ display: 'flex', flexDirection: 'column', position: 'relative', transform: 'none', boxShadow: '0 0 30px rgba(0,0,0,0.15)' }}>

              <i className="fas fa-times-circle" style={{ fontSize: '60px', color: '#dc3545', marginBottom: '15px' }}></i>

              <h2 style={{ color: '#dc3545', marginBottom: '10px' }}>
                {status === 'error' ? 'Something Went Wrong' : 'Payment Failed'}
              </h2>

              <div className="payment-confirmation">
                <p style={{ color: '#666', marginBottom: '20px' }}>
                  <i className="fas fa-exclamation-circle" style={{ color: '#dc3545' }}></i>{' '}
                  {paymentData.pp_ResponseMessage || 'Your payment was not successful. Please try again.'}
                </p>

                {paymentData.pp_TxnRefNo && (
                  <div className="booking-reference" style={{ marginBottom: '20px' }}>
                    <strong>Reference:</strong> {paymentData.pp_TxnRefNo}
                  </div>
                )}

                <div className="success-actions">
                  <button className="modal-btn" onClick={() => navigate(-1)}>
                    <i className="fas fa-redo"></i> Try Again
                  </button>
                  <button className="modal-btn secondary" onClick={() => navigate('/')}>
                    <i className="fas fa-home"></i> Go Home
                  </button>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    );
  }

  // ===================== SUCCESS =====================
  return (
    <div className="travel-body">
      <div className="travel-payment-app">

        <header className="app-header">
          <h1><i className="fas fa-globe-asia"></i> TripPilot</h1>
          <p>Payment Confirmation</p>
        </header>

        <div style={{ maxWidth: '600px', margin: '40px auto', padding: '0 20px' }}>

          <div className="modal" style={{ 
            position: 'relative', 
            transform: 'none', 
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
            boxShadow: '0 0 30px rgba(0,0,0,0.15)', 
            maxWidth: '100%' 
          }}>

            <i className="fas fa-check-circle" style={{ fontSize: '70px', color: '#28a745', marginBottom: '10px' }}></i>

            <h2 style={{ color: '#056458', marginBottom: '5px' }}>Payment Successful!</h2>
            <p style={{ color: '#666', marginBottom: '20px' }}>Your booking has been confirmed.</p>

            <div className="payment-confirmation">

              <p>
                <i className="fas fa-check" style={{ color: '#28a745' }}></i>{' '}
                Rs {gateway === 'stripe' ? (paymentData.our_txn_id ? 'Amount paid via Stripe' : amountInRupees.toLocaleString('en-PK')) : amountInRupees.toLocaleString('en-PK')} paid via {gateway === 'stripe' ? 'Stripe (Credit/Debit Card)' : 'JazzCash'}
              </p>

              {paymentData.pp_TxnRefNo && (
                <p>
                  <i className="fas fa-receipt"></i>{' '}
                  JazzCash Ref: {paymentData.pp_TxnRefNo}
                </p>
              )}

              {paymentData.our_txn_id && (
                <p>
                  <i className="fas fa-tag"></i>{' '}
                  Transaction ID: {paymentData.our_txn_id}
                </p>
              )}

              {bookingId && (
                <p>
                  <i className="fas fa-ticket-alt"></i>{' '}
                  Booking ID: {bookingId}
                </p>
              )}

              {paymentData.pp_BillReference && (
                <p>
                  <i className="fas fa-file-invoice"></i>{' '}
                  Bill Reference: {paymentData.pp_BillReference}
                </p>
              )}

              <p>
                <i className="fas fa-calendar-check"></i>{' '}
                Date: {new Date().toLocaleString()}
              </p>

              <p>
                <i className="fas fa-shield-alt" style={{ color: '#28a745' }}></i>{' '}
                Status: <strong style={{ color: '#28a745' }}>Confirmed  </strong>
              </p>

              <div className="booking-reference">
                <strong>Booking Reference:</strong> {paymentData.our_txn_id || paymentData.pp_TxnRefNo || bookingId || 'N/A'}
              </div>

              <div className="success-actions">
                <button className="modal-btn" onClick={() => navigate('/mytrips')}>
                  <i className="fas fa-suitcase"></i> View My Trips
                </button>
                <button className="modal-btn secondary" onClick={() => window.print()}>
                  <i className="fas fa-print"></i> Print Receipt
                </button>
                <button className="modal-btn secondary" onClick={() => navigate('/')}>
                  <i className="fas fa-home"></i> Go Home
                </button>
              </div>

            </div>
          </div>

          <div className="secure-note" style={{ marginTop: '20px' }}>
            <i className="fas fa-shield-alt"></i>
            <div>
              <p><strong>100% Secure Payment</strong></p>
              <p>Your payment was processed through {gateway === 'stripe' ? 'Stripe' : 'JazzCash'} secure gateway.</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default PaymentCallback;