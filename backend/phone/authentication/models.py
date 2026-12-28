from typing import Any, Optional
from django.db import models
from django.contrib.auth.models import AbstractUser, UserManager
from phonenumber_field.modelfields import PhoneNumberField


class AccountManager(UserManager["Account"]):
    def create_user(self, email: str, password: Optional[str] = None, **extra_fields: Any) -> "Account":
        if not email:
            raise ValueError("An email address is required")

        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(
        self, email: str, password: Optional[str] = None, **extra_fields: Any
    ) -> "Account":
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_active", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_email_verified", True)

        if extra_fields.get("is_staff") is not True:
            raise ValueError("SuperUser must have is_staff = True")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("SuperUser must have is_superuser = True")

        return self.create_user(email, password, **extra_fields)


class Account(AbstractUser):
    username = None
    first_name = models.CharField(max_length=50)
    last_name = models.CharField(max_length=50)
    email = models.EmailField(max_length=200, unique=True)
    phone = PhoneNumberField()
    is_email_verified = models.BooleanField(default=False)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["first_name", "phone"]

    objects = AccountManager()

    def __str__(self) -> str:
        return f"{self.first_name} | {self.email}"


class EmailOTP(models.Model):
    account = models.OneToOneField(Account, on_delete=models.CASCADE, related_name="email_otp",)
    code_hash = models.CharField(max_length=128)
    expires_at = models.DateTimeField()
    attempts = models.PositiveSmallIntegerField(default=0)
    last_sent_at = models.DateTimeField(auto_now=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return f"OTP for {self.account.email}"