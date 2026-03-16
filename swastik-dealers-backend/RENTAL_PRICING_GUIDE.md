# Rental Pricing System Guide

## Overview

The rental pricing system supports different accommodation types:
- **Boys PG** - Paying Guest accommodation for boys
- **Girls PG** - Paying Guest accommodation for girls  
- **Bachelor** - Accommodation for working bachelors
- **Family** - Family rentals
- **Unisex** - Mixed/unisex accommodation

## Pricing Structure

### Security Deposit
Varies by rental type:
- **PG (Boys/Girls)**: 1 month rent
- **Bachelor**: 2 months rent
- **Family/Unisex**: 3 months rent

### Maintenance Charges
- **PG**: 5% of monthly rent
- **Bachelor**: 8% of monthly rent
- **Family/Unisex**: 10% of monthly rent

### Payment Plans

#### 1. Monthly Plan
- Standard monthly rent + maintenance
- Security deposit required
- No discount

#### 2. Quarterly Plan (3 months)
- **Save 2%** on rent
- Pay 3 months upfront
- Maintenance for 3 months
- Security deposit required

#### 3. Half-Yearly Plan (6 months)
- **Save 5%** on rent
- Pay 6 months upfront
- Maintenance for 6 months
- Security deposit required

#### 4. Yearly Plan (12 months)
- **Save 10%** on rent
- Pay 12 months upfront
- Maintenance for 12 months
- Security deposit required

## Example Calculation

For a **Boys PG** with ₹15,000/month rent:

### Monthly Plan
- Rent: ₹15,000
- Maintenance (5%): ₹750
- Total per month: ₹15,750
- Security Deposit: ₹15,000 (1 month)

### Quarterly Plan (Save 2%)
- Rent (3 months @ 2% off): ₹44,100 (₹14,700/month)
- Maintenance (3 months): ₹2,250
- Total: ₹46,350
- Security Deposit: ₹15,000

### Half-Yearly Plan (Save 5%)
- Rent (6 months @ 5% off): ₹85,500 (₹14,250/month)
- Maintenance (6 months): ₹4,500
- Total: ₹90,000
- Security Deposit: ₹15,000

### Yearly Plan (Save 10%)
- Rent (12 months @ 10% off): ₹162,000 (₹13,500/month)
- Maintenance (12 months): ₹9,000
- Total: ₹171,000
- Security Deposit: ₹15,000
- **Monthly Savings: ₹2,250**

## Setup Instructions

### 1. Update Existing Rental Properties

Run this command to add pricing options to existing rental properties:

```bash
cd swastik-dealers-backend/swastikdealers
python manage.py update_rental_pricing
```

This will:
- Find all rental properties with `is_rental=True`
- Generate appropriate pricing options based on rental_type
- Update the `pricing_options` field
- Show summary of updated properties

### 2. Generate New Properties with Rental Pricing

The property generation command now automatically creates rental pricing options:

```bash
python manage.py generate_fake_properties
```

30% of generated properties will be rentals with proper pricing options.

### 3. Verify Rental Properties

Check rental properties in Django admin or use:

```bash
python manage.py shell
```

```python
from locations.models import Property

# Count rental properties
rentals = Property.objects.filter(is_rental=True)
print(f"Total rentals: {rentals.count()}")

# View rental types distribution
for rental_type in ['boys_pg', 'girls_pg', 'bachelor', 'family', 'unisex']:
    count = Property.objects.filter(rental_type=rental_type).count()
    print(f"{rental_type}: {count}")

# Check a sample rental property
sample = Property.objects.filter(is_rental=True).first()
print(f"\nSample: {sample.title}")
print(f"Monthly Rent: ₹{sample.monthly_rent}")
print(f"Pricing Options: {list(sample.pricing_options.keys())}")
```

## Frontend Display

The frontend (`PropertyDetail.jsx`) now displays rental pricing options with:

- **Monthly Tab**: Shows monthly rent + maintenance breakdown
- **Quarterly Tab**: 3-month plan with 2% savings badge
- **Half-Yearly Tab**: 6-month plan with 5% savings badge
- **Yearly Tab**: 12-month plan with 10% savings badge
- **Security Deposit Tab**: Displays refundable deposit information

### Visual Features
- Color-coded pricing cards
- Savings badges for advance payment plans
- Security deposit highlighted separately
- Mobile-responsive layout
- Hover effects on pricing items

## API Response Format

Rental properties return `pricing_options` as:

```json
{
  "monthly": {
    "rent": 15000,
    "maintenance": 750,
    "total_per_month": 15750,
    "security_deposit": 15000,
    "label": "Monthly Rent",
    "description": "Monthly rent with 1 month(s) security deposit",
    "discount": 0
  },
  "quarterly": {
    "rent": 44100,
    "per_month": 14700,
    "maintenance": 2250,
    "total_amount": 46350,
    "security_deposit": 15000,
    "label": "Quarterly Rent",
    "description": "Pay for 3 months and save 2%",
    "discount": 0.02
  },
  // ... half_yearly, yearly, security_deposit
}
```

## Filter Rentals in Frontend

Users can filter properties by:
- `is_rental=true` - Show only rentals
- `rental_type=boys_pg` - Specific rental type
- Combine with area, price range, BHK, etc.

Example API calls:
```
GET /api/properties/?is_rental=true
GET /api/properties/?rental_type=boys_pg
GET /api/properties/?rental_type=bachelor&city=Mumbai
```

## Notes

- Security deposits are **100% refundable**
- Advance payment discounts encourage longer commitments
- Maintenance charges cover common area upkeep
- Pricing automatically calculated based on monthly_rent
- All calculations done server-side for consistency
