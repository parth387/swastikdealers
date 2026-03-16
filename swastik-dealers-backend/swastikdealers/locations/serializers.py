from rest_framework import serializers
from .models import State, City, Area, NeighbourhoodStory, Property, Review, PaymentRequest, BuyRequest, ChatMessage, UserProfile, BuyerPropertyPhoto


class StateSerializer(serializers.ModelSerializer):
    class Meta:
        model = State
        fields = ["id", "name"]


class CitySerializer(serializers.ModelSerializer):
    state = serializers.StringRelatedField()

    class Meta:
        model = City
        fields = ["id", "name", "state"]


class AreaSerializer(serializers.ModelSerializer):
    city = serializers.StringRelatedField()

    class Meta:
        model = Area
        fields = ["id", "name", "city"]


class NeighbourhoodStorySerializer(serializers.ModelSerializer):
    area = serializers.StringRelatedField()
    area_id = serializers.IntegerField(source='area.id', read_only=True)

    class Meta:
        model = NeighbourhoodStory
        fields = [
            "id",
            "title",
            "description",
            "area",
            "area_id",
            "lifestyle_tags",
            "created_at",
        ]


class PropertySerializer(serializers.ModelSerializer):
    area = serializers.StringRelatedField()
    area_id = serializers.IntegerField(source='area.id', read_only=True)
    city = serializers.CharField(source='area.city.name', read_only=True)
    state = serializers.CharField(source='area.city.state.name', read_only=True)
    images = serializers.JSONField(default=list, required=False)
    pricing_options = serializers.JSONField(default=dict, required=False)
    created_by = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Property
        fields = [
            "id",
            "title",
            "property_type",
            "bhk",
            "square_feet",
            "capacity",
            "area",
            "area_id",
            "city",
            "state",
            "nearby_places",
            "price",
            "price_tier",
            "description",
            "image_url",
            "images",
            "pricing_options",
            "admires",
            "star_rating",
            "reviews",
            "rental_rules",
            "is_available",
            "is_rental",
            "rental_type",
            "monthly_rent",
            "created_by",
            "created_at",
            "updated_at",
        ]

    def get_created_by(self, obj):
        creator = getattr(obj, "created_by", None)
        if not creator:
            return None
        first = (getattr(creator, "first_name", None) or "") or ""
        last = (getattr(creator, "last_name", None) or "") or ""
        name = f"{first} {last}".strip() or (getattr(creator, "username", "") or "")
        profile_pic_url = None
        if getattr(creator, "profile_pic", None) and creator.profile_pic:
            request = self.context.get("request")
            if request:
                profile_pic_url = request.build_absolute_uri(creator.profile_pic.url)
            else:
                profile_pic_url = creator.profile_pic.url
        return {
            "id": creator.id,
            "username": creator.username,
            "name": name,
            "email": getattr(creator, "email", None) or "",
            "phone_number": getattr(creator, "phone_number", None) or "",
            "address": getattr(creator, "address", None) or "",
            "role": getattr(creator, "role", None) or "visitor",
            "profile_pic": profile_pic_url,
        }

    def to_representation(self, instance):
        """Ensure images and pricing_options always have default values"""
        from datetime import datetime, timedelta
        
        data = super().to_representation(instance)
        
        # Ensure images is always a list
        if not data.get('images') or not isinstance(data['images'], list):
            # If image_url exists but no images, create one from image_url
            if instance.image_url:
                data['images'] = [{'url': instance.image_url, 'type': 'exterior'}]
            else:
                data['images'] = []
        
        # Ensure pricing_options is always a dict
        if not data.get('pricing_options') or not isinstance(data['pricing_options'], dict):
            data['pricing_options'] = {}
        
        # Ensure nearby_places is always a list
        if not data.get('nearby_places') or not isinstance(data['nearby_places'], list):
            data['nearby_places'] = []
        
        # Merge ALL reviews from Review model (both approved and pending) with existing reviews
        # New reviews appear at top, pending reviews are marked
        all_reviews = []
        
        # Get ALL reviews (both approved and pending) - newest first
        all_pending_reviews = instance.pending_reviews.all().order_by('-submitted_at')
        for review in all_pending_reviews:
            all_reviews.append({
                'name': review.name,
                'rating': float(review.rating),
                'comment': review.comment,
                'date': review.approved_at.strftime('%Y-%m-%d') if review.approved_at else review.submitted_at.strftime('%Y-%m-%d'),
                'is_approved': review.is_approved,
                'is_pending': not review.is_approved,
                'submitted_at': review.submitted_at.strftime('%Y-%m-%d %H:%M:%S') if review.submitted_at else None
            })
        
        # Add existing reviews from JSONField
        if data.get('reviews') and isinstance(data['reviews'], list):
            for existing_review in data['reviews']:
                # Mark existing reviews as approved if not specified
                if 'is_approved' not in existing_review:
                    existing_review['is_approved'] = True
                    existing_review['is_pending'] = False
            all_reviews.extend(data['reviews'])
        
        # Sort by date descending (newest first), with pending reviews at top
        all_reviews.sort(key=lambda x: (
            not x.get('is_pending', False),  # Pending reviews first
            x.get('submitted_at', x.get('date', ''))  # Then by date
        ), reverse=True)
        
        # Ensure reviews is always a list
        data['reviews'] = all_reviews if all_reviews else []
        
        # Ensure rental_rules is always a dict
        if not data.get('rental_rules') or not isinstance(data['rental_rules'], dict):
            data['rental_rules'] = {}
        
        # Ensure price_tier has a default
        if not data.get('price_tier'):
            data['price_tier'] = 'mid'
        
        return data


