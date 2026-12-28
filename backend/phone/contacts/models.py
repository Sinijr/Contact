from django.db import models
from phonenumber_field.modelfields import PhoneNumberField
from django.conf import settings


class Contact(models.Model):
    account = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='my_contacts')
    first_name = models.CharField(max_length=120, blank=False, null=False)
    last_name = models.CharField(max_length=120, blank=True, null=True, default='')
    email = models.EmailField(max_length=150,  blank=True, null=True, default='')
    phone = PhoneNumberField()
    date_added = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-date_added']
        constraints = [
            models.UniqueConstraint(
                fields=['account', 'phone'],
                name='unique_user_phone_contact'
            )
        ]
        
    def __str__(self):
        return f'{self.first_name} {self.phone}'
    
    @property
    def owner_details(self):
        return f'{self.account.first_name} {self.account.email}'
    