from django.db import models


class Contact(models.Model):
    first_name = models.CharField(max_length=120, blank=False, null=False)
    last_name = models.CharField(max_length=120, blank=True, null=True)
    email = models.EmailField(max_length=150,  blank=True, null=True, unique=True)
    phone = models.IntegerField(max_length=11)
    
    def __str__(self):
        return self.first_name + ' ' + self.phone