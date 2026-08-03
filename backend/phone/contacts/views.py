from rest_framework import generics
from .models import Contact
from .serializers import ContactSerializer


class ListCreateContactsView(generics.ListCreateAPIView):
    queryset = Contact.objects.all()
    serializer_class = ContactSerializer
    
    def perform_create(self, serializer):
        return super().perform_create(serializer)
    
    
list_create_contact_view = ListCreateContactsView.as_view()