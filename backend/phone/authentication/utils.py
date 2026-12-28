import secrets
from datetime import timedelta
from django.conf import settings
from django.contrib.auth.hashers import make_password
from django.core.mail import send_mail
from django.utils import timezone
from .models import EmailOTP


def generate_otp_code() -> str:
    """Return a cryptographically secure 6-digit OTP string (preserves leading zeros)."""
    return f"{secrets.randbelow(1_000_000):06d}"


def send_email_otp(user) -> None:
    """Generate, email, and store a hashed 6-digit verification OTP for the user."""
    code = generate_otp_code()
    expiry_minutes = getattr(settings, "OTP_EXPIRY_MINUTES", 10)
    expires_at = timezone.now() + timedelta(minutes=expiry_minutes)

    subject = "Verify your email address"
    message = (
        f"Hi {user.first_name},\n\n"
        f"Your verification code is: {code}\n\n"
        f"This code expires in {expiry_minutes} minutes. "
        f"If you did not create an account, you can ignore this email."
    )

    # Send before saving so an SMTP failure doesn't overwrite an active OTP
    # or lock the user into the resend cooldown.
    send_mail(
        subject=subject,
        message=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        fail_silently=False,
    )

    EmailOTP.objects.update_or_create(
        account=user,
        defaults={
            "code_hash": make_password(code),
            "expires_at": expires_at,
            "attempts": 0,
        },
    )

    if settings.DEBUG:
        print(f"\n[DEV OTP] {user.email} -> {code} (expires in {expiry_minutes} min)\n")