class ReviewSerializer(serializers.ModelSerializer):
    property_title = serializers.CharField(source='property.title', read_only=True)
    
    class Meta:
        model = Review
        fields = [
            'id',
            'property',
            'property_title',
            'name',
            'rating',
            'comment',
            'submitted_at',
            'approved_at',
            'is_approved',
        ]
        read_only_fields = ['submitted_at', 'approved_at', 'is_approved']


class PaymentRequestSerializer(serializers.ModelSerializer):
    property_title = serializers.CharField(source='property.title', read_only=True)
    property_id = serializers.IntegerField(source='property.id', read_only=True)
    
    class Meta:
        model = PaymentRequest
        fields = [
            'id',
            'property',
            'property_id',
            'property_title',
            'request_type',
            'user_name',
            'user_email',
            'user_phone',
            'property_document',
            'id_proof',
            'selfie',
            'message',
            'status',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['status', 'created_at', 'updated_at']


class ChatMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatMessage
        fields = ['id', 'user_id', 'session_id', 'role', 'content', 'created_at']
        read_only_fields = ['id', 'created_at']


class UserProfileSerializer(serializers.ModelSerializer):
    role_display = serializers.CharField(source='get_role_display', read_only=True)
    
    class Meta:
        model = UserProfile
        fields = ['id', 'user_id', 'role', 'role_display', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class PropertyCreateSerializer(serializers.ModelSerializer):
    """For sellers to create a property; created_by is set in the view."""
    class Meta:
        model = Property
        fields = [
            "title", "property_type", "bhk", "square_feet", "capacity", "area",
            "is_rental", "rental_type", "monthly_rent", "nearby_places", "price", "price_tier",
            "description", "images", "pricing_options", "rental_rules",
        ]
        extra_kwargs = {
            "images": {"required": False, "default": list},
            "pricing_options": {"required": False, "default": dict},
            "nearby_places": {"required": False, "default": list},
            "rental_rules": {"required": False, "default": dict},
            "price": {"required": False, "allow_null": True},
            "monthly_rent": {"required": False, "allow_null": True},
            "price_tier": {"required": False, "default": "mid"},
        }


class BuyRequestSerializer(serializers.ModelSerializer):
    property_title = serializers.CharField(source='property.title', read_only=True)
    property_id = serializers.IntegerField(source='property.id', read_only=True)

    class Meta:
        model = BuyRequest
        fields = [
            'id', 'property', 'property_id', 'property_title',
            'buyer_name', 'buyer_email', 'buyer_phone', 'message',
            'status', 'created_at', 'updated_at',
        ]
        read_only_fields = ['status', 'created_at', 'updated_at']


class BuyerPropertyPhotoSerializer(serializers.ModelSerializer):
    uploaded_by_username = serializers.CharField(source="uploaded_by.username", read_only=True)

    class Meta:
        model = BuyerPropertyPhoto
        fields = ["id", "property", "image", "caption", "uploaded_by_username", "uploaded_at"]
        read_only_fields = ["uploaded_at"]
