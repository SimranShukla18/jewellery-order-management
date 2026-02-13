import React, { useState } from 'react';
import { orderService } from '../services/api';
import '../styles/OrderForm.css';

const OrderForm = () => {
  const [formData, setFormData] = useState({
    customerName: '',
    whatsappNumber: '',
    jewelleryType: 'Necklace',
    metalType: 'Platinum',
    preferredDeliveryDate: '',
    orderDetails: '',
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [orderInfo, setOrderInfo] = useState(null);
  const [charCount, setCharCount] = useState(0);

  const jewelleryTypes = [
    'Necklace',
    'Ring',
    'Bracelet',
    'Earrings',
    'Anklet',
    'Pendant',
    'Chain',
    'Other'
  ];

  const metalTypes = [
    'Gold',
    'Silver',
    'Platinum',
    'Rose Gold',
    'White Gold',
    'Stainless Steel'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'orderDetails') {
      if (value.length <= 500) {
        setFormData({ ...formData, [name]: value });
        setCharCount(value.length);
      }
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const validateForm = () => {
    if (!formData.customerName.trim()) {
      setError('Please enter customer name');
      return false;
    }

    if (!formData.whatsappNumber.trim()) {
      setError('Please enter WhatsApp number');
      return false;
    }

    // Validate WhatsApp number (10-15 digits)
    const phoneRegex = /^\d{10,15}$/;
    if (!phoneRegex.test(formData.whatsappNumber.replace(/\D/g, ''))) {
      setError('Please enter a valid WhatsApp number (10-15 digits)');
      return false;
    }

    if (!formData.preferredDeliveryDate) {
      setError('Please select a delivery date');
      return false;
    }

    // Check if date is in the future
    const selectedDate = new Date(formData.preferredDeliveryDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      setError('Delivery date must be in the future');
      return false;
    }

    if (!formData.orderDetails.trim()) {
      setError('Please provide order details');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const result = await orderService.createOrder({
        ...formData,
        whatsappNumber: formData.whatsappNumber.replace(/\D/g, ''), // Remove non-digits
      });

      setSuccess(true);
      setOrderInfo(result.data);
      
      // Reset form
      setFormData({
        customerName: '',
        whatsappNumber: '',
        jewelleryType: 'Necklace',
        metalType: 'Platinum',
        preferredDeliveryDate: '',
        orderDetails: '',
      });
      setCharCount(0);

      // Scroll to success message
      window.scrollTo({ top: 0, behavior: 'smooth' });

    } catch (err) {
      console.error('Order submission error:', err);
      const errorMessage = err?.message || err?.error || 'Failed to place order. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Get minimum date (today)
  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  return (
    <div className="order-form-container">
      <div className="order-form-card">
        <h1 className="form-title">Custom Jewellery Order</h1>
        <p className="form-subtitle">Handcrafted elegance tailored to you</p>

        {success && orderInfo && (
          <div className="success-message">
            <div className="success-icon">✓</div>
            <div className="success-content">
              <h3>Order placed successfully!</h3>
              <p>Order ID: <strong>{orderInfo.data?.orderId}</strong></p>
              <p>WhatsApp confirmation sent to {formData.whatsappNumber}</p>
            </div>
          </div>
        )}

        {error && (
          <div className="error-message">
            <div className="error-icon">⚠</div>
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="order-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="customerName">Customer Name</label>
              <input
                type="text"
                id="customerName"
                name="customerName"
                value={formData.customerName}
                onChange={handleChange}
                placeholder="Enter your full name"
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="whatsappNumber">WhatsApp Number</label>
              <input
                type="tel"
                id="whatsappNumber"
                name="whatsappNumber"
                value={formData.whatsappNumber}
                onChange={handleChange}
                placeholder="Enter your WhatsApp no."
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="jewelleryType">Jewellery Type</label>
              <select
                id="jewelleryType"
                name="jewelleryType"
                value={formData.jewelleryType}
                onChange={handleChange}
                disabled={loading}
              >
                {jewelleryTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="metalType">Metal Type</label>
              <select
                id="metalType"
                name="metalType"
                value={formData.metalType}
                onChange={handleChange}
                disabled={loading}
              >
                {metalTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="preferredDeliveryDate">Preferred Delivery Date</label>
            <input
              type="date"
              id="preferredDeliveryDate"
              name="preferredDeliveryDate"
              value={formData.preferredDeliveryDate}
              onChange={handleChange}
              min={getMinDate()}
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="orderDetails">Order Details</label>
            <textarea
              id="orderDetails"
              name="orderDetails"
              value={formData.orderDetails}
              onChange={handleChange}
              placeholder="Please describe your custom jewellery requirements, design preferences, stone details, etc."
              rows="5"
              disabled={loading}
            />
            <div className="char-counter">{charCount}/500 characters</div>
          </div>

          <button 
            type="submit" 
            className="submit-button" 
            disabled={loading}
          >
            {loading ? 'Placing Order...' : 'Place Order'}
          </button>

          <div className="form-footer">
            <div className="footer-icon">🔒</div>
            <span>Secure submission</span>
            <span className="separator">•</span>
            <div className="footer-icon">📱</div>
            <span>WhatsApp confirmation</span>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OrderForm;
