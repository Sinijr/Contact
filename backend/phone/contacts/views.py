from rest_framework import generics, permissions
from .models import Contact
from .serializers import ContactSerializer


class ListCreateContactsView(generics.ListCreateAPIView):
    serializer_class = ContactSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Contact.objects.filter(account=self.request.user)
    
    def perform_create(self, serializer):
        # SECURE: Auto-assign the contact to the logged-in user (matches 'account' field in model)
        serializer.save(account=self.request.user)


class RetrieveUpdateDeleteContactView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ContactSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Contact.objects.filter(account=self.request.user)