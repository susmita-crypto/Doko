from django.contrib.auth.models import AbstractBaseUser, BaseUserManager
from django.db import models


class UserManager(BaseUserManager):
    def create_user(self, email, password, full_name):
        user = self.model(email=email.lower(), full_name=full_name)
        user.set_password(password)  # stores a hash, never the password itself
        user.save()
        return user


class User(AbstractBaseUser):
    """People log in with their email address instead of a username."""
    email = models.EmailField(unique=True)
    full_name = models.CharField(max_length=100)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    objects = UserManager()
    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["full_name"]
