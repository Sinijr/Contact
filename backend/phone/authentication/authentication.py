from rest_framework.authentication import TokenAuthentication


class HttpOnlyTokenAuthentication(TokenAuthentication):
    def authenticate(self, request):
        token = request.COOKIES.get('auth_token')
        
        if not token:
            return None
            
        return self.authenticate_credentials(token)