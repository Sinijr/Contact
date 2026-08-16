from django.contrib import admin
from rest_framework.authentication import get_user_model


Account = get_user_model()

admin.site.register(Account)