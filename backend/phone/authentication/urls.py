from django.urls import path
from . import views

app_name = 'authentication'

urlpatterns = [
    path('register/', views.AccountRegisterView.as_view(), name='register'),
    path('login/', views.AccountLoginView.as_view(), name='login'),
    path('profile/', views.AccountProfileView.as_view(), name='profile'),
    path('logout/', views.AccountLogoutView.as_view(), name='logout'),
    path('change-password/', views.AccountChangePasswordView.as_view(), name='change-password'),
    path('refresh/', views.CookieTokenRefreshView.as_view(), name='token_refresh'),
    path('verify-email/', views.VerifyEmailOTPView.as_view(), name='verify-email'),
    path('resend-otp/', views.ResendEmailOTPView.as_view(), name='resend-otp')
]