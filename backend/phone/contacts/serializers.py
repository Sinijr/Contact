from rest_framework import serializers
from .models import Contact
import re
from core import validators


class ContactSerializer(serializers.ModelSerializer):
    class Meta:
        model = Contact
        fields = ['id', 'account', 'first_name', 'last_name', 'email', 'phone', 'date_added']
        read_only_fields = ['id', 'account', 'date_added']
        
    def validate_phone(self, value):
        if not re.match(r'^[\+0-9\-\(\)\s]+$', str(value)):
            raise serializers.ValidationError("Phone number can only contain numbers and standard symbols.")
        return value
    
    def validate_email(self, value):
        if not value:
            return value
        # Set check_deliverability=True only via context on single create/edit
        check_mx = self.context.get("check_email_deliverability", False)
        return validators.validate_real_email(value, check_deliverability=check_mx)