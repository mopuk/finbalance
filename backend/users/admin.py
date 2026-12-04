from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

<<<<<<< HEAD
=======

>>>>>>> production
from .models import User as CustomUser

admin.site.register(CustomUser, UserAdmin)
