import { useState } from 'react';
import { API_BASE_URL } from '../store/services/api';
import './reviewForm.css';

function ReviewForm({ propertyId, onReviewSubmitted }) {
  const [formData, setFormData] = useState({
    name: '',
    rating: 0,
    comment: '',
  });
  const [hoveredRating, setHoveredRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.comment.trim() || formData.rating === 0) {
      setSubmitStatus({ type: 'error', message: 'Please fill all fields and select a rating' });
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      const response = await fetch(`${API_BASE_URL}/properties/${propertyId}/reviews/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          rating: formData.rating,
          comment: formData.comment,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSubmitStatus({ type: 'success', message: data.message || 'Review submitted successfully! It will appear below shortly.' });
        setFormData({ name: '', rating: 0, comment: '' });
        // Call callback to refresh property data
        if (onReviewSubmitted) {
          setTimeout(() => {
            onReviewSubmitted();
          }, 300);
        }
      } else {
        setSubmitStatus({ type: 'error', message: data.error || 'Failed to submit review' });
      }
    } catch (error) {
      setSubmitStatus({ type: 'error', message: 'Network error. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRatingClick = (rating) => {
    setFormData({ ...formData, rating });
  };

  return (
    <div className="review-form-container">
      <h3>Write a Review</h3>
      <form onSubmit={handleSubmit} className="review-form">
        <div className="form-group">
          <label htmlFor="review-name">Your Name</label>
          <input
            type="text"
            id="review-name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter your name"
            required
          />
        </div>

        <div className="form-group">
          <label>Rating</label>
          <div className="rating-input">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className={`star-button ${
                  star <= (hoveredRating || formData.rating) ? 'filled' : 'empty'
                }`}
                onClick={() => handleRatingClick(star)}
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(0)}
                disabled={isSubmitting}
              >
                ★
              </button>
            ))}
            {formData.rating > 0 && (
              <span className="rating-value">{formData.rating}/5</span>
            )}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="review-comment">Your Review</label>
          <textarea
            id="review-comment"
            value={formData.comment}
            onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
            placeholder="Share your experience..."
            rows="4"
            required
          />
        </div>

        {submitStatus && (
          <div className={`submit-status ${submitStatus.type}`}>
            {submitStatus.type === 'success' ? '✅' : '❌'} {submitStatus.message}
          </div>
        )}

        <button type="submit" className="submit-review-btn" disabled={isSubmitting}>
          {isSubmitting ? 'Submitting...' : 'Submit Review'}
        </button>
      </form>
    </div>
  );
}

export default ReviewForm;
