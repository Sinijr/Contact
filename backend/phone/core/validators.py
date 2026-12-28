from email_validator import EmailNotValidError, validate_email
from rest_framework import serializers


def validate_real_email(value: str, check_deliverability: bool = True) -> str:
    try:
        info = validate_email(value, check_deliverability=check_deliverability)
        return info.normalized
    except EmailNotValidError as exc:
        raise serializers.ValidationError(str(exc))
