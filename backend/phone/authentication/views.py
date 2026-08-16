from typing import cast
from rest_framework import generics, status, permissions
from rest_framework.views import APIView
from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework.authtoken.models import Token
from rest_framework.response import Response
from django.contrib.auth import authenticate, get_user_model
from .serializers import AccountRegistrationSerializer, CustomAuthSerializer, AccountDetailSerializer


Account = get_user_model()

class AccountLoginView(ObtainAuthToken):
    serializer_class = CustomAuthSerializer
    
    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(data=request.data, context={'request':request})
        serializer.is_valid(raise_exception=True)
        
        validated_data = cast(dict, serializer.validated_data)
        
        user = validated_data['user']
        
        token, created = Token.objects.get_or_create(user=user)
        
        return Response({
            'token' : token.key,
            'user' : AccountDetailSerializer(user).data
        })
    

    
class AccountRegisterView(generics.CreateAPIView):
    queryset = Account.objects.all()
    serializer_class = AccountRegistrationSerializer
    permission_classes = [permissions.AllowAny]
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        token, created = Token.objects.get_or_create(user=user)
        
        return Response({
            'token':token.key,
            'user': AccountRegistrationSerializer(user).data
        }, status=status.HTTP_201_CREATED)
        
     
        
class AccountProfileView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = AccountDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_object(self):
        return self.request.user
    
    

class AccountLogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        try:
            request.user.auth_token.delete()
            return Response({
                'message':'you have successfully logged out'
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({
                'error':str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)