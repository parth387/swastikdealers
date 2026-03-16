from django.urls import path
from .views import (
    StateListAPIView,
    CityByStateAPIView,
    AreaByCityAPIView,
    NeighbourhoodStoryAPIView,
    PropertyListAPIView,
    PropertyDetailAPIView,
    PropertyCreateAPIView,
    BuyerPropertyPhotoListCreateAPIView,
    SubmitReviewAPIView,
    SubmitPaymentRequestAPIView,
    RequestBuyAPIView,
    ApproveBuyRequestAPIView,
    ChatMessageAPIView,
    UserRoleAPIView,
)

urlpatterns = [
    path("states/", StateListAPIView.as_view()),
    path("cities/<int:state_id>/", CityByStateAPIView.as_view()),
    path("areas/<int:city_id>/", AreaByCityAPIView.as_view()),
    path("stories/", NeighbourhoodStoryAPIView.as_view()),
    path("properties/", PropertyListAPIView.as_view()),
    path("properties/create/", PropertyCreateAPIView.as_view()),
    path("properties/<int:property_id>/", PropertyDetailAPIView.as_view()),
    path("properties/<int:property_id>/buyer-photos/", BuyerPropertyPhotoListCreateAPIView.as_view()),
    path("properties/<int:property_id>/reviews/", SubmitReviewAPIView.as_view()),
    path("properties/<int:property_id>/payment-request/", SubmitPaymentRequestAPIView.as_view()),
    path("properties/<int:property_id>/request-buy/", RequestBuyAPIView.as_view()),
    path("buy-requests/<int:request_id>/approve/", ApproveBuyRequestAPIView.as_view()),
    path("chat/messages/", ChatMessageAPIView.as_view()),
    path("users/role/", UserRoleAPIView.as_view()),
]
