from django.urls import path
from .views import ChatMessageView, GenerateItineraryView, TripChatHistoryView

urlpatterns = [
    path("message/",           ChatMessageView.as_view(),      name="chat-message"),
    path("generate/",          GenerateItineraryView.as_view(), name="chat-generate"),
    path("history/<uuid:trip_id>/", TripChatHistoryView.as_view(), name="chat-history"),
]