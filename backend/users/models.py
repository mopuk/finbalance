from typing import Any

from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models


class UserManager(BaseUserManager["User"]):
    def _prepare_user(
        self, email: str, password: str | None = None, **extra_fields: Any
    ) -> "User":
        """Normalize an email and prepare a user with a hashed password."""
        if not email:
            raise ValueError("The Email field must be set")
        normalized_email = self.normalize_email(email)
        user = self.model(email=normalized_email, **extra_fields)
        user.set_password(password)
        return user

    def create_user(
        self, email: str, password: str | None = None, **extra_fields: Any
    ) -> "User":
        """Create and save a regular user."""
        user = self._prepare_user(email, password, **extra_fields)
        user.save(using=self._db)
        return user

    async def acreate_user(
        self, email: str, password: str | None = None, **extra_fields: Any
    ) -> "User":
        """Asynchronously create and save a regular user."""
        user = self._prepare_user(email, password, **extra_fields)
        await user.asave(using=self._db)
        return user

    def create_superuser(
        self, email: str, password: str | None = None, **extra_fields: Any
    ) -> "User":
        """Create a staff superuser, enforcing the required privilege flags."""
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)

        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superuser must have is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True.")

        return self.create_user(email, password, **extra_fields)
    
    
class User(AbstractUser):
    username = None
    email = models.EmailField("email address", unique=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS: list[str] = []

    objects: UserManager = UserManager()  # type: ignore[assignment]

    def __str__(self) -> str:
        """Use the account email as its human-readable identifier."""
        return self.email
