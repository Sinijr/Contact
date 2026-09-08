from typing import cast
from rest_framework import generics, status, permissions
from rest_framework.views import APIView
from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework.authtoken.models import Token
from rest_framework.response import Response
from django.contrib.auth import authenticate, get_user_model
from .serializers import AccountRegistrationSerializer, CustomAuthSerializer, AccountDetailSerializer, ChangePasswordSerializer

Account = get_user_model()

class AccountLoginView(ObtainAuthToken):
    serializer_class = CustomAuthSerializer
    
    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        
        validated_data = cast(dict, serializer.validated_data)
        user = validated_data['user']
        
        token, created = Token.objects.get_or_create(user=user)
        
        response = Response({
            "message": "Login successful",
            "user": {"first_name": user.first_name, "email": user.email}
        }, status=status.HTTP_200_OK)
        
        # Plant the secure cookie
        response.set_cookie(
            key='auth_token',
            value=token.key,
            httponly=True,  
            samesite='Lax', 
            secure=False,   
            max_age=60 * 60 * 24 * 7 
        )
        
        return response
    
    
class AccountRegisterView(generics.CreateAPIView):
    queryset = Account.objects.all()
    serializer_class = AccountRegistrationSerializer
    permission_classes = [permissions.AllowAny]
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        token, created = Token.objects.get_or_create(user=user)
        
        response = Response({
            'message': 'Registration successful',
            'user': AccountRegistrationSerializer(user).data
        }, status=status.HTTP_201_CREATED)
        
        response.set_cookie(
            key='auth_token',
            value=token.key,
            httponly=True,
            samesite='Lax',
            secure=False,
            max_age=60 * 60 * 24 * 7
        )
        
        return response
        
        
class AccountProfileView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = AccountDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_object(self):
        return self.request.user

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        self.perform_destroy(instance)
        response = Response(status=status.HTTP_204_NO_CONTENT)
        response.delete_cookie('auth_token')
        
        return response
    
    
    
class AccountLogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        try:
            request.user.auth_token.delete()
            
            response = Response({
                'message': 'You have successfully logged out'
            }, status=status.HTTP_200_OK)
            
            response.delete_cookie('auth_token')
            
            return response
            
        except Exception as e:
            return Response({
                'error': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
            

class AccountChangePasswordView(generics.UpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def put(self, request, *args, **kwargs):
        serializer = ChangePasswordSerializer(data=request.data, context={'request':request})
        if serializer.is_valid():
            user = request.user
            user.set_password(serializer.validated_data['new_password']) #type:ignore
            user.save()
            return Response({"message": "Password updated successfully."}, status=status.HTTP_200_OK)
            
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)