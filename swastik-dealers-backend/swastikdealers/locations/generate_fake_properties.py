"""
Script to generate fake property data with all details.
Run: python manage.py shell < generate_fake_properties.py
Or: python manage.py shell, then copy-paste this code
"""
import os
import sys
import django
import random
from decimal import Decimal

# Setup Django
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'swastikdealers.settings')
django.setup()

from locations.models import Property, Area
from datetime import datetime, timedelta

# Fake names for reviews
REVIEWER_NAMES = [
    "Rajesh Kumar", "Priya Sharma", "Amit Patel", "Sneha Desai",
    "Vikram Singh", "Anjali Mehta", "Rahul Gupta", "Kavita Joshi",
    "Mohit Agarwal", "Divya Reddy", "Suresh Nair", "Meera Iyer",
    "Arjun Menon", "Lakshmi Pillai", "Kiran Nair"
]

# Fake review comments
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

def generate_fake_reviews(count=3):
    """Generate fake reviews"""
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

def calculate_star_rating(reviews):
    """Calculate average star rating from reviews"""
    if not reviews:
        return Decimal('0.0')
    total = sum(r['rating'] for r in reviews)
    return Decimal(str(round(total / len(reviews), 2)))

def generate_price(bhk, property_type, area_name):
    """Generate realistic price based on BHK and property type"""
    base_prices = {
        '1BHK': {'flat': 2500000, 'house': 3500000, 'apartment': 2800000},
        '2BHK': {'flat': 4500000, 'house': 6500000, 'apartment': 5000000},
        '3BHK': {'flat': 7500000, 'house': 12000000, 'apartment': 8500000},
        '4BHK': {'flat': 12000000, 'house': 20000000, 'apartment': 14000000},
        '5BHK': {'flat': 18000000, 'house': 30000000, 'apartment': 22000000},
    }
    
    base = base_prices.get(bhk, {}).get(property_type, 5000000)
    # Add some variation (±20%)
    variation = random.uniform(0.8, 1.2)
    return Decimal(str(int(base * variation)))

def generate_square_feet(bhk):
    """Generate square feet based on BHK"""
    base_sizes = {
        '1BHK': (400, 600),
        '2BHK': (800, 1200),
        '3BHK': (1200, 1800),
        '4BHK': (1800, 2500),
        '5BHK': (2500, 3500),
    }
    min_size, max_size = base_sizes.get(bhk, (500, 1000))
    return random.randint(min_size, max_size)

def generate_capacity(bhk):
    """Generate capacity based on BHK"""
    capacity_map = {
        '1BHK': (2, 3),
        '2BHK': (4, 5),
        '3BHK': (5, 7),
        '4BHK': (7, 9),
        '5BHK': (9, 12),
    }
    min_cap, max_cap = capacity_map.get(bhk, (2, 4))
    return random.randint(min_cap, max_cap)

def generate_nearby_places(area_name):
    """Generate fake nearby places"""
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

def create_fake_properties():
    """Create fake properties for all areas"""
    areas = Area.objects.all()
    property_types = ['flat', 'house', 'apartment']
    bhk_types = ['1BHK', '2BHK', '3BHK', '4BHK', '5BHK']
    
    total_created = 0
    
    for area in areas:
        # Create 3-5 properties per area
        num_properties = random.randint(3, 5)
        
        for _ in range(num_properties):
            property_type = random.choice(property_types)
            bhk = random.choice(bhk_types)
            
            # Generate property details
            title = f"Modern {bhk} {property_type.capitalize()} in {area.name}"
            square_feet = generate_square_feet(bhk)
            capacity = generate_capacity(bhk)
            price = generate_price(bhk, property_type, area.name)
            nearby_places = generate_nearby_places(area.name)
            reviews = generate_fake_reviews(random.randint(2, 5))
            star_rating = calculate_star_rating(reviews)
            admires = random.randint(10, 500)
            
            # Generate image URL based on property type
            image_folder = 'house' if property_type == 'house' else 'flats'
            area_slug = area.name.lower().replace(' ', '-').replace('.', '')
            city_slug = area.city.name.lower().replace(' ', '-')
            image_name = f"{area_slug}-{city_slug}-exterior.jpg"
            # Use relative path from public folder
            image_url = f"/{area.city.state.name}/{area.city.name}/{area.name}/{image_folder}/{image_name}"
            
            description = f"Beautiful {bhk} {property_type} in {area.name}, {area.city.name}. "
            description += f"Spacious {square_feet} sq.ft property with modern amenities. "
            description += f"Perfect for {capacity} people. Located near {', '.join(nearby_places[:2])}."
            
            property_obj = Property.objects.create(
                title=title,
                property_type=property_type,
                bhk=bhk,
                square_feet=square_feet,
                capacity=capacity,
                area=area,
                nearby_places=nearby_places,
                price=price,
                description=description,
                image_url=image_url,
                admires=admires,
                star_rating=star_rating,
                reviews=reviews,
                is_available=True
            )
            
            total_created += 1
            print(f"Created: {property_obj.title} - ₹{price}")
    
    print(f"\n✅ Created {total_created} fake properties!")

if __name__ == '__main__':
    print("Generating fake properties...\n")
    create_fake_properties()
