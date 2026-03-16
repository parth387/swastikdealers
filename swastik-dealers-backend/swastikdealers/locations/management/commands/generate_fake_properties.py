"""
Django management command to generate fake property data.
Run: python manage.py generate_fake_properties
"""
from django.core.management.base import BaseCommand
from locations.models import Property, Area
import random
from decimal import Decimal
from datetime import datetime, timedelta

REVIEWER_NAMES = [
    "Rajesh Kumar", "Priya Sharma", "Amit Patel", "Sneha Desai",
    "Vikram Singh", "Anjali Mehta", "Rahul Gupta", "Kavita Joshi",
    "Mohit Agarwal", "Divya Reddy", "Suresh Nair", "Meera Iyer",
    "Arjun Menon", "Lakshmi Pillai", "Kiran Nair"
]

REVIEW_COMMENTS = [
    "Great property with excellent amenities!",
    "Beautiful location, very peaceful area.",
    "Well maintained and spacious. Highly recommended!",
    "Good connectivity and nearby facilities.",
    "Modern design with all necessary features.",
    "Value for money. Great investment opportunity.",
    "Clean and well-kept property.",
    "Perfect for families. Safe neighborhood.",
    "Excellent construction quality.",
    "Loved the interior design and layout.",
    "Good resale value in this area.",
    "Comfortable living space with good ventilation.",
    "Nearby schools and hospitals make it ideal.",
    "Well-planned layout and modern fixtures.",
    "Great property management and maintenance."
]

