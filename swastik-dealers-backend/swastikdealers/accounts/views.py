from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.authtoken.models import Token
from rest_framework.authentication import TokenAuthentication
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.contrib.auth import authenticate
from django.conf import settings as django_settings
from django.utils import timezone
from django.core.mail import send_mail
from .serializers import SignUpSerializer, LoginSerializer, UserSerializer, PublicUserProfileSerializer
from .models import CustomUser, EmailOTP, generate_otp

class SignUpAPIView(APIView):
    """User registration endpoint"""
    permission_classes = [AllowAny]
    parser_classes = [JSONParser]

    def post(self, request):
        try:
            data = request.data
            if not isinstance(data, dict):
                data = dict(data) if data else {}
            serializer = SignUpSerializer(data=data)
            if serializer.is_valid():
                user = serializer.save()
                # Create auth token
                token, created = Token.objects.get_or_create(user=user)
                # Serialize user data
                user_data = UserSerializer(user).data
                return Response({
                    'message': 'User created successfully',
                    'user': user_data,
                    'token': token.key
                }, status=status.HTTP_201_CREATED)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            import traceback
            traceback.print_exc()
            return Response({
                'error': str(e),
                'detail': 'An error occurred while creating the user. Please check server logs.'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class LoginAPIView(APIView):
    """User login endpoint"""
    permission_classes = [AllowAny]  # Allow anyone to login
    
    def post(self, request):
        try:
            serializer = LoginSerializer(data=request.data)
            if serializer.is_valid():
                user = serializer.validated_data['user']
                # Create or get auth token
                token, created = Token.objects.get_or_create(user=user)
                # Serialize user data
                user_data = UserSerializer(user).data
                return Response({
                    'message': 'Login successful',
                    'user': user_data,
                    'token': token.key
                }, status=status.HTTP_200_OK)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            import traceback
            traceback.print_exc()
            return Response({
                'error': str(e),
                'detail': 'An error occurred during login. Please check server logs.'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class LogoutAPIView(APIView):
    """User logout endpoint"""
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        try:
            # Delete the token
            request.user.auth_token.delete()
            return Response({'message': 'Logout successful'}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

class UserProfileAPIView(APIView):
    """Get/update current user profile (including profile_pic upload)"""
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def patch(self, request):
        return self.put(request)

class CheckAuthAPIView(APIView):
    """Check if user is authenticated"""
    authentication_classes = [TokenAuthentication]
    permission_classes = []  # Allow unauthenticated access
    
    def get(self, request):
        try:
            # Try to authenticate with token
            if request.user.is_authenticated:
                serializer = UserSerializer(request.user)
                return Response({
                    'authenticated': True,
                    'user': serializer.data
                }, status=status.HTTP_200_OK)
        except Exception as e:
            # If authentication fails, just return unauthenticated
            pass
        
        return Response({
            'authenticated': False
        }, status=status.HTTP_200_OK)


class PublicProfileAPIView(APIView):
    """Public user profile - username, email, phone, profile_pic, role, badges. All roles can see."""
    permission_classes = [AllowAny]

    def get(self, request, user_id):
        try:
            user = CustomUser.objects.get(id=user_id, is_active=True)
            serializer = PublicUserProfileSerializer(user, context={'request': request})
            return Response(serializer.data, status=status.HTTP_200_OK)
        except CustomUser.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)


class SendOTPAPIView(APIView):
    """Send OTP to user's registered email (requires auth)"""
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        if not user.email:
            return Response(
                {'error': 'No email registered for this account.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        otp_code = generate_otp(6)
        expires_at = timezone.now() + timezone.timedelta(minutes=10)
        EmailOTP.objects.create(user=user, otp=otp_code, expires_at=expires_at)
        from_email = getattr(django_settings, 'DEFAULT_FROM_EMAIL', 'noreply@swastikdealers.com')
        try:
            send_mail(
                subject='Your Swastik verification code',
                message=f'Your OTP for email verification is: {otp_code}. Valid for 10 minutes.',
                from_email=from_email,
                recipient_list=[user.email],
                fail_silently=False,
            )
        except Exception as e:
            return Response(
                {'error': 'Failed to send OTP. Please try again.'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        return Response(
            {'message': 'OTP sent to your registered email.'},
            status=status.HTTP_200_OK
        )


class VerifyOTPAPIView(APIView):
    """Verify OTP and mark email as verified"""
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        otp = request.data.get('otp', '').strip()
        if not otp:
            return Response(
                {'error': 'OTP is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        user = request.user
        record = (
            EmailOTP.objects.filter(user=user, otp=otp)
            .order_by('-created_at')
            .first()
        )
        if not record:
            return Response(
                {'error': 'Invalid OTP.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        if not record.is_valid():
            return Response(
                {'error': 'OTP expired or already used.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        record.is_used = True
        record.save()
        user.is_email_verified = True
        user.save(update_fields=['is_email_verified'])
        serializer = UserSerializer(user)
        return Response({
            'message': 'Email verified successfully.',
            'user': serializer.data
        }, status=status.HTTP_200_OK)


class ForgotPasswordRequestAPIView(APIView):
    """Request OTP to reset password - send OTP to email (no auth required)"""
    permission_classes = [AllowAny]

    def post(self, request):
        try:
            email = (request.data.get('email') or '').strip().lower()
            if not email:
                return Response(
                    {'error': 'Email is required.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            user = CustomUser.objects.filter(email__iexact=email, is_active=True).first()
            if not user:
                return Response(
                    {'message': 'If an account exists with this email, you will receive a reset code.'},
                    status=status.HTTP_200_OK
                )
            # Ensure user has a valid email to send to
            recipient_email = (getattr(user, 'email', None) or '').strip()
            if not recipient_email:
                return Response(
                    {'message': 'If an account exists with this email, you will receive a reset code.'},
                    status=status.HTTP_200_OK
                )
            otp_code = generate_otp(6)
            expires_at = timezone.now() + timezone.timedelta(minutes=15)
            EmailOTP.objects.create(user=user, otp=otp_code, expires_at=expires_at)
            from_email = getattr(django_settings, 'DEFAULT_FROM_EMAIL', 'noreply@swastikdealers.com')
            send_mail(
                subject='Swastik Dealers - Password reset code',
                message=f'Your password reset code is: {otp_code}. Valid for 15 minutes. Do not share this code.',
                from_email=from_email,
                recipient_list=[recipient_email],
                fail_silently=False,
            )
        except Exception as e:
            import traceback
            traceback.print_exc()
            # Always return 200 with generic message so we don't leak account existence
            return Response(
                {'message': 'If an account exists with this email, you will receive a reset code.'},
                status=status.HTTP_200_OK
            )
        return Response(
            {'message': 'If an account exists with this email, you will receive a reset code.'},
            status=status.HTTP_200_OK
        )


class ForgotPasswordResetAPIView(APIView):
    """Reset password with OTP (no auth required)"""
    permission_classes = [AllowAny]

    def post(self, request):
        email = (request.data.get('email') or '').strip().lower()
        otp = (request.data.get('otp') or '').strip()
        new_password = request.data.get('new_password')
        if not email or not otp or not new_password:
            return Response(
                {'error': 'Email, OTP and new password are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        if len(new_password) < 8:
            return Response(
                {'error': 'Password must be at least 8 characters.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        user = CustomUser.objects.filter(email__iexact=email, is_active=True).first()
        if not user:
            return Response(
                {'error': 'Invalid or expired reset request.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        record = (
            EmailOTP.objects.filter(user=user, otp=otp)
            .order_by('-created_at')
            .first()
        )
        if not record or not record.is_valid():
            return Response(
                {'error': 'Invalid or expired OTP. Please request a new code.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        record.is_used = True
        record.save()
        user.set_password(new_password)
        user.save(update_fields=['password'])
        return Response(
            {'message': 'Password reset successfully. You can now log in.'},
            status=status.HTTP_200_OK
        )
