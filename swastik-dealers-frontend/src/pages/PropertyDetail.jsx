import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAppSelector } from "../store/hooks";
import { selectUserRole, selectUser } from "../store/slices/authSlice";
import { propertiesAPI, API_BASE_URL } from "../store/services/api";
import { getImageUrlFallbacks } from "../utils/imageHelper";
import ResilientImage from "../components/ResilientImage";
import ReviewForm from "../components/ReviewForm";
import "./propertyDetail.css";

function PropertyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const userRole = useAppSelector(selectUserRole);
  const user = useAppSelector(selectUser);
  const [property, setProperty] = useState(null);
  const canUsePayment = userRole === 'buyer' || userRole === 'seller';
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedPricingOption, setSelectedPricingOption] = useState("full_payment");
  const [requestBuyLoading, setRequestBuyLoading] = useState(false);
  const [requestBuySent, setRequestBuySent] = useState(false);
  const [requestBuyMessage, setRequestBuyMessage] = useState("");

  useEffect(() => {
    fetchProperty();
  }, [id]);

  useEffect(() => {
    // Auto-rotate images every 4 seconds
    if (property && property.images && property.images.length > 1) {
      const interval = setInterval(() => {
        setCurrentImageIndex((prev) => (prev + 1) % property.images.length);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [property]);

  const fetchProperty = async () => {
    try {
      // Add cache-busting parameter to ensure fresh data
      const url = `${API_BASE_URL}/properties/${id}/?t=${Date.now()}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch property");
      const data = await res.json();
      console.log("Property fetched, reviews count:", data.reviews?.length || 0);
      setProperty(data);
      
      // Set default pricing options if not present
      if (!data.pricing_options || Object.keys(data.pricing_options).length === 0) {
        data.pricing_options = generatePricingOptions(data.price);
      }
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSubmitted = async () => {
    console.log("Review submitted, refreshing property data...");
    await new Promise(resolve => setTimeout(resolve, 500));
    await fetchProperty();
  };

  const handleRequestBuy = async () => {
    if (!property || userRole !== 'buyer') return;
    setRequestBuyLoading(true);
    setRequestBuyMessage("");
    const buyer_name = user?.first_name && user?.last_name
      ? `${user.first_name} ${user.last_name}`.trim()
      : user?.username || "";
    const { data, error } = await propertiesAPI.requestBuy(property.id, {
      buyer_name: buyer_name || undefined,
      buyer_email: user?.email || undefined,
      buyer_phone: user?.phone_number || undefined,
      message: requestBuyMessage,
    });
    setRequestBuyLoading(false);
    if (error) {
      setRequestBuyMessage(error?.data?.error || error?.detail || "Failed to send request.");
      return;
    }
    setRequestBuySent(true);
  };

  const generatePricingOptions = (basePrice) => {
    if (!basePrice) return {};
    const price = typeof basePrice === 'number' ? basePrice : parseFloat(basePrice);
    
    return {
      full_payment: {
        price: price,
        discount: 0.05, // 5% discount
        final_price: price * 0.95,
        label: "Full Payment",
        description: "Pay upfront and get 5% discount"
      },
      loan: {
        down_payment: price * 0.20, // 20% down payment
        loan_amount: price * 0.80,
        interest_rate: 8.5,
        tenure_years: 20,
        emi: calculateEMI(price * 0.80, 8.5, 20),
        label: "Home Loan",
        description: "20% down payment, 8.5% interest rate"
      },
      credit_card: {
        price: price,
        emi_options: [
          { months: 6, emi: price / 6, interest: 0 },
          { months: 12, emi: price / 12, interest: 0 },
          { months: 24, emi: price / 24, interest: 0.02 }, // 2% interest
        ],
        label: "Credit Card EMI",
        description: "Flexible EMI options available"
      }
    };
  };

  const calculateEMI = (principal, rate, years) => {
    const monthlyRate = rate / 12 / 100;
    const months = years * 12;
    const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / 
                (Math.pow(1 + monthlyRate, months) - 1);
    return emi;
  };

  const formatPrice = (price) => {
    if (!price) return "N/A";
    const numPrice = typeof price === 'number' ? price : parseFloat(price);
    if (numPrice >= 10000000) {
      return `₹${(numPrice / 10000000).toFixed(2)} Cr`;
    } else if (numPrice >= 100000) {
      return `₹${(numPrice / 100000).toFixed(2)} L`;
    }
    return `₹${numPrice.toLocaleString('en-IN')}`;
  };

  const nextImage = () => {
    if (property && property.images) {
      setCurrentImageIndex((prev) => (prev + 1) % property.images.length);
    }
  };

  const prevImage = () => {
    if (property && property.images) {
      setCurrentImageIndex((prev) => (prev - 1 + property.images.length) % property.images.length);
    }
  };

  const renderStars = (rating) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    return (
      <div className="star-rating">
        {[...Array(fullStars)].map((_, i) => (
          <span key={i} className="star filled">★</span>
        ))}
        {hasHalfStar && <span className="star half">★</span>}
        {[...Array(emptyStars)].map((_, i) => (
          <span key={i} className="star empty">★</span>
        ))}
        <span className="rating-value">{rating.toFixed(1)}</span>
      </div>
    );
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

  // Process images: attach fallback URL arrays so ResilientImage can try them
  const processImages = (imgArray) => {
    if (!imgArray || imgArray.length === 0) return [];
    return imgArray.map(img => {
      const fallbacks = getImageUrlFallbacks(img.url);
      return {
        ...img,
        url: fallbacks[0] || null,
        urlFallbacks: fallbacks
      };
    }).filter(img => img.urlFallbacks && img.urlFallbacks.length > 0);
  };

  const images = property.images && property.images.length > 0 
    ? processImages(property.images)
    : property.image_url 
      ? processImages([{ url: property.image_url, type: 'exterior' }])
      : [];

  const pricingOptions = property.pricing_options || generatePricingOptions(property.price);

  return (
    <div className="property-detail-container">
      <button className="back-button" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <div className="property-detail-content">
        {/* Image Carousel */}
        <div className="image-carousel">
          {images.length > 0 ? (
            <>
              <div className="carousel-main">
                <ResilientImage
                  urls={images[currentImageIndex]?.urlFallbacks || images[0]?.urlFallbacks || []}
                  alt={`${property.title} - ${images[currentImageIndex]?.type || 'image'}`}
                  loading="lazy"
                />
                {images.length > 1 && (
                  <>
                    <button className="carousel-btn prev" onClick={prevImage}>
                      ‹
                    </button>
                    <button className="carousel-btn next" onClick={nextImage}>
                      ›
                    </button>
                  </>
                )}
                <div className="image-counter">
                  {currentImageIndex + 1} / {images.length}
                </div>
              </div>
              
              {images.length > 1 && (
                <div className="carousel-thumbnails">
                  {images.map((img, index) => (
                    <ResilientImage
                      key={index}
                      urls={img.urlFallbacks || []}
                      alt={`${img.type} ${index + 1}`}
                      className={index === currentImageIndex ? 'active' : ''}
                      onClick={() => setCurrentImageIndex(index)}
                      loading="lazy"
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="no-image">No images available</div>
          )}
        </div>

        {/* Property Details */}
        <div className="property-info">
          <div className="property-header-detail">
            <div>
              <span className="property-bhk">{property.bhk}</span>
              <span className="property-type">{property.property_type}</span>
            </div>
            {property.admires > 0 && (
              <div className="admires-count">
                <span className="heart-icon">❤️</span>
                <span>{property.admires}</span>
              </div>
            )}
          </div>

          <h1 className="property-title-detail">{property.title}</h1>

          <div className="property-location-detail">
            <span className="location-icon">📍</span>
            <span>{property.area}, {property.city}, {property.state}</span>
          </div>

          {property.star_rating > 0 && (
            <div className="property-rating-detail">
              {renderStars(parseFloat(property.star_rating))}
              {property.reviews && property.reviews.length > 0 && (
                <span className="review-count">({property.reviews.length} reviews)</span>
              )}
            </div>
          )}

          <div className="property-specs">
            <div className="spec-item">
              <span className="spec-label">Size</span>
              <span className="spec-value">{property.square_feet} sq.ft</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Capacity</span>
              <span className="spec-value">{property.capacity} people</span>
            </div>
            {property.price_tier && (
              <div className="spec-item">
                <span className="spec-label">Affordability</span>
                <span className={`spec-value price-tier-badge price-tier-${property.price_tier}`}>
                  {property.price_tier === 'budget' ? 'Budget (affordable)' : property.price_tier === 'mid' ? 'Middle class' : 'Premium'}
                </span>
              </div>
            )}
          </div>

          {/* Seller / Listed by - name, address, email, phone, role */}
          {property.created_by && (
            <div className="seller-info-section">
              <h3>Listed by</h3>
              <div className="seller-info-card">
                {property.created_by.profile_pic && (
                  <div className="seller-avatar">
                    <img src={property.created_by.profile_pic} alt={property.created_by.name || property.created_by.username} />
                  </div>
                )}
                <div className="seller-details">
                  <span className="seller-name">{property.created_by.name || property.created_by.username}</span>
                  {property.created_by.role && (
                    <span className="seller-role-badge">{property.created_by.role}</span>
                  )}
                  {property.created_by.address && (
                    <p className="seller-address">📍 {property.created_by.address}</p>
                  )}
                  {property.created_by.email && (
                    <p className="seller-email">✉️ {property.created_by.email}</p>
                  )}
                  {property.created_by.phone_number && (
                    <p className="seller-phone">📞 {property.created_by.phone_number}</p>
                  )}
                  <button
                    type="button"
                    className="view-seller-profile-btn"
                    onClick={() => navigate(`/profile/user/${property.created_by.id}`)}
                  >
                    View profile
                  </button>
                  {/* Buyer only: request to buy - sends email to seller */}
                  {userRole === 'buyer' && (
                    <div className="request-buy-block">
                      {requestBuySent ? (
                        <p className="request-buy-success">✓ Request sent to seller. You will receive an email when they respond.</p>
                      ) : (
                        <>
                          <textarea
                            className="request-buy-message"
                            placeholder="Optional message to seller..."
                            value={requestBuyMessage}
                            onChange={(e) => setRequestBuyMessage(e.target.value)}
                            rows={2}
                          />
                          <button
                            type="button"
                            className="request-seller-btn"
                            onClick={handleRequestBuy}
                            disabled={requestBuyLoading}
                          >
                            {requestBuyLoading ? 'Sending...' : 'Request seller for buy'}
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {property.nearby_places && property.nearby_places.length > 0 && (
            <div className="nearby-places-detail">
              <h3>Nearby Places</h3>
              <div className="places-list-detail">
                {property.nearby_places.map((place, index) => (
                  <span key={index} className="place-tag-detail">
                    {place}
                  </span>
                ))}
              </div>
            </div>
          )}

          {property.description && (
            <div className="property-description">
              <h3>Description</h3>
              <p>{property.description}</p>
            </div>
          )}

          {/* Rental Rules & Regulations */}
          {property.is_rental && property.rental_rules && Object.keys(property.rental_rules).length > 0 && (
            <div className="rental-rules-section">
              <h3>Rental Rules & Regulations</h3>
              <div className="rental-rules-content">
                {property.rental_rules.water_timing && (
                  <div className="rule-item">
                    <div className="rule-icon">💧</div>
                    <div className="rule-content">
                      <h4>Water Timing</h4>
                      <p>{property.rental_rules.water_timing}</p>
                    </div>
                  </div>
                )}
                {property.rental_rules.cleanliness && (
                  <div className="rule-item">
                    <div className="rule-icon">🧹</div>
                    <div className="rule-content">
                      <h4>Cleanliness Rules</h4>
                      <p>{property.rental_rules.cleanliness}</p>
                    </div>
                  </div>
                )}
                {property.rental_rules.society_rules && Array.isArray(property.rental_rules.society_rules) && property.rental_rules.society_rules.length > 0 && (
                  <div className="rule-item">
                    <div className="rule-icon">🏘️</div>
                    <div className="rule-content">
                      <h4>Society Rules</h4>
                      <ul className="rules-list">
                        {property.rental_rules.society_rules.map((rule, index) => (
                          <li key={index}>{rule}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
                {property.rental_rules.other && (
                  <div className="rule-item">
                    <div className="rule-icon">📋</div>
                    <div className="rule-content">
                      <h4>Additional Rules</h4>
                      <p>{property.rental_rules.other}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Message for visitor/agent: no payment option */}
          {!canUsePayment && (
            <div className="pricing-section payment-restricted">
              <h2>Pricing &amp; Payment</h2>
              <p className="payment-restricted-msg">
                {userRole === 'visitor'
                  ? 'Visitors can only view properties, details, pricing, and like. To buy or request a property, sign up as a Buyer.'
                  : 'Payment options are available only for Buyers and Sellers. Sign in with a Buyer or Seller account to view pricing and request payment.'}
              </p>
            </div>
          )}
          {/* Pricing Options - hidden for visitor and agent */}
          {canUsePayment ? (
          <>
          <div className="pricing-section">
            <h2>Pricing Options</h2>
            <div className="pricing-tabs">
              {Object.keys(pricingOptions).map((key) => (
                <button
                  key={key}
                  className={`pricing-tab ${selectedPricingOption === key ? 'active' : ''}`}
                  onClick={() => setSelectedPricingOption(key)}
                >
                  {pricingOptions[key].label || key.replace('_', ' ').toUpperCase()}
                </button>
              ))}
            </div>

            <div className="pricing-details">
              {selectedPricingOption === 'full_payment' && pricingOptions.full_payment && (
                <div className="pricing-option">
                  <div className="price-display">
                    <span className="original-price">{formatPrice(pricingOptions.full_payment.price)}</span>
                    <span className="final-price">{formatPrice(pricingOptions.full_payment.final_price)}</span>
                    <span className="discount">Save {formatPrice(pricingOptions.full_payment.price - pricingOptions.full_payment.final_price)}</span>
                  </div>
                  <p className="pricing-description">{pricingOptions.full_payment.description}</p>
                  <button 
                    className="buy-button"
                    onClick={() => navigate(`/properties/${property.id}/payment-request`)}
                  >
                    📄 Request Payment & Upload Documents
                  </button>
                </div>
              )}

              {selectedPricingOption === 'loan' && pricingOptions.loan && (
                <div className="pricing-option">
                  <div className="loan-details">
                    <div className="loan-item">
                      <span>Down Payment:</span>
                      <strong>{formatPrice(pricingOptions.loan.down_payment)}</strong>
                    </div>
                    <div className="loan-item">
                      <span>Loan Amount:</span>
                      <strong>{formatPrice(pricingOptions.loan.loan_amount)}</strong>
                    </div>
                    <div className="loan-item">
                      <span>Interest Rate:</span>
                      <strong>{pricingOptions.loan.interest_rate}% p.a.</strong>
                    </div>
                    <div className="loan-item">
                      <span>Tenure:</span>
                      <strong>{pricingOptions.loan.tenure_years} years</strong>
                    </div>
                    <div className="loan-item emi">
                      <span>Monthly EMI:</span>
                      <strong>{formatPrice(pricingOptions.loan.emi)}</strong>
                    </div>
                  </div>
                  <p className="pricing-description">{pricingOptions.loan.description}</p>
                  <button 
                    className="buy-button"
                    onClick={() => navigate(`/properties/${property.id}/payment-request`)}
                  >
                    📄 Request Payment & Upload Documents
                  </button>
                </div>
              )}

              {selectedPricingOption === 'credit_card' && pricingOptions.credit_card && (
                <div className="pricing-option">
                  <div className="credit-card-options">
                    {pricingOptions.credit_card.emi_options.map((option, index) => (
                      <div key={index} className="emi-option">
                        <div className="emi-header">
                          <span>{option.months} Months EMI</span>
                          {option.interest > 0 && (
                            <span className="interest-badge">{option.interest * 100}% interest</span>
                          )}
                        </div>
                        <div className="emi-amount">{formatPrice(option.emi)}/month</div>
                      </div>
                    ))}
                  </div>
                  <p className="pricing-description">{pricingOptions.credit_card.description}</p>
                  <button 
                    className="buy-button"
                    onClick={() => navigate(`/properties/${property.id}/payment-request`)}
                  >
                    📄 Request Payment & Upload Documents
                  </button>
                </div>
              )}

              {/* Rental Pricing Options */}
              {selectedPricingOption === 'monthly' && pricingOptions.monthly && (
                <div className="pricing-option rental-option">
                  <div className="rental-details">
                    <div className="rental-item">
                      <span>Monthly Rent:</span>
                      <strong>{formatPrice(pricingOptions.monthly.rent)}</strong>
                    </div>
                    <div className="rental-item">
                      <span>Maintenance:</span>
                      <strong>{formatPrice(pricingOptions.monthly.maintenance)}</strong>
                    </div>
                    <div className="rental-item total">
                      <span>Total per Month:</span>
                      <strong>{formatPrice(pricingOptions.monthly.total_per_month)}</strong>
                    </div>
                    <div className="rental-item security">
                      <span>Security Deposit:</span>
                      <strong>{formatPrice(pricingOptions.monthly.security_deposit)}</strong>
                    </div>
                  </div>
                  <p className="pricing-description">{pricingOptions.monthly.description}</p>
                  <button 
                    className="buy-button rent-button"
                    onClick={() => navigate(`/properties/${property.id}/payment-request`)}
                  >
                    📄 Request Payment & Upload Documents
                  </button>
                </div>
              )}

              {selectedPricingOption === 'quarterly' && pricingOptions.quarterly && (
                <div className="pricing-option rental-option">
                  <div className="rental-details">
                    <div className="rental-item">
                      <span>Quarterly Rent (3 months):</span>
                      <strong>{formatPrice(pricingOptions.quarterly.rent)}</strong>
                    </div>
                    <div className="rental-item">
                      <span>Per Month:</span>
                      <strong>{formatPrice(pricingOptions.quarterly.per_month)}</strong>
                    </div>
                    <div className="rental-item">
                      <span>Maintenance (3 months):</span>
                      <strong>{formatPrice(pricingOptions.quarterly.maintenance)}</strong>
                    </div>
                    <div className="rental-item total">
                      <span>Total Amount:</span>
                      <strong>{formatPrice(pricingOptions.quarterly.total_amount)}</strong>
                    </div>
                    <div className="rental-item security">
                      <span>Security Deposit:</span>
                      <strong>{formatPrice(pricingOptions.quarterly.security_deposit)}</strong>
                    </div>
                    {pricingOptions.quarterly.discount > 0 && (
                      <div className="savings-badge">
                        💰 Save {(pricingOptions.quarterly.discount * 100).toFixed(0)}%
                      </div>
                    )}
                  </div>
                  <p className="pricing-description">{pricingOptions.quarterly.description}</p>
                  <button 
                    className="buy-button rent-button"
                    onClick={() => navigate(`/properties/${property.id}/payment-request`)}
                  >
                    📄 Request Payment & Upload Documents
                  </button>
                </div>
              )}

              {selectedPricingOption === 'half_yearly' && pricingOptions.half_yearly && (
                <div className="pricing-option rental-option">
                  <div className="rental-details">
                    <div className="rental-item">
                      <span>Half-Yearly Rent (6 months):</span>
                      <strong>{formatPrice(pricingOptions.half_yearly.rent)}</strong>
                    </div>
                    <div className="rental-item">
                      <span>Per Month:</span>
                      <strong>{formatPrice(pricingOptions.half_yearly.per_month)}</strong>
                    </div>
                    <div className="rental-item">
                      <span>Maintenance (6 months):</span>
                      <strong>{formatPrice(pricingOptions.half_yearly.maintenance)}</strong>
                    </div>
                    <div className="rental-item total">
                      <span>Total Amount:</span>
                      <strong>{formatPrice(pricingOptions.half_yearly.total_amount)}</strong>
                    </div>
                    <div className="rental-item security">
                      <span>Security Deposit:</span>
                      <strong>{formatPrice(pricingOptions.half_yearly.security_deposit)}</strong>
                    </div>
                    {pricingOptions.half_yearly.discount > 0 && (
                      <div className="savings-badge">
                        💰 Save {(pricingOptions.half_yearly.discount * 100).toFixed(0)}%
                      </div>
                    )}
                  </div>
                  <p className="pricing-description">{pricingOptions.half_yearly.description}</p>
                  <button 
                    className="buy-button rent-button"
                    onClick={() => navigate(`/properties/${property.id}/payment-request`)}
                  >
                    📄 Request Payment & Upload Documents
                  </button>
                </div>
              )}

              {selectedPricingOption === 'yearly' && pricingOptions.yearly && (
                <div className="pricing-option rental-option">
                  <div className="rental-details">
                    <div className="rental-item">
                      <span>Yearly Rent (12 months):</span>
                      <strong>{formatPrice(pricingOptions.yearly.rent)}</strong>
                    </div>
                    <div className="rental-item">
                      <span>Per Month:</span>
                      <strong>{formatPrice(pricingOptions.yearly.per_month)}</strong>
                    </div>
                    <div className="rental-item">
                      <span>Maintenance (12 months):</span>
                      <strong>{formatPrice(pricingOptions.yearly.maintenance)}</strong>
                    </div>
                    <div className="rental-item total">
                      <span>Total Amount:</span>
                      <strong>{formatPrice(pricingOptions.yearly.total_amount)}</strong>
                    </div>
                    <div className="rental-item security">
                      <span>Security Deposit:</span>
                      <strong>{formatPrice(pricingOptions.yearly.security_deposit)}</strong>
                    </div>
                    {pricingOptions.yearly.discount > 0 && (
                      <div className="savings-badge">
                        💰 Save {(pricingOptions.yearly.discount * 100).toFixed(0)}%
                      </div>
                    )}
                  </div>
                  <p className="pricing-description">{pricingOptions.yearly.description}</p>
                  <button 
                    className="buy-button rent-button"
                    onClick={() => navigate(`/properties/${property.id}/payment-request`)}
                  >
                    📄 Request Payment & Upload Documents
                  </button>
                </div>
              )}

              {selectedPricingOption === 'security_deposit' && pricingOptions.security_deposit && (
                <div className="pricing-option rental-option">
                  <div className="security-deposit-info">
                    <div className="deposit-amount">
                      <span>Security Deposit Amount:</span>
                      <strong className="large-price">{formatPrice(pricingOptions.security_deposit.amount)}</strong>
                    </div>
                    <div className="deposit-details">
                      <p>
                        <strong>Equivalent to:</strong> {pricingOptions.security_deposit.months} month(s) rent
                      </p>
                      {pricingOptions.security_deposit.refundable && (
                        <p className="refundable-badge">
                          ✅ 100% Refundable at the end of tenancy
                        </p>
                      )}
                    </div>
                  </div>
                  <p className="pricing-description">{pricingOptions.security_deposit.description}</p>
                </div>
              )}
            </div>
          </div>
          </>
          ) : null}

          {/* Review Form */}
          <ReviewForm propertyId={property.id} onReviewSubmitted={handleReviewSubmitted} />

          {/* Reviews Section */}
          {property.reviews && property.reviews.length > 0 && (
            <div className="reviews-section">
              <h2>Reviews ({property.reviews.length})</h2>
              {property.reviews.map((review, index) => (
                <div key={index} className={`review-item-detail ${review.is_pending ? 'pending-review' : ''}`}>
                  <div className="review-header-detail">
                    <div className="reviewer-info">
                      <span className="reviewer-name">{review.name}</span>
                      {review.is_pending && (
                        <span className="pending-badge">⏳ Pending Approval</span>
                      )}
                    </div>
                    <div className="review-stars">
                      {[...Array(5)].map((_, i) => (
                        <span 
                          key={i} 
                          className={i < Math.floor(parseFloat(review.rating) || 0) ? "star filled" : "star empty"}
                        >
                          ★
                        </span>
                      ))}
                      <span className="review-rating">{review.rating}</span>
                    </div>
                    <span className="review-date">{review.date}</span>
                  </div>
                  <p className="review-comment">{review.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default PropertyDetail;
