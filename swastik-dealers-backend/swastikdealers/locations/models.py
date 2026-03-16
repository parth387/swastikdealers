from django.db import models
from django.conf import settings


class State(models.Model):
    name = models.CharField(max_length=100, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name
class City(models.Model):
    name = models.CharField(max_length=100)
    state = models.ForeignKey(
        State,
        on_delete=models.CASCADE,
        related_name="cities"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name}, {self.state.name}"
class Area(models.Model):
    name = models.CharField(max_length=150)
    city = models.ForeignKey(
        City,
        on_delete=models.CASCADE,
        related_name="areas"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name}, {self.city.name}"
        
class NeighbourhoodStory(models.Model):
    title = models.CharField(max_length=200)
    description = models.TextField()
    area = models.ForeignKey(
        Area,
        on_delete=models.CASCADE,
        related_name="stories"
    )
    lifestyle_tags = models.JSONField()  # ['peaceful', 'city', 'investment']
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class Property(models.Model):
    BHK_CHOICES = [
        ('1BHK', '1 BHK'),
        ('2BHK', '2 BHK'),
        ('3BHK', '3 BHK'),
        ('4BHK', '4 BHK'),
        ('5BHK', '5 BHK'),
    ]
    
    PROPERTY_TYPE_CHOICES = [
        ('house', 'House'),
        ('flat', 'Flat'),
        ('apartment', 'Apartment'),
    ]
    
    RENTAL_TYPE_CHOICES = [
        ('boys_pg', 'Boys PG'),
        ('girls_pg', 'Girls PG'),
        ('family', 'Family'),
        ('bachelor', 'Bachelor'),
        ('unisex', 'Unisex'),
        ('not_rental', 'Not Rental'),
    ]

    PRICE_TIER_CHOICES = [
        ('budget', 'Budget (affordable)'),
        ('mid', 'Middle class'),
        ('premium', 'Premium / Rich'),
    ]

    title = models.CharField(max_length=200)
    property_type = models.CharField(max_length=20, choices=PROPERTY_TYPE_CHOICES, default='flat')
    bhk = models.CharField(max_length=10, choices=BHK_CHOICES)
    is_rental = models.BooleanField(default=False, help_text="Is this property available for rent?")
    rental_type = models.CharField(
        max_length=20, 
        choices=RENTAL_TYPE_CHOICES, 
        default='not_rental',
        help_text="Type of rental accommodation"
    )
    monthly_rent = models.DecimalField(
        max_digits=10, 
        decimal_places=2, 
        null=True, 
        blank=True,
        help_text="Monthly rent amount (if rental)"
    )
    square_feet = models.IntegerField()
    capacity = models.IntegerField(help_text="Number of people that can fit")
    area = models.ForeignKey(
        Area,
        on_delete=models.CASCADE,
        related_name="properties"
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="properties_created",
        help_text="Seller who listed this property"
    )
    nearby_places = models.JSONField(
        default=list,
        help_text="List of nearby famous places"
    )  # ['Place 1', 'Place 2', 'Place 3']
    price = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    price_tier = models.CharField(
        max_length=20,
        choices=PRICE_TIER_CHOICES,
        default='mid',
        blank=True,
        help_text="Affordability: budget (poor), mid (middle class), premium (rich)"
    )
    description = models.TextField(blank=True)
    image_url = models.URLField(blank=True, null=True, help_text="Main/thumbnail image (deprecated, use images)")
    images = models.JSONField(
        default=list,
        help_text="List of image URLs (max 5): [{'url': '...', 'type': 'exterior'}, {'url': '...', 'type': 'hall'}, {'url': '...', 'type': 'bathroom'}, {'url': '...', 'type': 'kitchen'}, {'url': '...', 'type': 'bedroom'}]"
    )
    pricing_options = models.JSONField(
        default=dict,
        help_text="Pricing schemes: {'full_payment': price, 'loan': {...}, 'credit_card': {...}}"
    )
    admires = models.IntegerField(default=0, help_text="Number of people who liked this property")
    star_rating = models.DecimalField(max_digits=3, decimal_places=2, default=0.0, help_text="Average star rating (0-5)")
    reviews = models.JSONField(
        default=list,
        help_text="List of user reviews with name, rating, comment, date"
    )  # [{"name": "John", "rating": 4.5, "comment": "Great place!", "date": "2024-01-15"}]
    rental_rules = models.JSONField(
        default=dict,
        help_text="Rental rules and regulations: water timing, cleanliness, society rules, etc."
    )  # {"water_timing": "...", "cleanliness": "...", "society_rules": ["..."], "other": "..."}
    is_available = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.title} - {self.bhk} ({self.area.name})"


