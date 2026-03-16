from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import CustomUser

class UserSerializer(serializers.ModelSerializer):
    """Serializer for user data"""
    class Meta:
        model = CustomUser
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'role', 'phone_number', 'address', 'profile_pic', 'is_email_verified', 'date_joined']
        read_only_fields = ['id', 'date_joined', 'is_email_verified']


class PublicUserProfileSerializer(serializers.ModelSerializer):
    """Public profile: username, email, phone, profile_pic, role, badges - visible to all roles"""
    name = serializers.SerializerMethodField()
    profile_pic_url = serializers.SerializerMethodField()
    badges = serializers.SerializerMethodField()

    class Meta:
        model = CustomUser
        fields = ['id', 'username', 'email', 'phone_number', 'name', 'role', 'profile_pic_url', 'badges']

    def get_name(self, obj):
        first = (obj.first_name or '').strip()
        last = (obj.last_name or '').strip()
        return f'{first} {last}'.strip() or (obj.username or '')

    def get_profile_pic_url(self, obj):
        if not obj.profile_pic:
            return None
        request = self.context.get('request')
        if request:
            return request.build_absolute_uri(obj.profile_pic.url)
        return obj.profile_pic.url

    def get_badges(self, obj):
        from django.db.models import Avg
        from locations.models import Property
        badges = []
        try:
            listings_count = Property.objects.filter(created_by=obj, is_available=True).count()
            if listings_count >= 10:
                badges.append({'id': 'top_seller', 'label': 'Top Seller', 'icon': '🏆'})
            elif listings_count >= 5:
                badges.append({'id': 'active_seller', 'label': 'Active Seller', 'icon': '⭐'})
            elif listings_count >= 1:
                badges.append({'id': 'verified_seller', 'label': 'Verified Seller', 'icon': '✓'})
            # Avg rating from properties they listed
            avg_rating = Property.objects.filter(created_by=obj).aggregate(
                avg=Avg('star_rating')
            ).get('avg')
            if avg_rating and float(avg_rating) >= 4.5:
                badges.append({'id': 'high_rated', 'label': 'Highly Rated', 'icon': '🌟'})
        except Exception:
            pass
        return badges

class SignUpSerializer(serializers.ModelSerializer):
    """Serializer for user registration"""
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = CustomUser
        fields = ['username', 'email', 'password', 'password_confirm', 'first_name', 'last_name', 'role', 'phone_number']
        extra_kwargs = {
            'password': {'write_only': True, 'required': True},
            'password_confirm': {'write_only': True, 'required': True},
            'username': {'required': True, 'allow_blank': False},
            'email': {'required': True, 'allow_blank': False},
            'role': {'required': False},
            'first_name': {'required': False, 'allow_blank': True},
            'last_name': {'required': False, 'allow_blank': True},
            'phone_number': {'required': False, 'allow_blank': True},
        }

    def to_internal_value(self, data):
        # Normalize: empty string for phone_number -> None (model has null=True)
        if isinstance(data, dict) and data.get('phone_number') == '':
            data = {**data, 'phone_number': None}
        return super().to_internal_value(data)

    def validate(self, attrs):
        if 'password' in attrs and 'password_confirm' in attrs:
            if attrs['password'] != attrs['password_confirm']:
                raise serializers.ValidationError({"password_confirm": "Passwords do not match."})
        return attrs
    
    def create(self, validated_data):
        validated_data.pop('password_confirm')
        password = validated_data.pop('password')
        user = CustomUser.objects.create_user(**validated_data)
        user.set_password(password)
        user.save()
        return user

class LoginSerializer(serializers.Serializer):
    """Serializer for user login"""
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)
    
    def validate(self, attrs):
        username = attrs.get('username')
        password = attrs.get('password')
        
        if username and password:
            user = authenticate(username=username, password=password)
            if not user:
                raise serializers.ValidationError('Invalid username or password.')
            if not user.is_active:
                raise serializers.ValidationError('User account is disabled.')
            attrs['user'] = user
        else:
            raise serializers.ValidationError('Must include "username" and "password".')
        return attrs
