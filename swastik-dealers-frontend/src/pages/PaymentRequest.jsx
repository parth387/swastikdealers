import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../store/services/api';
import './paymentRequest.css';

function PaymentRequest() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    request_type: 'buyer',
    user_name: '',
    user_email: '',
    user_phone: '',
    message: '',
  });
  const [files, setFiles] = useState({
    property_document: null,
    id_proof: null,
    selfie: null,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  useEffect(() => {
    fetchProperty();
  }, [id]);

  const fetchProperty = async () => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/properties/${id}/`);
      if (!res.ok) throw new Error("Failed to fetch property");
      const data = await res.json();
      setProperty(data);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileChange = (e) => {
    setFiles({
      ...files,
      [e.target.name]: e.target.files[0],
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.user_name.trim() || !formData.user_email.trim() || !formData.user_phone.trim()) {
      setSubmitStatus({ type: 'error', message: 'Please fill all required fields' });
      return;
    }

    if (formData.request_type === 'seller' && !files.property_document) {
      setSubmitStatus({ type: 'error', message: 'Please upload property document' });
      return;
    }

    if (formData.request_type === 'buyer' && (!files.id_proof || !files.selfie)) {
      setSubmitStatus({ type: 'error', message: 'Please upload ID proof and selfie' });
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('request_type', formData.request_type);
      formDataToSend.append('user_name', formData.user_name);
      formDataToSend.append('user_email', formData.user_email);
      formDataToSend.append('user_phone', formData.user_phone);
      formDataToSend.append('message', formData.message);

      if (files.property_document) {
        formDataToSend.append('property_document', files.property_document);
      }
      if (files.id_proof) {
        formDataToSend.append('id_proof', files.id_proof);
      }
      if (files.selfie) {
        formDataToSend.append('selfie', files.selfie);
      }

      const response = await fetch(`${API_BASE_URL}/properties/${id}/payment-request/`, {
        method: 'POST',
        body: formDataToSend,
      });

      const data = await response.json();

      if (response.ok) {
        setSubmitStatus({ type: 'success', message: data.message || 'Payment request submitted successfully!' });
        setTimeout(() => {
          navigate(`/properties/${id}`);
        }, 3000);
      } else {
        setSubmitStatus({ type: 'error', message: data.error || 'Failed to submit payment request' });
      }
    } catch (error) {
      setSubmitStatus({ type: 'error', message: 'Network error. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div className="loading-state">Loading property details...</div>;
  }

  if (!property) {
    return (
      <div className="error-state">
        <p>Property not found</p>
        <button onClick={() => navigate("/")}>Go Back</button>
      </div>
    );
  }

  return (
    <div className="payment-request-container">
      <button className="back-button" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <div className="payment-request-content">
        <div className="property-info-summary">
          <h1>{property.title}</h1>
          <p className="property-location">
            📍 {property.area}, {property.city}, {property.state}
          </p>
          <div className="property-details-summary">
            <span>{property.bhk}</span>
            <span>{property.square_feet} sq.ft</span>
            {property.is_rental ? (
              <span>Rent: ₹{property.monthly_rent?.toLocaleString('en-IN')}/month</span>
            ) : (
              <span>Price: ₹{property.price?.toLocaleString('en-IN')}</span>
            )}
          </div>
        </div>

        <div className="payment-request-form-container">
          <h2>Payment Request</h2>
          <p className="form-description">
            Please fill in your details and upload the required documents to proceed with the payment request.
          </p>

          <form onSubmit={handleSubmit} className="payment-request-form">
            <div className="form-group">
              <label>I am a *</label>
              <div className="radio-group">
                <label className="radio-label">
                  <input
                    type="radio"
                    name="request_type"
                    value="buyer"
                    checked={formData.request_type === 'buyer'}
                    onChange={handleInputChange}
                  />
                  <span>Buyer</span>
                </label>
                <label className="radio-label">
                  <input
                    type="radio"
                    name="request_type"
                    value="seller"
                    checked={formData.request_type === 'seller'}
                    onChange={handleInputChange}
                  />
                  <span>Seller</span>
                </label>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="user_name">Full Name *</label>
              <input
                type="text"
                id="user_name"
                name="user_name"
                value={formData.user_name}
                onChange={handleInputChange}
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="user_email">Email Address *</label>
              <input
                type="email"
                id="user_email"
                name="user_email"
                value={formData.user_email}
                onChange={handleInputChange}
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="user_phone">Phone Number *</label>
              <input
                type="tel"
                id="user_phone"
                name="user_phone"
                value={formData.user_phone}
                onChange={handleInputChange}
                placeholder="Enter your phone number"
                required
              />
            </div>

            {formData.request_type === 'seller' && (
              <div className="form-group">
                <label htmlFor="property_document">Property Documents *</label>
                <p className="field-help">Upload property ownership documents, registration papers, etc.</p>
                <input
                  type="file"
                  id="property_document"
                  name="property_document"
                  onChange={handleFileChange}
                  accept=".pdf,.jpg,.jpeg,.png"
                  required
                />
                {files.property_document && (
                  <p className="file-name">Selected: {files.property_document.name}</p>
                )}
              </div>
            )}

            {formData.request_type === 'buyer' && (
              <>
                <div className="form-group">
                  <label htmlFor="id_proof">Government ID Proof *</label>
                  <p className="field-help">Upload Aadhar Card, PAN Card, Driving License, or Passport</p>
                  <input
                    type="file"
                    id="id_proof"
                    name="id_proof"
                    onChange={handleFileChange}
                    accept=".pdf,.jpg,.jpeg,.png"
                    required
                  />
                  {files.id_proof && (
                    <p className="file-name">Selected: {files.id_proof.name}</p>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="selfie">Selfie with ID *</label>
                  <p className="field-help">Upload a clear selfie holding your ID proof</p>
                  <input
                    type="file"
                    id="selfie"
                    name="selfie"
                    onChange={handleFileChange}
                    accept=".jpg,.jpeg,.png"
                    required
                  />
                  {files.selfie && (
                    <p className="file-name">Selected: {files.selfie.name}</p>
                  )}
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="message">Additional Message (Optional)</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                placeholder="Any additional information you'd like to share..."
                rows="4"
              />
            </div>

            {submitStatus && (
              <div className={`submit-status ${submitStatus.type}`}>
                {submitStatus.type === 'success' ? '✅' : '❌'} {submitStatus.message}
                {submitStatus.type === 'success' && (
                  <p className="redirect-message">Redirecting to property page...</p>
                )}
              </div>
            )}

            <button type="submit" className="submit-btn" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Submit Payment Request'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default PaymentRequest;
