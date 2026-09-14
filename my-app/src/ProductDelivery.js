// src/pages/ProductDelivery.js

import React, {useState, useEffect } from 'react';
import "./ProductDelivery.css";
import { FaPlus, FaMinus } from "react-icons/fa";
import { useAuth } from './AuthContext';
import { useNavigate } from 'react-router-dom';
// Import images
import travelBagImg from "./images/travelbag.jpg";
import travelMapImg from "./images/travelmap.jpg";
import travelKitImg from "./images/travelkit.jpg";

const ProductDelivery = () => {
  const [cart, setCart] = useState([]);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [quantities, setQuantities] = useState({});
  const [billingInfo, setBillingInfo] = useState({
    fullName: "",
    email: "",
    address: "",
    paymentMethod: "Cash on Delivery"
  });
  const [formErrors, setFormErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const baseURL = window.location.hostname === 'localhost' 
    ? 'http://localhost:5000' 
    : '';


  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // GroupBooking.js کی طرح email validation function
  const validateEmail = (email) => {
    // Enhanced email validation - must end with proper domain
    const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
    
    // Check if email matches the pattern
    if (!emailRegex.test(email)) {
      return false;
    }
    
    // Extract domain part
    const domainPart = email.split('@')[1];
    
    // Check if domain has proper TLD (like .com, .net, .org, .edu, etc.)
    // Must have at least one dot in domain and end with letters
    const domainRegex = /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    
    return domainRegex.test(domainPart);
  };

  // Format email input to prevent typing after .com
  const formatEmailInput = (value) => {
    // Remove any spaces
    let email = value.trim();
    
    // If email contains .com, cut off anything after it
    const comIndex = email.toLowerCase().indexOf('.com');
    if (comIndex !== -1) {
      // Keep .com and remove anything after it
      email = email.substring(0, comIndex + 4);
    }
    
    // Also check for other common TLDs
    const commonTLDs = ['.net', '.org', '.edu', '.gov', '.pk'];
    for (const tld of commonTLDs) {
      const tldIndex = email.toLowerCase().indexOf(tld);
      if (tldIndex !== -1) {
        // Keep the TLD and remove anything after it
        email = email.substring(0, tldIndex + tld.length);
        break;
      }
    }
    
    return email;
  };

  const products = [
    {
      id: 1,
      name: "Travel Bag",
      price: 3500,
      img: travelBagImg,
      desc: "Durable lightweight backpack for your adventures.",
    },
    {
      id: 2,
      name: "Travel Map",
      price: 1200,
      img: travelMapImg,
      desc: "Foldable waterproof map for exploring new places.",
    },
    {
      id: 3,
      name: "Travel Kit",
      price: 2500,
      img: travelKitImg,
      desc: "Complete travel essentials kit for every trip.",
    },
  ];

  // Handle billing info change
  const handleBillingChange = (e) => {
    const { name, value } = e.target;
    
    let processedValue = value;
    
    // Special handling for email input
    if (name === 'email') {
      // 1. Sirf valid email characters allow karein
      // Allowed characters: letters, numbers, @, ., -, _
      processedValue = value.replace(/[^a-zA-Z0-9@._-]/g, '');
      
      // 2. Format email (prevent typing after .com)
      processedValue = formatEmailInput(processedValue);
    }
    
    setBillingInfo(prev => ({
      ...prev,
      [name]: processedValue
    }));

    // Clear error for this field when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  // Validate form
  const validateForm = () => {
    const errors = {};

    if (!billingInfo.fullName.trim()) {
      errors.fullName = "Full name is required";
    }

    if (!billingInfo.email.trim()) {
      errors.email = "Email is required";
    } else if (!validateEmail(billingInfo.email)) {
      errors.email = "Please enter a valid email address (e.g., name@example.com, name@domain.pk)";
    }

    if (!billingInfo.address.trim()) {
      errors.address = "Delivery address is required";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle quantity change for each product
  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity < 0) return;
    setQuantities(prev => ({
      ...prev,
      [productId]: newQuantity
    }));
  };

  const addToCart = (product) => {
    const quantity = quantities[product.id] || 1;
    
    setCart(prevCart => {
      const existingItemIndex = prevCart.findIndex(item => item.id === product.id);
      
      if (existingItemIndex >= 0) {
        const updatedCart = [...prevCart];
        updatedCart[existingItemIndex].quantity += quantity;
        updatedCart[existingItemIndex].totalPrice = updatedCart[existingItemIndex].quantity * product.price;
        return updatedCart;
      } else {
        return [...prevCart, {
          ...product,
          quantity: quantity,
          totalPrice: quantity * product.price
        }];
      }
    });
    
    // Reset quantity after state update
    setTimeout(() => {
      setQuantities(prev => ({ ...prev, [product.id]: 1 }));
    }, 0);
  };

  // Update cart item quantity
  const updateCartItemQuantity = (id, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(id);
      return;
    }
    
    setCart(prevCart => 
      prevCart.map(item => {
        if (item.id === id) {
          return {
            ...item,
            quantity: newQuantity,
            totalPrice: newQuantity * item.price
          };
        }
        return item;
      })
    );
  };

  // Remove from Cart
  const removeFromCart = (id) => {
    setCart(cart.filter((item) => item.id !== id));
  };

  // Calculate total
  const calculateTotal = () => {
    return cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  };

  // Handle JazzCash Payment
  const handleJazzCashPayment = async (amount, userEmail, orderId) => {
    try {
      // Create a transaction ID
      const transactionId = 'PROD_' + Date.now() + Math.random().toString(36).substr(2, 9).toUpperCase();

      // Generate JazzCash form
      const res = await fetch(`${baseURL}/api/payments/jazzcash/initiate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          amount: amount,
          userEmail: userEmail,
          billReference: orderId,
          description: `Product Order #${orderId}`,
          transactionId: transactionId
        })
      });

      const data = await res.json();

      if (data.success) {
        // Store form data and redirect
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = data.postURL;

        // Add all form fields
        Object.keys(data.formData).forEach(key => {
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = key;
          input.value = data.formData[key];
          form.appendChild(input);
        });

        document.body.appendChild(form);
        form.submit();
      } else {
        alert("JazzCash initialization failed. Please try again.");
        setIsLoading(false);
      }
    } catch (error) {
      console.error("JazzCash error:", error);
      alert("Failed to initialize JazzCash payment. Please try again.");
      setIsLoading(false);
    }
  };

  // Handle Stripe Payment
  const handleStripePayment = async (amount, userEmail, orderId) => {
    try {
      // Create transaction ID
      const transactionId = 'PROD_' + Date.now() + Math.random().toString(36).substr(2, 9).toUpperCase();

      // Create Stripe checkout session
      const res = await fetch(`${baseURL}/api/payments/stripe/create-checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          amount: Math.round(amount * 100), // Convert to cents
          userEmail: userEmail,
          transactionId: transactionId,
          bookingDescription: `Product Order #${orderId}`
        })
      });

      const data = await res.json();

      if (data.success && data.checkoutURL) {
        // Redirect to Stripe checkout
        window.location.href = data.checkoutURL;
      } else {
        alert("Stripe initialization failed. Please try again.");
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Stripe error:", error);
      alert("Failed to initialize Stripe payment. Please try again.");
      setIsLoading(false);
    }
  };

  // Handle Order Submit
  const handleOrder = async (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      alert("Please add items to cart before placing order!");
      return;
    }

    // Validate form before submitting
    if (!validateForm()) {
      alert("Please fix all errors in the form before placing order!");
      return;
    }

    setIsLoading(true);

    try {
      // Step 1: Create the product order first
      const productOrderRes = await fetch(`${baseURL}/api/product-orders/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          userEmail: currentUser?.email || billingInfo.email,
          cartItems: cart,
          billingInfo: billingInfo,
          totalAmount: calculateTotal()
        })
      });

      const productOrderData = await productOrderRes.json();

      if (productOrderData.success) {
        const totalAmount = calculateTotal();
        const userEmail = currentUser?.email || billingInfo.email;

        // Step 2: Handle based on payment method
        if (billingInfo.paymentMethod === "Cash on Delivery") {
          // Direct confirmation for COD
          setOrderPlaced(true);
          setCart([]);
          setQuantities({});
          setBillingInfo({
            fullName: "",
            email: "",
            address: "",
            paymentMethod: "Cash on Delivery"
          });
          setFormErrors({});
          setIsLoading(false);
          
          setTimeout(() => {
            navigate('/mytrips', { 
              state: { activeTab: 'products' }
            });
          }, 2000);
        } 
        else if (billingInfo.paymentMethod === "JazzCash") {
          // Redirect to JazzCash payment page
          await handleJazzCashPayment(totalAmount, userEmail, productOrderData.orderId);
        }
        else if (billingInfo.paymentMethod === "stripe") {
          // Redirect to Stripe payment page
          await handleStripePayment(totalAmount, userEmail, productOrderData.orderId);
        }
      } else {
        alert("Order creation failed. Please try again.");
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Order failed", error);
      alert("Order failed. Please check your connection.");
      setIsLoading(false);
    }
  };

  // Handle email blur for auto-formatting
  const handleEmailBlur = (e) => {
    const formatted = formatEmailInput(e.target.value);
    if (formatted !== e.target.value) {
      setBillingInfo(prev => ({
        ...prev,
        email: formatted
      }));
    }
  };

  return (
    <div className="product-delivery-container">
      <h1>Product Delivery Page</h1>

      {/* ===== Products Section ===== */}
      <section>
        <p className="rec-subtitle"></p>
        <div className="product-grid">
          {products.map((product) => (
            <div className="product-card" key={product.id}>
              <img src={product.img} alt={product.name} />
              <h3>{product.name}</h3>
              <p>{product.desc}</p>
              <p>
                <strong>PKR {product.price}</strong>
              </p>
              
              {/* Quantity selector */}
              <div className="quantity-selector">
                <button 
                  className="qty-btn"
                  onClick={() => updateQuantity(product.id, (quantities[product.id] || 1) - 1)}
                  disabled={(quantities[product.id] || 1) <= 1}
                >
                -
                </button>
                <span className="qty-value">{quantities[product.id] || 1}</span>
                <button 
                  className="qty-btn"
                  onClick={() => updateQuantity(product.id, (quantities[product.id] || 1) + 1)}
                >
                 +
                </button>
              </div>
              
              <button onClick={() => addToCart(product)}>
                Add to Cart
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* ===== Cart Section ===== */}
      <section className="cart-section">
        <h2 className="section-title">🛒 Your Cart ({cart.reduce((acc, item) => acc + item.quantity, 0)} items)</h2>
        {cart.length === 0 ? (
          <p>No items added yet.</p>
        ) : (
          <>
            {cart.map((item) => (
              <div className="cart-item" key={item.id}>
                <div className="cart-item-info">
                  <span className="cart-item-name">{item.name}</span>
                  <span className="cart-item-price">PKR {item.price} × {item.quantity}</span>
                </div>
                <div className="cart-item-actions">
                  <div className="cart-quantity">
                    <button 
                      className="cart-qty-btn"
                      onClick={() => updateCartItemQuantity(item.id, item.quantity - 1)}
                    >
                      <FaMinus />
                    </button>
                    <span className="cart-qty-value">{item.quantity}</span>
                    <button 
                      className="cart-qty-btn"
                      onClick={() => updateCartItemQuantity(item.id, item.quantity + 1)}
                    >
                      <FaPlus />
                    </button>
                  </div>
                  <button 
                    className="remove-btn"
                    onClick={() => removeFromCart(item.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
            <p className="cart-total">
              Total:{" "}
              <strong>
                PKR {calculateTotal()}
              </strong>
            </p>
          </>
        )}
      </section>

      {/* ===== Billing Section (Form + Image) ===== */}
      <section className="billing-section">
        <h2 className="section-title">💳 Billing Information</h2>

        <div className="billing-content">
          {/* Left side: Form */}
          <form onSubmit={handleOrder}>
            <div className="form-group">
              <label>Full Name</label>
              <input 
                type="text" 
                name="fullName"
                value={billingInfo.fullName}
                onChange={handleBillingChange}
                required 
                placeholder="Enter your full name"
                className={formErrors.fullName ? "error-input" : ""}
                disabled={isLoading}
              />
              {formErrors.fullName && <span className="error-message">{formErrors.fullName}</span>}
            </div>

            <div className="form-group">
              <label>Email </label>
              <input 
                type="email" 
                name="email"
                value={billingInfo.email}
                onChange={handleBillingChange}
                onBlur={handleEmailBlur}
                required 
                placeholder="name@example.com"
                className={formErrors.email ? "error-input" : ""}
                disabled={isLoading}
              />
              {formErrors.email && <span className="error-message">{formErrors.email}</span>}
              <small className="input-hint">
                Format: name@example.com, name@domain.pk, name@company.net
              </small>
            </div>

            <div className="form-group">
              <label>Delivery Address</label>
              <textarea 
                name="address"
                value={billingInfo.address}
                onChange={handleBillingChange}
                required 
                placeholder="Full delivery address with city and postal code"
                className={formErrors.address ? "error-input" : ""}
                rows="3"
                disabled={isLoading}
              ></textarea>
              {formErrors.address && <span className="error-message">{formErrors.address}</span>}
            </div>

            <div className="form-group">
              <label>Payment Method</label>
              <select 
                name="paymentMethod"
                value={billingInfo.paymentMethod}
                onChange={handleBillingChange}
                required
                disabled={isLoading}
              >
                <option value="Cash on Delivery">💵 Cash on Delivery</option>
                <option value="JazzCash">💳 JazzCash</option>
                <option value="stripe">💳 Stripe</option>
              </select>
            </div>

            {/* Validation errors summary */}
            {Object.keys(formErrors).length > 0 && (
              <div className="validation-errors">
                <p><i className="fas fa-exclamation-triangle"></i> Please fix the following errors:</p>
                <ul>
                  {Object.values(formErrors).filter(error => error).map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </div>
            )}

            <button 
              type="submit" 
              disabled={cart.length === 0 || isLoading}
              className={cart.length === 0 || isLoading ? "disabled-btn" : ""}
            >
              {isLoading ? "Processing..." : `Place Order (PKR ${calculateTotal()})`}
            </button>
          </form>

          {/* Right side: Image */}
          <div className="billing-image">
            <img
              src="https://cdn-icons-png.flaticon.com/512/2331/2331966.png"
              alt="Billing Illustration"
            />
          </div>
        </div>
      </section>

      {orderPlaced && (
        <div className="order-confirmation">
            Your order has been placed successfully! Thank you for shopping
          with <strong>TripPilot</strong>.
        </div>
      )}
    </div>
  );
};

export default ProductDelivery;