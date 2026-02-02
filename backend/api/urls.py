from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    LoginView, MeView, CityViewSet, StoreViewSet, SKUViewSet,
    InventorySessionViewSet, InventoryLineViewSet, ImportViewSet, ExportView
)

router = DefaultRouter()
router.register(r'cities', CityViewSet)
router.register(r'stores', StoreViewSet)
router.register(r'skus', SKUViewSet)
router.register(r'sessions', InventorySessionViewSet)
router.register(r'lines', InventoryLineViewSet)
router.register(r'imports', ImportViewSet, basename='imports')

urlpatterns = [
    path('auth/login/', LoginView.as_view(), name='login'),
    path('auth/me/', MeView.as_view(), name='me'),
    path('sessions/<int:session_id>/export/', ExportView.as_view(), name='session-export'),
    path('', include(router.urls)),
]
