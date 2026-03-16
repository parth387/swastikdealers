# Feedback & Payment Request System Guide

## Overview

This guide explains the new feedback/review submission system and payment request functionality with document uploads.

## Features Implemented

### 1. Review/Feedback System

#### Backend Models
- **Review Model**: Stores pending reviews with submission date and approval status
  - Fields: `property`, `name`, `rating`, `comment`, `submitted_at`, `approved_at`, `is_approved`, `approval_delay_days`
  - Reviews are automatically approved after a delay period (default: 3 days)

#### API Endpoints
- **POST** `/api/properties/<property_id>/reviews/`
  - Submit a new review
  - Body: `{ "name": "...", "rating": 4.5, "comment": "..." }`
  - Returns: Review object with confirmation message

#### Frontend Components
- **ReviewForm Component**: Form for submitting reviews
  - Star rating input (1-5 stars)
  - Name and comment fields
  - Success/error status messages
  - Located in PropertyDetail page

#### Review Display Logic
- New approved reviews appear **at the top** of the reviews list
- Reviews are sorted by date (newest first)
- Reviews submitted through the form are stored as pending
- After approval delay (default 3 days), reviews are automatically approved and moved to top

### 2. Payment Request System

#### Backend Models
- **PaymentRequest Model**: Stores payment requests with document uploads
  - Fields:
    - Basic info: `property`, `request_type` (seller/buyer), `user_name`, `user_email`, `user_phone`, `message`
    - Documents: `property_document` (for sellers), `id_proof`, `selfie` (for buyers)
    - Status: `status` (pending/under_review/approved/rejected)
    - Timestamps: `created_at`, `updated_at`

#### API Endpoints
- **POST** `/api/properties/<property_id>/payment-request/`
  - Submit payment request with documents
  - Content-Type: `multipart/form-data`
  - Required fields:
    - `request_type`: "seller" or "buyer"
    - `user_name`, `user_email`, `user_phone`
    - Documents based on request type:
      - **Seller**: `property_document` (required)
      - **Buyer**: `id_proof` (required), `selfie` (required)
  - Returns: Payment request object with confirmation

#### Frontend Components
- **PaymentRequest Page**: Full page form for payment requests
  - Route: `/properties/:id/payment-request`
  - Dynamic form based on request type (seller/buyer)
  - File upload with preview
  - Validation for required documents
  - Success/error handling

## Setup Instructions

### 1. Create Database Migrations

```bash
cd swastik-dealers-backend/swastikdealers
python manage.py makemigrations
python manage.py migrate
```

This will create:
- `Review` table
- `PaymentRequest` table

### 2. Create Media Directory

The system automatically creates a `media/` directory in your project root for uploaded files:
- `media/documents/property/` - Property documents
- `media/documents/id_proof/` - ID proofs
- `media/documents/selfies/` - Selfies

### 3. Set Up Review Approval Cron Job (Optional)

To automatically approve reviews after delay, set up a scheduled task:

**Linux/Mac (crontab):**
```bash
# Run daily at 2 AM
0 2 * * * cd /path/to/swastik-dealers-backend/swastikdealers && python manage.py approve_reviews
```

**Windows (Task Scheduler):**
- Create a scheduled task to run:
```
python manage.py approve_reviews
```

**Or run manually:**
```bash
python manage.py approve_reviews
python manage.py approve_reviews --days 3  # Custom delay
```

### 4. Test the System

#### Test Review Submission
1. Navigate to any property detail page
2. Scroll to "Write a Review" section
3. Fill in name, select rating (1-5 stars), write comment
4. Click "Submit Review"
5. Review will be stored as pending
6. After running `approve_reviews` command (or waiting for cron), review appears at top

#### Test Payment Request
1. Navigate to property detail page
2. Click "📄 Request Payment & Upload Documents" button
3. Select "Buyer" or "Seller"
4. Fill in personal details
5. Upload required documents:
   - **Seller**: Property documents (PDF/Image)
   - **Buyer**: Government ID proof + Selfie with ID
6. Submit request
7. Request stored with status "pending"

## File Structure

