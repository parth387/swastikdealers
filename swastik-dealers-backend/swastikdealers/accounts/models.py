from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone
import random
import string


def generate_otp(length=6):
    return ''.join(random.choices(string.digits, k=length))


class CustomUser(AbstractUser):
    """
    Custom User model with role selection
    """
    ROLE_CHOICES = [
        ('buyer', 'Buyer'),
        ('seller', 'Seller'),
        ('visitor', 'Visitor'),
        ('agent', 'Agent'),
    ]
    
    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default='visitor',
        help_text="User role: buyer, seller, visitor, or agent"
    )
    phone_number = models.CharField(max_length=15, blank=True, null=True)
    address = models.TextField(blank=True, null=True, help_text="User address")
    profile_pic = models.ImageField(
        upload_to='profile_pics/%Y/%m/',
        blank=True,
        null=True,
        help_text="Profile picture"
    )
    is_email_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'custom_user'
        verbose_name = 'User'
        verbose_name_plural = 'Users'
    
    def __str__(self):
        return f"{self.username} ({self.role})"


class EmailOTP(models.Model):
    """OTP sent to user email for verification"""
    user = models.ForeignKey(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='email_otps'
    )
    otp = models.CharField(max_length=8)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    is_used = models.BooleanField(default=False)

    class Meta:
        db_table = 'email_otp'
        ordering = ['-created_at']

    def is_valid(self):
        return not self.is_used and timezone.now() < self.expires_at
