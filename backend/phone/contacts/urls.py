from django.urls import path
from . import views

urlpatterns = [
    path('', views.ListCreateContactsView.as_view(), name='contact-list-create'),
    path('<int:pk>/', views.RetrieveUpdateDeleteContactView.as_view(), name='contact-detail'),
    path('upload/', views.BulkUploadContactView.as_view(), name='contact-bulk-upload'),
    path('search/', views.SearchContactView.as_view(), name='contact-search')
]