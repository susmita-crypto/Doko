from django.contrib.auth import password_validation
from django.core.exceptions import ValidationError
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "email", "full_name"]


def session_for(user):
    """What the website needs after login or registration."""
    refresh = RefreshToken.for_user(user)
    return {"access": str(refresh.access_token), "refresh": str(refresh), "user": UserSerializer(user).data}


class RegisterSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=100)
    email = serializers.EmailField(max_length=254)
    password = serializers.CharField(max_length=128, trim_whitespace=False)

    def validate_email(self, value):
        value = value.lower()
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value

    def validate(self, data):
        try:
            password_validation.validate_password(data["password"], User(email=data["email"], full_name=data["full_name"]))
        except ValidationError as e:
            raise serializers.ValidationError({"password": e.messages})
        return data

    def create(self, data):
        return User.objects.create_user(**data)


class LoginSerializer(TokenObtainPairSerializer):
    default_error_messages = {"no_active_account": "Wrong email or password."}

    def validate(self, attrs):
        attrs["email"] = attrs["email"].strip().lower()
        super().validate(attrs)  # checks the password and sets self.user
        return session_for(self.user)
