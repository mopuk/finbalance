from asgiref.sync import sync_to_async
from django.contrib.auth import authenticate
from django.db import IntegrityError

from .models import User


async def get_user_by_id(user_id: int):
    try:
        user = await User.objects.aget(pk=user_id)
        return user
    except User.DoesNotExist:
        return None
    
async def get_user_by_email(user_email: str):
    try:
        user = await User.objects.filter(email=user_email).afirst()
        return user
    except User.DoesNotExist:
        return None
    
async def create_user(email: str, password: str):
    existing_user = await get_user_by_email(email)
    if existing_user:
        return None
    else:
        try:
            return await User.objects.acreate_user(email=email, password=password)
        except IntegrityError:
            return None
    
async def authenticate_user(email: str, password: str):
    email = User.objects.normalize_email(email)
    user = await sync_to_async(authenticate)(email=email, password=password)
    if user is not None and isinstance(user, User) and user.is_active:
        return user
    return None