class Command(BaseCommand):
    help = 'Generate fake property data with reviews, ratings, and admires'

    def add_arguments(self, parser):
        parser.add_argument(
            '--clear',
            action='store_true',
            help='Clear existing properties before generating new ones',
        )

    def handle(self, *args, **options):
        if options['clear']:
            Property.objects.all().delete()
            self.stdout.write(self.style.WARNING('Cleared all existing properties'))

        self.stdout.write('Generating fake properties...\n')
        total_created = self.create_fake_properties()
        self.stdout.write(self.style.SUCCESS(f'\n✅ Created {total_created} fake properties!'))

    def generate_fake_reviews(self, count=3):
        reviews = []
        for _ in range(count):
            name = random.choice(REVIEWER_NAMES)
            rating = round(random.uniform(3.5, 5.0), 1)
            comment = random.choice(REVIEW_COMMENTS)
            date = (datetime.now() - timedelta(days=random.randint(1, 180))).strftime("%Y-%m-%d")
            reviews.append({
                "name": name,
                "rating": rating,
                "comment": comment,
                "date": date
            })
        return reviews

    def calculate_star_rating(self, reviews):
        if not reviews:
            return Decimal('0.0')
        total = sum(r['rating'] for r in reviews)
        return Decimal(str(round(total / len(reviews), 2)))

    def generate_price(self, bhk, property_type):
        base_prices = {
            '1BHK': {'flat': 2500000, 'house': 3500000, 'apartment': 2800000},
            '2BHK': {'flat': 4500000, 'house': 6500000, 'apartment': 5000000},
            '3BHK': {'flat': 7500000, 'house': 12000000, 'apartment': 8500000},
            '4BHK': {'flat': 12000000, 'house': 20000000, 'apartment': 14000000},
            '5BHK': {'flat': 18000000, 'house': 30000000, 'apartment': 22000000},
        }
        base = base_prices.get(bhk, {}).get(property_type, 5000000)
        variation = random.uniform(0.8, 1.2)
        return Decimal(str(int(base * variation)))

    def generate_square_feet(self, bhk):
        base_sizes = {
            '1BHK': (400, 600),
            '2BHK': (800, 1200),
            '3BHK': (1200, 1800),
            '4BHK': (1800, 2500),
            '5BHK': (2500, 3500),
        }
        min_size, max_size = base_sizes.get(bhk, (500, 1000))
        return random.randint(min_size, max_size)

    def generate_capacity(self, bhk):
        capacity_map = {
            '1BHK': (2, 3),
            '2BHK': (4, 5),
            '3BHK': (5, 7),
            '4BHK': (7, 9),
            '5BHK': (9, 12),
        }
        min_cap, max_cap = capacity_map.get(bhk, (2, 4))
        return random.randint(min_cap, max_cap)

    def generate_nearby_places(self, area_name):
        place_types = [
            f"{area_name} Shopping Mall",
            f"{area_name} Metro Station",
            f"{area_name} Hospital",
            f"{area_name} School",
            f"{area_name} Park",
            f"{area_name} Market",
            f"{area_name} Restaurant",
            f"{area_name} Bank"
        ]
        count = random.randint(3, 6)
        return random.sample(place_types, count)

    def calculate_emi(self, principal, rate, years):
        """Calculate EMI for home loan"""
        monthly_rate = rate / 12 / 100
        months = years * 12
        if monthly_rate == 0:
            return principal / months
        emi = (principal * monthly_rate * (1 + monthly_rate) ** months) / \
              ((1 + monthly_rate) ** months - 1)
        return emi

    def generate_pricing_options(self, base_price):
        """Generate pricing options: full payment, loan, credit card"""
        if not base_price:
            return {}
        
        price = float(base_price)
        
        # Full payment with 5% discount
        full_payment_price = price * 0.95
        
        # Loan options (20% down payment, 8.5% interest, 20 years)
        down_payment = price * 0.20
        loan_amount = price * 0.80
        interest_rate = 8.5
        tenure_years = 20
        emi = self.calculate_emi(loan_amount, interest_rate, tenure_years)
        
        # Credit card EMI options
        credit_card_emi_6 = price / 6
        credit_card_emi_12 = price / 12
        credit_card_emi_24 = price / 24 * 1.02  # 2% interest for 24 months
        
        return {
            'full_payment': {
                'price': price,
                'discount': 0.05,
                'final_price': full_payment_price,
                'label': 'Full Payment',
                'description': 'Pay upfront and get 5% discount'
            },
            'loan': {
                'down_payment': down_payment,
                'loan_amount': loan_amount,
                'interest_rate': interest_rate,
                'tenure_years': tenure_years,
                'emi': emi,
                'label': 'Home Loan',
                'description': f'20% down payment ({self.format_price(down_payment)}), {interest_rate}% interest rate, {tenure_years} years tenure'
            },
            'credit_card': {
                'price': price,
                'emi_options': [
                    {'months': 6, 'emi': credit_card_emi_6, 'interest': 0},
                    {'months': 12, 'emi': credit_card_emi_12, 'interest': 0},
                    {'months': 24, 'emi': credit_card_emi_24, 'interest': 0.02}
                ],
                'label': 'Credit Card EMI',
                'description': 'Flexible EMI options available with 0% interest for 6-12 months'
            }
        }

    def generate_rental_pricing_options(self, monthly_rent, rental_type):
        """Generate rental pricing options for PG, bachelors, and family rentals"""
        if not monthly_rent:
            return {}
        
        rent = float(monthly_rent)
        
        # Security deposit varies by rental type
        # PG: 1-2 months, Bachelor: 2-3 months, Family: 3-6 months
        if rental_type in ['boys_pg', 'girls_pg']:
            security_months = 1
            maintenance_per_month = rent * 0.05  # 5% of rent
        elif rental_type == 'bachelor':
            security_months = 2
            maintenance_per_month = rent * 0.08  # 8% of rent
        else:  # family
            security_months = 3
            maintenance_per_month = rent * 0.10  # 10% of rent
        
        security_deposit = rent * security_months
        
        # Quarterly rent (3 months) - 2% discount
        quarterly_rent = rent * 3 * 0.98
        quarterly_per_month = quarterly_rent / 3
        
        # Half-yearly rent (6 months) - 5% discount
        half_yearly_rent = rent * 6 * 0.95
        half_yearly_per_month = half_yearly_rent / 6
        
        # Yearly rent (12 months) - 10% discount
        yearly_rent = rent * 12 * 0.90
        yearly_per_month = yearly_rent / 12
        
        return {
            'monthly': {
                'rent': rent,
                'maintenance': maintenance_per_month,
                'total_per_month': rent + maintenance_per_month,
                'security_deposit': security_deposit,
                'label': 'Monthly Rent',
                'description': f'Monthly rent with {security_months} month(s) security deposit',
                'discount': 0
            },
            'quarterly': {
                'rent': quarterly_rent,
                'per_month': quarterly_per_month,
                'maintenance': maintenance_per_month * 3,
                'total_amount': quarterly_rent + (maintenance_per_month * 3),
                'security_deposit': security_deposit,
                'label': 'Quarterly Rent',
                'description': 'Pay for 3 months and save 2%',
                'discount': 0.02
            },
            'half_yearly': {
                'rent': half_yearly_rent,
                'per_month': half_yearly_per_month,
                'maintenance': maintenance_per_month * 6,
                'total_amount': half_yearly_rent + (maintenance_per_month * 6),
                'security_deposit': security_deposit,
                'label': 'Half-Yearly Rent',
                'description': 'Pay for 6 months and save 5%',
                'discount': 0.05
            },
            'yearly': {
                'rent': yearly_rent,
                'per_month': yearly_per_month,
                'maintenance': maintenance_per_month * 12,
                'total_amount': yearly_rent + (maintenance_per_month * 12),
                'security_deposit': security_deposit,
                'label': 'Yearly Rent',
                'description': 'Pay for 12 months and save 10%',
                'discount': 0.10
            },
            'security_deposit': {
                'amount': security_deposit,
                'months': security_months,
                'label': 'Security Deposit',
                'description': f'Refundable security deposit (equivalent to {security_months} month(s) rent)',
                'refundable': True
            }
        }

    def generate_rental_rules(self, rental_type):
        """Generate rental rules and regulations based on rental type"""
        water_timings = [
            "Water supply: 6:00 AM - 9:00 AM and 6:00 PM - 9:00 PM",
            "Water supply: 5:00 AM - 8:00 AM and 7:00 PM - 10:00 PM",
            "Water supply: Morning 6:00 AM - 10:00 AM, Evening 5:00 PM - 9:00 PM",
            "24/7 water supply available",
        ]
        
        cleanliness_rules = [
            "Maintain cleanliness in common areas. Weekly cleaning schedule must be followed.",
            "All residents must keep their rooms and common areas clean. Monthly deep cleaning required.",
            "Cleanliness is mandatory. Common areas cleaned daily, personal rooms weekly.",
            "Strict cleanliness policy. Regular inspections will be conducted.",
        ]
        
        society_rules_list = [
            "No loud music after 10:00 PM",
            "Visitors allowed only till 9:00 PM",
            "Smoking strictly prohibited in common areas",
            "Parking available on first-come-first-serve basis",
            "Garbage disposal only in designated areas",
            "No pets allowed",
            "Main gate closes at 11:00 PM",
            "Monthly society meetings mandatory",
            "Maintenance charges to be paid by 5th of every month",
            "No modifications to property without permission",
        ]
        
        other_rules = [
            "Electricity bills to be shared equally among tenants",
            "WiFi charges separate, to be paid monthly",
            "Laundry service available at extra cost",
            "Meals not included in rent",
            "Security deposit refundable after vacating",
        ]
        
        # Select random rules
        num_society_rules = random.randint(4, 6)
        selected_society_rules = random.sample(society_rules_list, num_society_rules)
        
        num_other_rules = random.randint(2, 3)
        selected_other_rules = random.sample(other_rules, num_other_rules)
        
        return {
            'water_timing': random.choice(water_timings),
            'cleanliness': random.choice(cleanliness_rules),
            'society_rules': selected_society_rules,
            'other': ' | '.join(selected_other_rules)
        }

    def format_price(self, price):
        """Format price for display"""
        if price >= 10000000:
            return f"₹{(price / 10000000):.2f} Cr"
        elif price >= 100000:
            return f"₹{(price / 100000):.2f} L"
        return f"₹{price:,.0f}"

    def create_fake_properties(self):
        areas = Area.objects.all()
        property_types = ['flat', 'house', 'apartment']
        bhk_types = ['1BHK', '2BHK', '3BHK', '4BHK', '5BHK']
        rental_types = ['boys_pg', 'girls_pg', 'family', 'bachelor', 'not_rental']  # Unisex not available
        
        total_created = 0
        
        for area in areas:
            num_properties = random.randint(3, 5)
            
            for _ in range(num_properties):
                property_type = random.choice(property_types)
                bhk = random.choice(bhk_types)
                
                title = f"Modern {bhk} {property_type.capitalize()} in {area.name}"
                square_feet = self.generate_square_feet(bhk)
                capacity = self.generate_capacity(bhk)
                price = self.generate_price(bhk, property_type)
                # Reduce prices by 15% for better affordability (keep as Decimal)
                price = price * Decimal("0.85")
                nearby_places = self.generate_nearby_places(area.name)
                reviews = self.generate_fake_reviews(random.randint(2, 5))
                star_rating = self.calculate_star_rating(reviews)
                admires = random.randint(10, 500)
                
                image_folder = 'house' if property_type == 'house' else 'flats'
                area_slug = area.name.lower().replace(' ', '-').replace('.', '')
                city_slug = area.city.name.lower().replace(' ', '-')
                
                # Generate exactly 5 images: exterior, hall, bathroom, kitchen, bedroom
                images = []
                base_path = f"/{area.city.state.name}/{area.city.name}/{area.name}/{image_folder}"
                
                # Define image types in order
                image_types = ['exterior', 'hall', 'bathroom', 'kitchen', 'bedroom']
                
                for img_type in image_types:
                    image_name = f"{area_slug}-{city_slug}-{img_type}.jpg"
                    images.append({
                        'url': f"{base_path}/{image_name}",
                        'type': img_type
                    })
                
                # Keep image_url for backward compatibility (first image)
                image_url = images[0]['url'] if images else None
                
                # Determine if this is a rental property (30% chance)
                is_rental = random.random() < 0.3
                rental_type = 'not_rental'
                monthly_rent = None
                pricing_options = {}
                
                rental_rules = {}
                
                if is_rental:
                    rental_types_available = ['boys_pg', 'girls_pg', 'family', 'bachelor']  # Unisex not available
                    rental_type = random.choice(rental_types_available)
                    # Generate monthly rent based on BHK and property type
                    # Rent is typically 0.3% to 0.5% of property value
                    rent_multiplier = random.uniform(0.003, 0.005)
                    monthly_rent = float(price) * rent_multiplier
                    monthly_rent = round(monthly_rent, 2)
                    # Reduce rent by 15% for affordability
                    monthly_rent = monthly_rent * 0.85
                    # Update title for rental
                    rental_type_display = rental_type.replace('_', ' ').title()
                    title = f"{rental_type_display} {bhk} {property_type.capitalize()} in {area.name}"
                    # Generate rental pricing options
                    pricing_options = self.generate_rental_pricing_options(monthly_rent, rental_type)
                    # Generate rental rules
                    rental_rules = self.generate_rental_rules(rental_type)
                else:
                    # Generate pricing options only for sale properties
                    pricing_options = self.generate_pricing_options(price)
                
                description = f"Beautiful {bhk} {property_type} in {area.name}, {area.city.name}. "
                description += f"Spacious {square_feet} sq.ft property with modern amenities. "
                description += f"Perfect for {capacity} people. Located near {', '.join(nearby_places[:2])}."
                
                if is_rental:
                    description += f" Available for rent. {rental_type.replace('_', ' ').title()} accommodation."
                
                Property.objects.create(
                    title=title,
                    property_type=property_type,
                    bhk=bhk,
                    square_feet=square_feet,
                    capacity=capacity,
                    area=area,
                    nearby_places=nearby_places,
                    price=price if not is_rental else None,
                    monthly_rent=monthly_rent,
                    is_rental=is_rental,
                    rental_type=rental_type,
                    description=description,
                    image_url=image_url,
                    images=images,
                    pricing_options=pricing_options,
                    rental_rules=rental_rules,
                    admires=admires,
                    star_rating=star_rating,
                    reviews=reviews,
                    is_available=True
                )
                
                total_created += 1
                self.stdout.write(f"  Created: {title} - ₹{price:,.0f}")
        
        return total_created
