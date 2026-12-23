# from algoliasearch_django import AlgoliaIndex
# from algoliasearch_django.decorators import register
# from .models import Contact

# @register(Contact)
# class ContactIndex(AlgoliaIndex):
#     fields = ('account_id', 'first_name', 'last_name', 'email', 'phone')

#     settings = {
#         'searchableAttributes': ['first_name', 'last_name', 'email', 'phone'],
#         'attributesForFaceting': ['filterOnly(account_id)'],
#     }