from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import City, Store, SKU, SystemStockSnapshot, InventorySession, InventoryLine, Signature, AuditLog

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'role', 'phone', 'first_name', 'last_name')

class CitySerializer(serializers.ModelSerializer):
    class Meta:
        model = City
        fields = '__all__'

class StoreSerializer(serializers.ModelSerializer):
    city_name = serializers.ReadOnlyField(source='city.name')
    responsible_user_name = serializers.ReadOnlyField(source='responsible_user.username')

    class Meta:
        model = Store
        fields = '__all__'

class SKUSerializer(serializers.ModelSerializer):
    class Meta:
        model = SKU
        fields = '__all__'

class SystemStockSnapshotSerializer(serializers.ModelSerializer):
    class Meta:
        model = SystemStockSnapshot
        fields = '__all__'

class InventorySessionSerializer(serializers.ModelSerializer):
    store_name = serializers.ReadOnlyField(source='store.name')
    assigned_counter_name = serializers.ReadOnlyField(source='assigned_counter.username')
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = InventorySession
        fields = '__all__'

class InventoryLineSerializer(serializers.ModelSerializer):
    sku_name = serializers.ReadOnlyField(source='sku.name')
    sku_code = serializers.ReadOnlyField(source='sku.sku_code')

    class Meta:
        model = InventoryLine
        fields = '__all__'

class SignatureSerializer(serializers.ModelSerializer):
    signed_by_name = serializers.ReadOnlyField(source='signed_by.username')

    class Meta:
        model = Signature
        fields = '__all__'

class AuditLogSerializer(serializers.ModelSerializer):
    user_name = serializers.ReadOnlyField(source='user.username')

    class Meta:
        model = AuditLog
        fields = '__all__'
