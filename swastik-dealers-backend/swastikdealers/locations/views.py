from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.authentication import TokenAuthentication
from rest_framework.permissions import IsAuthenticated
from datetime import datetime, timedelta
from django.utils import timezone

from django.db import models
from .models import State, City, Area, NeighbourhoodStory, Property, Review, PaymentRequest, BuyRequest, ChatMessage, UserProfile, BuyerPropertyPhoto
from .serializers import (
    StateSerializer,
    CitySerializer,
    AreaSerializer,
    NeighbourhoodStorySerializer,
    PropertySerializer,
    PropertyCreateSerializer,
    ReviewSerializer,
    PaymentRequestSerializer,
    ChatMessageSerializer,
    UserProfileSerializer,
    BuyerPropertyPhotoSerializer,
    BuyRequestSerializer,
)


class StateListAPIView(APIView):
    def get(self, request):
        states = State.objects.all().order_by("name")
        serializer = StateSerializer(states, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class CityByStateAPIView(APIView):
    def get(self, request, state_id):
        cities = City.objects.filter(state_id=state_id).order_by("name")
        serializer = CitySerializer(cities, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class AreaByCityAPIView(APIView):
    def get(self, request, city_id):
        areas = Area.objects.filter(city_id=city_id).order_by("name")
        serializer = AreaSerializer(areas, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class NeighbourhoodStoryAPIView(APIView):
    permission_classes = []  # Allow unauthenticated access for public stories
    
    def get(self, request):
        city = request.GET.get("city")
        lifestyle = request.GET.get("lifestyle")
        search = request.GET.get("search")

        stories = NeighbourhoodStory.objects.filter(is_active=True)

        if city:
            stories = stories.filter(area__city__name__icontains=city)

        if lifestyle:
            stories = stories.filter(lifestyle_tags__icontains=lifestyle)

        if search:
            stories = stories.filter(title__icontains=search)

        serializer = NeighbourhoodStorySerializer(stories, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class PropertyListAPIView(APIView):
    def get(self, request):
        try:
            area_id = request.GET.get("area_id")
            area_name = request.GET.get("area")
            city = request.GET.get("city")
            state = request.GET.get("state")
            bhk = request.GET.get("bhk")
            property_type = request.GET.get("property_type")
            is_rental = request.GET.get("is_rental")
            rental_type = request.GET.get("rental_type")
            price_tier = request.GET.get("price_tier")

            properties = Property.objects.filter(is_available=True).select_related('area__city__state')

            if area_id:
                properties = properties.filter(area_id=area_id)
            
            if area_name:
                properties = properties.filter(area__name__icontains=area_name)

            if city:
                properties = properties.filter(area__city__name__icontains=city)

            if state:
                properties = properties.filter(area__city__state__name__icontains=state)

            if bhk:
                properties = properties.filter(bhk=bhk)

            if property_type:
                properties = properties.filter(property_type=property_type)
            
            # Rental filters
            if is_rental is not None:
                is_rental_bool = is_rental.lower() in ('true', '1', 'yes')
                properties = properties.filter(is_rental=is_rental_bool)
            
            if rental_type:
                properties = properties.filter(rental_type=rental_type)

            if price_tier:
                properties = properties.filter(price_tier=price_tier)
            
            # Exclude unisex rental type (not available)
            properties = properties.exclude(rental_type='unisex')

            serializer = PropertySerializer(properties, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            import traceback
            traceback.print_exc()
            return Response(
                {"error": str(e), "detail": "An error occurred while fetching properties"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class PropertyDetailAPIView(APIView):
    def get(self, request, property_id):
        try:
            property_obj = Property.objects.select_related('area__city__state', 'created_by').prefetch_related('buyer_photos').get(id=property_id, is_available=True)
            serializer = PropertySerializer(property_obj, context={'request': request})
            data = serializer.data
            # Include buyer-uploaded photos
            data["buyer_photos"] = BuyerPropertyPhotoSerializer(property_obj.buyer_photos.all()[:50], many=True).data
            return Response(data, status=status.HTTP_200_OK)
        except Property.DoesNotExist:
            return Response(
                {"error": "Property not found"},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            import traceback
            traceback.print_exc()
            return Response(
                {"error": str(e), "detail": "An error occurred while fetching property"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class SubmitReviewAPIView(APIView):
    """Submit a new review for a property"""
    
    def post(self, request, property_id):
        try:
            property_obj = Property.objects.get(id=property_id, is_available=True)
            
            name = request.data.get('name')
            rating = request.data.get('rating')
            comment = request.data.get('comment')
            
            if not name or not rating or not comment:
                return Response(
                    {"error": "Name, rating, and comment are required"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            try:
                rating = float(rating)
                if rating < 0 or rating > 5:
                    return Response(
                        {"error": "Rating must be between 0 and 5"},
                        status=status.HTTP_400_BAD_REQUEST
                    )
            except (ValueError, TypeError):
                return Response(
                    {"error": "Invalid rating format"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Create pending review
            review = Review.objects.create(
                property=property_obj,
                name=name,
                rating=rating,
                comment=comment
            )
            
            serializer = ReviewSerializer(review)
            return Response(
                {
                    "message": "Review submitted successfully. It will be approved after review.",
                    "review": serializer.data
                },
                status=status.HTTP_201_CREATED
            )
            
        except Property.DoesNotExist:
            return Response(
                {"error": "Property not found"},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            import traceback
            traceback.print_exc()
            return Response(
                {"error": str(e), "detail": "An error occurred while submitting review"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class PropertyCreateAPIView(APIView):
    """Sellers only: create a new property listing."""
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if getattr(request.user, "role", None) != "seller":
            return Response(
                {"error": "Only sellers can upload properties. Your role does not have access."},
                status=status.HTTP_403_FORBIDDEN,
            )
        serializer = PropertyCreateSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(created_by=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class BuyerPropertyPhotoListCreateAPIView(APIView):
    """List buyer photos for a property; buyers can upload photos (e.g. for property they bought)."""
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def get(self, request, property_id):
        try:
            Property.objects.get(id=property_id, is_available=True)
        except Property.DoesNotExist:
            return Response({"error": "Property not found"}, status=status.HTTP_404_NOT_FOUND)
        photos = BuyerPropertyPhoto.objects.filter(property_id=property_id).select_related("uploaded_by").order_by("-uploaded_at")
        serializer = BuyerPropertyPhotoSerializer(photos, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request, property_id):
        if getattr(request.user, "role", None) != "buyer":
            return Response(
                {"error": "Only buyers can upload photos for properties they bought. Your role does not have access."},
                status=status.HTTP_403_FORBIDDEN,
            )
        try:
            property_obj = Property.objects.get(id=property_id, is_available=True)
        except Property.DoesNotExist:
            return Response({"error": "Property not found"}, status=status.HTTP_404_NOT_FOUND)
        image = request.FILES.get("image")
        if not image:
            return Response({"error": "image file is required"}, status=status.HTTP_400_BAD_REQUEST)
        photo = BuyerPropertyPhoto.objects.create(
            property=property_obj,
            uploaded_by=request.user,
            image=image,
            caption=request.data.get("caption", ""),
        )
        serializer = BuyerPropertyPhotoSerializer(photo)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class SubmitPaymentRequestAPIView(APIView):
    """Submit a payment request with documents. Only buyers and sellers can use payment options."""
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request, property_id):
        user_role = getattr(request.user, "role", None)
        if user_role not in ("buyer", "seller"):
            return Response(
                {"error": "Payment options are available only for Buyers and Sellers. Your role does not have access."},
                status=status.HTTP_403_FORBIDDEN,
            )
        try:
            property_obj = Property.objects.get(id=property_id, is_available=True)
            
            request_type = request.data.get('request_type')
            user_name = request.data.get('user_name')
            user_email = request.data.get('user_email')
            user_phone = request.data.get('user_phone')
            message = request.data.get('message', '')
            
            if not request_type or not user_name or not user_email or not user_phone:
                return Response(
                    {"error": "Request type, name, email, and phone are required"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            if request_type not in ['seller', 'buyer']:
                return Response(
                    {"error": "Request type must be 'seller' or 'buyer'"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Validate documents based on request type
            if request_type == 'seller':
                property_document = request.FILES.get('property_document')
                if not property_document:
                    return Response(
                        {"error": "Property document is required for sellers"},
                        status=status.HTTP_400_BAD_REQUEST
                    )
            elif request_type == 'buyer':
                id_proof = request.FILES.get('id_proof')
                selfie = request.FILES.get('selfie')
                if not id_proof or not selfie:
                    return Response(
                        {"error": "ID proof and selfie are required for buyers"},
                        status=status.HTTP_400_BAD_REQUEST
                    )
            
            # Create payment request
            payment_request = PaymentRequest.objects.create(
                property=property_obj,
                request_type=request_type,
                user_name=user_name,
                user_email=user_email,
                user_phone=user_phone,
                property_document=request.FILES.get('property_document'),
                id_proof=request.FILES.get('id_proof'),
                selfie=request.FILES.get('selfie'),
                message=message,
                status='pending'
            )
            
            serializer = PaymentRequestSerializer(payment_request)
            return Response(
                {
                    "message": "Payment request submitted successfully. Our team will review your documents.",
                    "request": serializer.data
                },
                status=status.HTTP_201_CREATED
            )
            
        except Property.DoesNotExist:
            return Response(
                {"error": "Property not found"},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            import traceback
            traceback.print_exc()
            return Response(
                {"error": str(e), "detail": "An error occurred while submitting payment request"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class RequestBuyAPIView(APIView):
    """Buyer only: send buy request to seller; email sent to seller with buyer info (Swastik branded)."""
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request, property_id):
        if getattr(request.user, "role", None) != "buyer":
            return Response(
                {"error": "Only buyers can request to buy a property. Visitors can only view properties."},
                status=status.HTTP_403_FORBIDDEN,
            )
        try:
            property_obj = Property.objects.select_related("created_by").get(id=property_id, is_available=True)
        except Property.DoesNotExist:
            return Response({"error": "Property not found"}, status=status.HTTP_404_NOT_FOUND)
        buyer_name = (request.data.get("buyer_name") or "").strip()
        if not buyer_name:
            buyer_name = f"{getattr(request.user, 'first_name', '') or ''} {getattr(request.user, 'last_name', '') or ''}".strip() or request.user.username
        buyer_email = (request.data.get("buyer_email") or "").strip() or (getattr(request.user, "email", None) or "")
        buyer_phone = (request.data.get("buyer_phone") or "").strip() or (getattr(request.user, "phone_number", None) or "")
        message = (request.data.get("message") or "").strip()
        if not buyer_email:
            return Response({"error": "Buyer email is required."}, status=status.HTTP_400_BAD_REQUEST)
        if not buyer_phone:
            return Response({"error": "Buyer phone is required."}, status=status.HTTP_400_BAD_REQUEST)
        buy_request = BuyRequest.objects.create(
            property=property_obj,
            buyer=request.user,
            buyer_name=buyer_name,
            buyer_email=buyer_email,
            buyer_phone=buyer_phone,
            message=message,
            status="pending",
        )
        from .emails import send_buy_request_to_seller
        try:
            send_buy_request_to_seller(property_obj, buyer_name, buyer_email, buyer_phone, message)
        except Exception:
            pass
        serializer = BuyRequestSerializer(buy_request)
        return Response(
            {"message": "Your buy request has been sent to the seller. You will receive an email when they respond.", "request": serializer.data},
            status=status.HTTP_201_CREATED,
        )


class ApproveBuyRequestAPIView(APIView):
    """Seller only: approve a buy request; email sent to buyer (Swastik branded)."""
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request, request_id):
        if getattr(request.user, "role", None) != "seller":
            return Response(
                {"error": "Only the seller of this property can approve buy requests."},
                status=status.HTTP_403_FORBIDDEN,
            )
        try:
            buy_request = BuyRequest.objects.select_related("property", "property__created_by").get(id=request_id)
        except BuyRequest.DoesNotExist:
            return Response({"error": "Buy request not found."}, status=status.HTTP_404_NOT_FOUND)
        if buy_request.property.created_by_id != request.user.id:
            return Response({"error": "You can only approve buy requests for your own properties."}, status=status.HTTP_403_FORBIDDEN)
        if buy_request.status != "pending":
            return Response({"error": "This request has already been processed."}, status=status.HTTP_400_BAD_REQUEST)
        buy_request.status = "approved"
        buy_request.save(update_fields=["status", "updated_at"])
        seller_name = f"{getattr(request.user, 'first_name', '') or ''} {getattr(request.user, 'last_name', '') or ''}".strip() or request.user.username
        from .emails import send_buy_request_approved_to_buyer
        try:
            send_buy_request_approved_to_buyer(
                buy_request.buyer_email,
                buy_request.buyer_name,
                buy_request.property.title,
                seller_name=seller_name,
            )
        except Exception:
            pass
        serializer = BuyRequestSerializer(buy_request)
        return Response({"message": "Buy request approved. The buyer has been notified by email.", "request": serializer.data}, status=status.HTTP_200_OK)


class ChatMessageAPIView(APIView):
    """Save and retrieve chat messages. Only buyer, seller, agent can use chat; visitor cannot."""
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAuthenticated]

    def _allow_chat(self, request):
        role = getattr(request.user, "role", None)
        return role in ("buyer", "seller", "agent")

    def get(self, request):
        if not self._allow_chat(request):
            return Response(
                {"error": "Chat is available only for Buyers, Sellers, and Agents. Visitors can only view properties."},
                status=status.HTTP_403_FORBIDDEN,
            )
        """Retrieve all messages for a user"""
        user_id = request.GET.get('user_id') or request.GET.get('session_id')
        
        if not user_id:
            return Response(
                {"error": "user_id or session_id is required"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Try user_id first, then fallback to session_id for backward compatibility
        messages = ChatMessage.objects.filter(
            models.Q(user_id=user_id) | models.Q(session_id=user_id)
        ).order_by('created_at')
        serializer = ChatMessageSerializer(messages, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    def post(self, request):
        """Save a new chat message"""
        if not self._allow_chat(request):
            return Response(
                {"error": "Chat is available only for Buyers, Sellers, and Agents. Visitors can only view properties."},
                status=status.HTTP_403_FORBIDDEN,
            )
        user_id = request.data.get('user_id') or request.data.get('session_id')
        role = request.data.get('role')
        content = request.data.get('content')
        
        if not user_id or not role or not content:
            return Response(
                {"error": "user_id (or session_id), role, and content are required"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if role not in ['user', 'assistant']:
            return Response(
                {"error": "role must be 'user' or 'assistant'"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        message = ChatMessage.objects.create(
            user_id=user_id,
            session_id=user_id if not request.data.get('session_id') else request.data.get('session_id'),
            role=role,
            content=content
        )
        
        serializer = ChatMessageSerializer(message)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class UserRoleAPIView(APIView):
    """Save and retrieve user role"""
    
    def get(self, request):
        """Retrieve user role"""
        user_id = request.GET.get('user_id')
        
        if not user_id:
            return Response(
                {"error": "user_id is required"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            user_profile = UserProfile.objects.get(user_id=user_id)
            serializer = UserProfileSerializer(user_profile)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except UserProfile.DoesNotExist:
            return Response(
                {"error": "User profile not found"},
                status=status.HTTP_404_NOT_FOUND
            )
    
    def post(self, request):
        """Save or update user role"""
        user_id = request.data.get('user_id')
        role = request.data.get('role')
        
        if not user_id or not role:
            return Response(
                {"error": "user_id and role are required"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if role not in ['buyer', 'seller', 'tenant']:
            return Response(
                {"error": "role must be 'buyer', 'seller', or 'tenant'"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create or update user profile
        user_profile, created = UserProfile.objects.update_or_create(
            user_id=user_id,
            defaults={'role': role}
        )
        
        serializer = UserProfileSerializer(user_profile)
        return Response(
            {
                "message": "User role saved successfully",
                "user": serializer.data
            },
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK
        )