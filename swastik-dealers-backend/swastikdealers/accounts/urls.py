from django.urls import path
from .views import (
    SignUpAPIView, LoginAPIView, LogoutAPIView,
    UserProfileAPIView, CheckAuthAPIView,
    SendOTPAPIView, VerifyOTPAPIView,
    PublicProfileAPIView,
    ForgotPasswordRequestAPIView,
    ForgotPasswordResetAPIView,
)

urlpatterns = [
    path('signup/', SignUpAPIView.as_view(), name='signup'),
    path('login/', LoginAPIView.as_view(), name='login'),
    path('logout/', LogoutAPIView.as_view(), name='logout'),
    path('profile/', UserProfileAPIView.as_view(), name='profile'),
    path('profile/<int:user_id>/', PublicProfileAPIView.as_view(), name='public-profile'),
    path('check-auth/', CheckAuthAPIView.as_view(), name='check-auth'),
    path('send-otp/', SendOTPAPIView.as_view(), name='send-otp'),
    path('verify-otp/', VerifyOTPAPIView.as_view(), name='verify-otp'),
    path('forgot-password/', ForgotPasswordRequestAPIView.as_view(), name='forgot-password-request'),
    path('forgot-password/reset/', ForgotPasswordResetAPIView.as_view(), name='forgot-password-reset'),
]
