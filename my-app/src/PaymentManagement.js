import React, { useState, useEffect } from 'react';
import './PaymentManagement.css';

const PayoutManagement = () => {
  const [payouts, setPayouts] = useState([]);

  const baseURL = window.location.hostname === "localhost" 
    ? "http://localhost:5000" 
    : "";

  useEffect(() => {
    const fetchPayouts = async () => {
      try {
        const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
        const response = await fetch(`${baseURL}/api/admin/payouts?email=${user.email}`);
        const data = await response.json();
        if (data.success) {
          setPayouts(data.payouts);
        }
      } catch (error) {
        console.error('Error:', error);
      }
    };
    fetchPayouts();
  }, []);

  const releasePayment = async (id) => {
    try {
      const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
      const response = await fetch(`${baseURL}/api/admin/payouts/${id}/release`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminEmail: user.email })
      });
      const data = await response.json();
      if (data.success) {
        setPayouts(payouts.map(p =>
          p.id === id ? { ...p, status: 'Released' } : p
        ));
     
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  return (
    <div className="payout-container">
      <h2>Admin Payout Control</h2>
      <table className="payout-table">
        <thead>
          <tr>
            <th>Service</th>
            <th>Total Paid</th>
            <th>Tax (Cut)</th>
            <th>Comm (Cut)</th>
            <th>Vendor Net</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {payouts.map(p => (
            <tr key={p.id || p._id}>
              <td>{p.type.toUpperCase()}</td>
              <td>Rs. {p.amount}</td>
              <td>Rs. {p.tax}</td>
              <td>Rs. {p.commission}</td>
              <td><strong>Rs. {p.amount - p.tax - p.commission}</strong></td>
              <td>
                {p.status === 'Held'
                  ? <button onClick={() => releasePayment(p.id || p._id)} className="release-btn">Approve & Release</button>
                  : <span className="status-done">Released</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PayoutManagement;