from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from django.db.models import Q
from .models import Contact
from .serializers import ContactSerializer
import pandas as pd
from django.db import transaction
from core.mixins import UserOwnedQuerySetMixin

class ListCreateContactsView(UserOwnedQuerySetMixin, generics.ListCreateAPIView):
    queryset = Contact.objects.all()
    serializer_class = ContactSerializer
    permission_classes = [permissions.IsAuthenticated]
        
    def perform_create(self, serializer):
        serializer.save(account=self.request.user)

class RetrieveUpdateDeleteContactView(UserOwnedQuerySetMixin, generics.RetrieveUpdateDestroyAPIView):
    queryset = Contact.objects.all()
    serializer_class = ContactSerializer
    permission_classes = [permissions.IsAuthenticated]

class BulkUploadContactView(APIView):
    parser_classes = [MultiPartParser, FormParser]
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, *args, **kwargs):
        file = request.FILES.get('file')
        
        if not file:
            return Response({'error':'No File Uploaded'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            if file.name.endswith('.csv'):
                df = pd.read_csv(file)
            elif file.name.endswith(('.xls', '.xlsx')):
                df = pd.read_excel(file)
            else:
                return Response({'error':'Please upload a valid .csv or .xlsx file.'}, status=status.HTTP_400_BAD_REQUEST)
            
            df = df.fillna('')
            contacts_data = df.to_dict(orient='records')
            
            valid_serializers = []
            upload_errors = []
            
            for index, row in enumerate(contacts_data):
                serializer = ContactSerializer(data=row, context={'request': request})
                
                if serializer.is_valid():
                    valid_serializers.append(serializer)
                else:
                    upload_errors.append({
                        "row": index + 2,
                        "errors": serializer.errors 
                    })
            
            if upload_errors:
                return Response({
                    "error":'Validation failed for some rows',
                    "details": upload_errors
                }, status=status.HTTP_400_BAD_REQUEST)
            
            with transaction.atomic():
                for s in valid_serializers:
                    s.save(account=request.user)
            
            return Response(
                    {"message": f"Successfully imported {len(contacts_data)} contacts!"}, 
                    status=status.HTTP_201_CREATED
            )

        except Exception as e:
            return Response({"error": f"Failed to process file: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
        
class SearchContactView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        # Still looks for the 'q' parameter your React app is already sending
        query = request.query_params.get('q', '')
        
        if not query.strip():
            return Response([])
        
        # Native Django SQLite search: checks all 4 fields for the query, case-insensitive
        contacts = Contact.objects.filter(
            account=request.user
        ).filter(
            Q(first_name__icontains=query) |
            Q(last_name__icontains=query) |
            Q(email__icontains=query) |
            Q(phone__icontains=query)
        )[:10] # Limits to 10 results, just like your Algolia params did
        
        serializer = ContactSerializer(contacts, many=True)
        return Response(serializer.data)