import logging
import pandas as pd
from django.db import transaction
from django.db.models import Q
from rest_framework import generics, permissions, status
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView
from authentication.permissions import IsEmailVerified
from core.mixins import UserOwnedQuerySetMixin
from .models import Contact
from .serializers import ContactSerializer

logger = logging.getLogger(__name__)


class ListCreateContactsView(UserOwnedQuerySetMixin, generics.ListCreateAPIView):
    queryset = Contact.objects.all()
    serializer_class = ContactSerializer
    permission_classes = [permissions.IsAuthenticated, IsEmailVerified]

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context["check_email_deliverability"] = True
        return context

    def perform_create(self, serializer):
        serializer.save(account=self.request.user)


class RetrieveUpdateDeleteContactView(
    UserOwnedQuerySetMixin, generics.RetrieveUpdateDestroyAPIView
):
    queryset = Contact.objects.all()
    serializer_class = ContactSerializer
    permission_classes = [permissions.IsAuthenticated, IsEmailVerified]

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context["check_email_deliverability"] = True
        return context


class BulkUploadContactView(APIView):
    parser_classes = [MultiPartParser, FormParser]
    permission_classes = [permissions.IsAuthenticated, IsEmailVerified]

    HELP_MESSAGE = (
        "Please fix the highlighted rows and try again. Cross-check that: "
        "(1) column headers are exactly first_name, last_name, email, and phone; "
        "(2) emails are properly formatted with no spaces or missing '@'; "
        "(3) phone numbers contain only valid digits and symbols; and "
        "(4) required fields are not left blank."
    )

    def post(self, request, *args, **kwargs):
        file = request.FILES.get("file")

        if not file:
            return Response(
                {"error": "No file uploaded.", "help": self.HELP_MESSAGE},
                status=status.HTTP_400_BAD_REQUEST,
            )

        filename = file.name.lower()

        try:
            if filename.endswith(".csv"):
                df = pd.read_csv(file, dtype=str)
            elif filename.endswith((".xls", ".xlsx")):
                df = pd.read_excel(file, dtype=str)
            else:
                return Response(
                    {
                        "error": "Please upload a valid .csv, .xls, or .xlsx file.",
                        "help": self.HELP_MESSAGE,
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            df = df.fillna("")
            contacts_data = df.to_dict(orient="records")

            valid_serializers = []
            upload_errors = []

            for index, row in enumerate(contacts_data):
                serializer = ContactSerializer(
                    data=row,
                    context={"request": request, "check_email_deliverability": False},
                )

                if serializer.is_valid():
                    valid_serializers.append(serializer)
                else:
                    row_messages = []
                    for field, messages in serializer.errors.items():
                        field_label = field.replace("_", " ").capitalize()
                        msg_list = (
                            messages if isinstance(messages, list) else [messages]
                        )
                        for msg in msg_list:
                            row_messages.append(f"{field_label}: {msg}")

                    upload_errors.append(
                        {
                            "row": index + 2,
                            "messages": row_messages,
                            "errors": serializer.errors,
                        }
                    )

            if upload_errors:
                return Response(
                    {
                        "error": f"Validation failed on {len(upload_errors)} row(s). No contacts were imported.",
                        "help": self.HELP_MESSAGE,
                        "details": upload_errors,
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            with transaction.atomic():
                for s in valid_serializers:
                    s.save(account=request.user)

            return Response(
                {"message": f"Successfully imported {len(contacts_data)} contacts!"},
                status=status.HTTP_201_CREATED,
            )

        except Exception:
            logger.exception("Bulk contact upload failed")
            return Response(
                {
                    "error": "Failed to process file. Please check the file format.",
                    "help": self.HELP_MESSAGE,
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class SearchContactView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsEmailVerified]

    def get(self, request):
        query = request.query_params.get("q", "").strip()

        if not query:
            return Response([])

        contacts = Contact.objects.filter(account=request.user).filter(
            Q(first_name__icontains=query)
            | Q(last_name__icontains=query)
            | Q(email__icontains=query)
            | Q(phone__icontains=query)
        )[:10]

        serializer = ContactSerializer(contacts, many=True)
        return Response(serializer.data)
