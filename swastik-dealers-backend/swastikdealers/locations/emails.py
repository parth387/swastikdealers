"""
Swastik Dealers - branded emails for buy request and approval.
Uses HTML with Swastik branding, terms mention, and marketing.
"""
from django.core.mail import EmailMultiAlternatives
from django.conf import settings

DEFAULT_FROM = getattr(settings, 'DEFAULT_FROM_EMAIL', 'noreply@swastikdealers.com')

SWASTIK_HTML_HEADER = """
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: linear-gradient(135deg, #7a1f1f 0%, #5a1515 100%); color: white; padding: 24px; text-align: center; border-radius: 12px 12px 0 0;">
    <h1 style="margin: 0; font-size: 24px;">Swastik Dealers</h1>
    <p style="margin: 8px 0 0 0; opacity: 0.9;">Your trusted property partner</p>
  </div>
  <div style="background: #fdf8f6; padding: 24px; border: 1px solid #e8d5ce; border-top: none; border-radius: 0 0 12px 12px;">
"""

SWASTIK_HTML_FOOTER = """
    <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 24px 0;">
    <p style="font-size: 12px; color: #666;">
      This email is sent by Swastik Dealers. By using our platform you agree to our 
      <a href="/terms" style="color: #7a1f1f;">Terms & Conditions</a>. 
      For support, contact us through our website.
    </p>
    <p style="font-size: 11px; color: #999;">&copy; Swastik Dealers. All rights reserved.</p>
  </div>
</div>
"""


def send_buy_request_to_seller(property_obj, buyer_name, buyer_email, buyer_phone, message):
    """Send email to seller when a buyer requests to buy a property."""
    seller = getattr(property_obj, 'created_by', None)
    if not seller or not getattr(seller, 'email', None):
        return False
    seller_email = (seller.email or '').strip()
    if not seller_email:
        return False
    subject = f'Swastik Dealers – Buy request for your property: {property_obj.title}'
    body_text = (
        f'A buyer has requested to buy your property listed on Swastik Dealers.\n\n'
        f'Property: {property_obj.title}\n'
        f'Buyer Name: {buyer_name}\n'
        f'Buyer Email: {buyer_email}\n'
        f'Buyer Phone: {buyer_phone}\n\n'
        f'Message: {message or "(No message)"}\n\n'
        f'Please log in to Swastik Dealers to approve or reject this request.'
    )
    body_html = (
        SWASTIK_HTML_HEADER
        + f"""
    <h2 style="color: #7a1f1f;">New buy request for your property</h2>
    <p><strong>Property:</strong> {property_obj.title}</p>
    <p><strong>Buyer name:</strong> {buyer_name}</p>
    <p><strong>Buyer email:</strong> {buyer_email}</p>
    <p><strong>Buyer phone:</strong> {buyer_phone}</p>
    <p><strong>Message:</strong></p>
    <p style="background: #fff; padding: 12px; border-radius: 8px;">{message or '(No message)'}</p>
    <p>Please log in to <strong>Swastik Dealers</strong> to approve or reject this request.</p>
"""
        + SWASTIK_HTML_FOOTER
    )
    try:
        msg = EmailMultiAlternatives(
            subject=subject,
            body=body_text,
            from_email=DEFAULT_FROM,
            to=[seller_email],
        )
        msg.attach_alternative(body_html, 'text/html')
        msg.send()
        return True
    except Exception:
        return False


def send_buy_request_approved_to_buyer(buyer_email, buyer_name, property_title, seller_name=None):
    """Send email to buyer when seller approves their buy request."""
    subject = f'Swastik Dealers – Your buy request approved: {property_title}'
    body_text = (
        f'Hi {buyer_name},\n\n'
        f'Your request to buy the property "{property_title}" has been approved by the seller.'
        f'{f" Seller: {seller_name}." if seller_name else ""}\n\n'
        f'Please log in to Swastik Dealers to proceed with the next steps.'
    )
    body_html = (
        SWASTIK_HTML_HEADER
        + f"""
    <h2 style="color: #7a1f1f;">Your buy request has been approved</h2>
    <p>Hi {buyer_name},</p>
    <p>Your request to buy the property <strong>{property_title}</strong> has been approved by the seller.</p>
    {f'<p><strong>Seller:</strong> {seller_name}</p>' if seller_name else ''}
    <p>Please log in to <strong>Swastik Dealers</strong> to proceed with the next steps.</p>
"""
        + SWASTIK_HTML_FOOTER
    )
    try:
        msg = EmailMultiAlternatives(
            subject=subject,
            body=body_text,
            from_email=DEFAULT_FROM,
            to=[buyer_email],
        )
        msg.attach_alternative(body_html, 'text/html')
        msg.send()
        return True
    except Exception:
        return False