```
swastik-dealers-backend/
├── swastikdealers/
│   ├── locations/
│   │   ├── models.py (Review, PaymentRequest models)
│   │   ├── serializers.py (ReviewSerializer, PaymentRequestSerializer)
│   │   ├── views.py (SubmitReviewAPIView, SubmitPaymentRequestAPIView)
│   │   ├── urls.py (API routes)
│   │   └── management/
│   │       └── commands/
│   │           └── approve_reviews.py (Review approval command)
│   └── swastikdealers/
│       ├── settings.py (MEDIA_ROOT, MEDIA_URL)
│       └── urls.py (Media file serving)

swastik-dealers-frontend/
├── src/
│   ├── components/
│   │   ├── ReviewForm.jsx (Review submission form)
│   │   └── reviewForm.css
│   ├── pages/
│   │   ├── PropertyDetail.jsx (Updated with review form)
│   │   ├── PaymentRequest.jsx (Payment request page)
│   │   └── paymentRequest.css
│   └── App.jsx (Routes updated)
```

## API Usage Examples

### Submit Review
```javascript
const response = await fetch('http://127.0.0.1:8000/api/properties/1/reviews/', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: 'John Doe',
    rating: 4.5,
    comment: 'Great property!'
  })
});
```

### Submit Payment Request (Buyer)
```javascript
const formData = new FormData();
formData.append('request_type', 'buyer');
formData.append('user_name', 'John Doe');
formData.append('user_email', 'john@example.com');
formData.append('user_phone', '1234567890');
formData.append('id_proof', idProofFile);
formData.append('selfie', selfieFile);

const response = await fetch('http://127.0.0.1:8000/api/properties/1/payment-request/', {
  method: 'POST',
  body: formData
});
```

### Submit Payment Request (Seller)
```javascript
const formData = new FormData();
formData.append('request_type', 'seller');
formData.append('user_name', 'Jane Smith');
formData.append('user_email', 'jane@example.com');
formData.append('user_phone', '0987654321');
formData.append('property_document', propertyDocFile);

const response = await fetch('http://127.0.0.1:8000/api/properties/1/payment-request/', {
  method: 'POST',
  body: formData
});
```

## Review Approval Workflow

1. **User submits review** → Stored in `Review` table with `is_approved=False`
2. **After delay period** (default 3 days) → Run `approve_reviews` command
3. **Command approves reviews** → Sets `is_approved=True`, `approved_at=now()`
4. **Property serializer** → Merges approved reviews with existing reviews
5. **Frontend displays** → New approved reviews appear at top, sorted by date

## Payment Request Workflow

1. **User submits request** → Stored in `PaymentRequest` table with `status='pending'`
2. **Documents uploaded** → Saved to `media/documents/` directory
3. **Admin reviews** → Can update status via Django admin or API
4. **Status tracking** → pending → under_review → approved/rejected

## Admin Panel

Both models are available in Django admin:
- **Reviews**: View pending/approved reviews, manually approve if needed
- **Payment Requests**: View requests, download documents, update status

## Security Notes

- File uploads are validated (file types, sizes)
- Documents stored securely in `media/` directory
- CORS configured for frontend-backend communication
- CSRF protection enabled (may need adjustment for file uploads)

## Troubleshooting

### Reviews not appearing
- Check if `approve_reviews` command has been run
- Verify review `is_approved=True` in database
- Check review `submitted_at` date vs approval delay

### File uploads failing
- Verify `MEDIA_ROOT` directory exists and is writable
- Check file size limits in Django settings
- Ensure `MEDIA_URL` is correctly configured
- Check CORS settings for file uploads

### API errors
- Verify backend server is running
- Check API endpoint URLs match frontend
- Review browser console for CORS errors
- Check Django logs for server errors

## Next Steps

1. **Run migrations**: `python manage.py makemigrations && python manage.py migrate`
2. **Test review submission**: Submit a test review on any property
3. **Test payment request**: Submit test payment request as buyer/seller
4. **Set up cron job**: Configure automatic review approval
5. **Admin configuration**: Customize admin panel for payment request management
