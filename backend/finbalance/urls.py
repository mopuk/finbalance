from django.contrib import admin
from django.urls import include, path

from . import views

urlpatterns = [
    path("calculator/", include("calculator.urls")),
    path("admin/", admin.site.urls),
    path("api-auth/", include("rest_framework.urls")),
    path("api/market/", include("market.urls")),
    path("auth/", include("users.urls")),
]
