from typing import Any, Optional
from django.db import models
from django.contrib.auth.models import AbstractUser, UserManager


class AccountManager(UserManager['Account']):
    def create_user(self, email:str, password: Optional[str]=None , **extra_fields:Any) -> 'Account':
        if not email:
            raise ValueError('An email address is required')
        
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user
    
    def create_superuser(self, email:str, password: Optional[str] = None, **extra_fields:Any) -> 'Account':
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_active', True)
        extra_fields.setdefault('is_superuser', True)
        
        if extra_fields.get('is_staff') is not True:
            raise ValueError('SuperUser must have is_staff = True')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('SuperUser must have is_superuser = True')
        
        return self.create_user(email, password, **extra_fields)


class Account(AbstractUser):
    username = None
    first_name = models.CharField(max_length=50)
    last_name = models.CharField(max_length=50)
    email = models.EmailField(max_length=200, unique=True)
    phone = models.CharField(max_length=25)

    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['first_name', 'phone']
    
    objects = AccountManager()
    
    def __str__(self) -> str:
        return f'{self.first_name} | {self.email}'





  