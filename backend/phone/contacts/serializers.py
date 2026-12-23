from rest_framework import serializers
from .models import Contact
import re


class ContactSerializer(serializers.ModelSerializer):
    class Meta:
        model = Contact
        fields = ['id', 'account', 'first_name', 'last_name', 'email', 'phone', 'date_added']
        read_only_fields = ['id', 'account', 'date_added']
        
    def validate_phone(self, value):
        if not re.match(r'^[\+0-9\-\(\)\s]+$', str(value)):
            raise serializers.ValidationError("Phone number can only contain numbers and standard symbols.")
        return value