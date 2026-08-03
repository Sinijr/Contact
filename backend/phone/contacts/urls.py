from django.urls import path
from . import views

urlpatterns = [
    path('', views.list_create_contact_view),
    path('<int:pk>/', views.retrieve_update_delete_view)
]