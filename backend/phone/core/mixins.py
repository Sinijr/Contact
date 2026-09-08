class UserOwnedQuerySetMixin:
    def get_queryset(self):
        queryset = super().get_queryset() # type: ignore
        return queryset.filter(account=self.request.user).order_by('-id') # type: ignore