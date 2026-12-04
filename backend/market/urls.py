from django.urls import path

from . import views 

urlpatterns = [
    path("/", views.get_securities, name="get_securities"),
    path("/popular", views.get_popular_securities, name="get_popular_securities")
]