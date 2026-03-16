from django.contrib import admin
from .models import State, City, Area, NeighbourhoodStory


@admin.register(State)
class StateAdmin(admin.ModelAdmin):
    search_fields = ("name",)


@admin.register(City)
class CityAdmin(admin.ModelAdmin):
    list_display = ("name", "state")
    list_filter = ("state",)
    search_fields = ("name",)


@admin.register(Area)
class AreaAdmin(admin.ModelAdmin):
    list_display = ("name", "city")
    list_filter = ("city",)
    search_fields = ("name",)


@admin.register(NeighbourhoodStory)
class NeighbourhoodStoryAdmin(admin.ModelAdmin):
    list_display = ("title", "area", "is_active")
    list_filter = ("is_active",)
    search_fields = ("title", "description")
