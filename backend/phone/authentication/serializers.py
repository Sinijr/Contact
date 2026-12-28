from rest_framework import serializers
from django.contrib.auth import get_user_model, authenticate
from core import validators

Account = get_user_model()


class AccountRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True, required=True, style={"input_type": "password"}
    )

    class Meta:
        model = Account
        fields = [
            "id",
            "first_name",
            "last_name",
            "email",
            "phone",
            "password",
            "is_email_verified",
        ]
        read_only_fields = ["id", "is_email_verified"]

    def create(self, validated_data):
        password = validated_data.pop("password")
        return Account.objects.create_user(password=password, **validated_data)

    def validate_email(self, value):
        return validators.validate_real_email(value, check_deliverability=True)


class AccountDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = Account
        fields = [
            "id",
            "first_name",
            "last_name",
            "email",
            "phone",
            "is_email_verified",
            "date_joined",
        ]
        read_only_fields = ["id", "email", "is_email_verified", "date_joined"]


class CustomAuthSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(
        style={"input_type": "password"},
        trim_whitespace=False,
        write_only=True,
    )

    def validate(self, attrs):
        email = attrs.get("email")
        password = attrs.get("password")

        if email and password:
            user = authenticate(
                request=self.context.get("request"),
                email=email,
                password=password,
            )
            if not user:
                raise serializers.ValidationError(
                    "Invalid email or password.", code="authorization"
                )
        else:
            raise serializers.ValidationError(
                "Fill in all fields.", code="authorization"
            )

        attrs["user"] = user
        return attrs


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True)

    def validate_old_password(self, value):
        user = self.context["request"].user

        if not user.check_password(value):
            raise serializers.ValidationError(
                "Your old password was entered incorrectly."
            )

        return value


class VerifyEmailOTPSerializer(serializers.Serializer):
    code = serializers.CharField(
        min_length=6,
        max_length=6,
        required=True,
        trim_whitespace=True,
    )

    def validate_code(self, value):
        if not value.isdigit():
            raise serializers.ValidationError(
                "Verification code must be exactly 6 digits."
            )
        return value
