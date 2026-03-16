import { useNavigate } from "react-router-dom";
import { getImageUrlFallbacks } from "../utils/imageHelper";
import ResilientImage from "../components/ResilientImage";
import "./propertyCard.css";

function PropertyCard({ property }) {
  const navigate = useNavigate();

  const handleCardClick = () => {
    navigate(`/properties/${property.id}`);
  };

  // Get fallback URLs for the first image so at least one should load
  const getMainImageUrls = () => {
    let imageUrl = null;
    if (property.images && property.images.length > 0) {
      imageUrl = property.images[0].url;
    } else if (property.image_url) {
      imageUrl = property.image_url;
    }
    if (imageUrl) {
      return getImageUrlFallbacks(imageUrl);
    }
    return [];
  };

  const mainImageUrls = getMainImageUrls();
  // Format price
  const formatPrice = (price) => {
    if (!price) return null;
    const numPrice = typeof price === 'number' ? price : parseFloat(price);
    if (numPrice >= 10000000) {
      return `₹${(numPrice / 10000000).toFixed(2)} Cr`;
    } else if (numPrice >= 100000) {
      return `₹${(numPrice / 100000).toFixed(2)} L`;
    }
    return `₹${numPrice.toLocaleString('en-IN')}`;
  };

  // Render stars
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

  return (
    <div className="property-card" onClick={handleCardClick} style={{ cursor: 'pointer' }}>
      <div className="property-image">
        {mainImageUrls.length > 0 ? (
          <ResilientImage
            urls={mainImageUrls}
            alt={property.title}
            loading="lazy"
          />
        ) : (
          <div className="no-image-placeholder">
            <span>📷</span>
            <p>Image not available</p>
            <p style={{fontSize: '10px', marginTop: '4px'}}>Property ID: {property.id}</p>
            {process.env.NODE_ENV === 'development' && (
              <div style={{fontSize: '9px', marginTop: '4px', color: '#999'}}>
                Images: {property.images?.length || 0}<br/>
                Image URL: {property.image_url || 'none'}
              </div>
            )}
          </div>
        )}
        {property.admires > 0 && (
          <div className="admires-badge">
            <span className="heart-icon">❤️</span>
            <span>{property.admires}</span>
          </div>
        )}
      </div>
      
      <div className="property-content">
        <div className="property-header">
          <span className="property-bhk">{property.bhk}</span>
          <span className="property-type">{property.property_type}</span>
          {property.price_tier && (
            <span className={`price-tier-badge price-tier-${property.price_tier}`}>
              {property.price_tier === 'budget' ? 'Budget' : property.price_tier === 'mid' ? 'Mid' : 'Premium'}
            </span>
          )}
        </div>
        
        <h3 className="property-title">{property.title}</h3>
        
        <div className="property-location">
          <span className="location-icon">📍</span>
          <span>{property.area}</span>
        </div>

        {/* Star Rating */}
        {property.star_rating > 0 && (
          <div className="property-rating">
            {renderStars(parseFloat(property.star_rating))}
            {property.reviews && property.reviews.length > 0 && (
              <span className="review-count">({property.reviews.length} reviews)</span>
            )}
          </div>
        )}
        
        <div className="property-details">
          <div className="detail-item">
            <span className="detail-label">Size:</span>
            <span className="detail-value">{property.square_feet} sq.ft</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Capacity:</span>
            <span className="detail-value">{property.capacity} people</span>
          </div>
        </div>
        
        {property.nearby_places && property.nearby_places.length > 0 && (
          <div className="nearby-places">
            <span className="nearby-label">Nearby:</span>
            <div className="places-list">
              {property.nearby_places.slice(0, 3).map((place, index) => (
                <span key={index} className="place-tag">
                  {place}
                </span>
              ))}
              {property.nearby_places.length > 3 && (
                <span className="place-tag more">
                  +{property.nearby_places.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Reviews Preview */}
        {property.reviews && property.reviews.length > 0 && (
          <div className="reviews-preview">
            <div className="review-item">
              <div className="review-header">
                <span className="reviewer-name">{property.reviews[0].name}</span>
                <div className="review-stars">
                  {[...Array(5)].map((_, i) => (
                    <span 
                      key={i} 
                      className={i < Math.floor(property.reviews[0].rating) ? "star filled" : "star empty"}
                    >
                      ★
                    </span>
                  ))}
                </div>
              </div>
              <p className="review-comment">{property.reviews[0].comment}</p>
            </div>
            {property.reviews.length > 1 && (
              <p className="more-reviews">+{property.reviews.length - 1} more review{property.reviews.length > 2 ? 's' : ''}</p>
            )}
          </div>
        )}
        
        {/* Price or Rent */}
        {property.is_rental ? (
          property.monthly_rent && (
            <div className="property-price rental">
              <span className="price-label">Rent: </span>
              {formatPrice(property.monthly_rent)}
              <span className="price-period">/month</span>
              {property.rental_type && property.rental_type !== 'not_rental' && (
                <span className="rental-badge">
                  {property.rental_type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </span>
              )}
            </div>
          )
        ) : (
          property.price && (
            <div className="property-price">
              {formatPrice(property.price)}
            </div>
          )
        )}
      </div>
    </div>
  );
}

export default PropertyCard;