class Review(models.Model):
    """Pending reviews that will be approved after delay"""
    property = models.ForeignKey(
        Property,
        on_delete=models.CASCADE,
        related_name="pending_reviews"
    )
    name = models.CharField(max_length=100)
    rating = models.DecimalField(max_digits=3, decimal_places=2)
    comment = models.TextField()
    submitted_at = models.DateTimeField(auto_now_add=True)
    approved_at = models.DateTimeField(null=True, blank=True)
    is_approved = models.BooleanField(default=False)
    approval_delay_days = models.IntegerField(default=3, help_text="Number of days before review is approved")
    
    class Meta:
        ordering = ['-submitted_at']
    
    def __str__(self):
        return f"Review by {self.name} for {self.property.title}"


class PaymentRequest(models.Model):
    """Payment requests with document uploads"""
    REQUEST_TYPE_CHOICES = [
        ('seller', 'Seller'),
        ('buyer', 'Buyer'),
    ]
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('under_review', 'Under Review'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]
    
    property = models.ForeignKey(
        Property,
        on_delete=models.CASCADE,
        related_name="payment_requests"
    )
    request_type = models.CharField(max_length=10, choices=REQUEST_TYPE_CHOICES)
    user_name = models.CharField(max_length=100)
    user_email = models.EmailField()
    user_phone = models.CharField(max_length=15)
    
    # Documents
    property_document = models.FileField(
        upload_to='documents/property/',
        null=True,
        blank=True,
        help_text="Property documents (for sellers)"
    )
    id_proof = models.FileField(
        upload_to='documents/id_proof/',
        null=True,
        blank=True,
        help_text="Government ID proof (for buyers)"
    )
    selfie = models.ImageField(
        upload_to='documents/selfies/',
        null=True,
        blank=True,
        help_text="Selfie with ID (for buyers)"
    )
    
    # Additional info
    message = models.TextField(blank=True, help_text="Additional message from user")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.request_type.title()} request for {self.property.title} by {self.user_name}"


class BuyRequest(models.Model):
    """Buyer requests to buy a property; seller gets email, on approve buyer gets email."""
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]
    property = models.ForeignKey(
        Property,
        on_delete=models.CASCADE,
        related_name="buy_requests"
    )
    buyer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="buy_requests_made",
        null=True,
        blank=True,
    )
    buyer_name = models.CharField(max_length=200)
    buyer_email = models.EmailField()
    buyer_phone = models.CharField(max_length=20)
    message = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Buy request for {self.property.title} by {self.buyer_name}"


class ChatMessage(models.Model):
    ROLE_CHOICES = [
        ('user', 'User'),
        ('assistant', 'Assistant'),
    ]
    
    user_id = models.CharField(max_length=255, db_index=True, help_text="Clerk user ID or guest session ID")
    session_id = models.CharField(max_length=255, db_index=True, null=True, blank=True, help_text="Legacy session identifier")
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['created_at']
        indexes = [
            models.Index(fields=['user_id', 'created_at']),
            models.Index(fields=['session_id', 'created_at']),
        ]
    
    def __str__(self):
        return f"{self.role.title()} message for user {self.user_id[:8]}..."


class BuyerPropertyPhoto(models.Model):
    """Photos uploaded by buyers for properties they have bought/are interested in"""
    property = models.ForeignKey(
        Property,
        on_delete=models.CASCADE,
        related_name="buyer_photos"
    )
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="buyer_property_photos"
    )
    image = models.ImageField(upload_to="buyer_property_photos/%Y/%m/")
    caption = models.CharField(max_length=255, blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-uploaded_at"]

    def __str__(self):
        return f"Photo by {self.uploaded_by} for {self.property.title}"


class UserProfile(models.Model):
    ROLE_CHOICES = [
        ('buyer', 'Buyer'),
        ('seller', 'Seller'),
        ('tenant', 'Tenant'),
    ]
    
    user_id = models.CharField(max_length=255, unique=True, db_index=True, help_text="Clerk user ID")
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, help_text="User role: buyer, seller, or tenant")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user_id']),
        ]
    
    def __str__(self):
        return f"{self.get_role_display()} - {self.user_id[:8]}..."