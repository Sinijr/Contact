from django.urls import path
from . import views

urlpatterns = [
    path('', views.ListCreateContactsView.as_view(), name='contact-list-create'),
    path('<int:pk>/', views.ListCreateContactsView.as_view(), name='contact-detail')
]