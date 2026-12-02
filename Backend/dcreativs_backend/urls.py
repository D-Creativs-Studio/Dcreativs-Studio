"""URL configuration for dcreativs_backend."""
from django.conf import settings
from django.contrib import admin
from django.urls import path

urlpatterns = []

# The admin is mounted only at the private path set in DJANGO_ADMIN_PATH (see settings).
# Access still requires a staff account; Django's admin checks permissions per model.
if settings.ADMIN_URL:
    urlpatterns.append(path(settings.ADMIN_URL, admin.site.urls))
