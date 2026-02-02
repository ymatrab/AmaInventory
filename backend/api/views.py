from rest_framework import viewsets, status, permissions, generics
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from django.db.models import Sum, F, ExpressionWrapper, DecimalField
from decimal import Decimal
import csv
from django.http import HttpResponse
from .models import (
    City, Store, SKU, SystemStockSnapshot, 
    InventorySession, InventoryLine, Signature, AuditLog
)
from .serializers import (
    UserSerializer, CitySerializer, StoreSerializer, SKUSerializer,
    SystemStockSnapshotSerializer, InventorySessionSerializer,
    InventoryLineSerializer, SignatureSerializer, AuditLogSerializer
)

User = get_user_model()

# helper for logging
def log_action(user, action_name, entity_type, entity_id, metadata=None):
    AuditLog.objects.create(
        user=user,
        action=action_name,
        entity_type=entity_type,
        entity_id=str(entity_id),
        metadata=metadata or {}
    )

class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        # super().validate(attrs) authenticates the user and generates tokens
        data = super().validate(attrs)
        
        # self.user is established by super().validate(attrs)
        data['user'] = UserSerializer(self.user).data
        data['accessToken'] = data.get('access') # Use get to be safe
        
        # Log the login action, but don't let it crash the response
        try:
            log_action(self.user, "login", "User", self.user.id)
        except Exception as e:
            print(f"Logging failed: {e}")
            
        return data

class LoginView(TokenObtainPairView):
    serializer_class = MyTokenObtainPairSerializer

class MeView(generics.RetrieveAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user

class CityViewSet(viewsets.ModelViewSet):
    queryset = City.objects.all()
    serializer_class = CitySerializer

class StoreViewSet(viewsets.ModelViewSet):
    queryset = Store.objects.all()
    serializer_class = StoreSerializer

class SKUViewSet(viewsets.ModelViewSet):
    queryset = SKU.objects.all()
    serializer_class = SKUSerializer

class InventorySessionViewSet(viewsets.ModelViewSet):
    queryset = InventorySession.objects.all()
    serializer_class = InventorySessionSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        # Basic filtering
        status_filter = self.request.query_params.get('status')
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs

    def perform_create(self, serializer):
        session = serializer.save(created_by=self.request.user)
        log_action(self.request.user, "create", "InventorySession", session.id)

    @action(detail=True, methods=['post'])
    def start(self, request, pk=None):
        session = self.get_object()
        if session.status != InventorySession.DRAFT:
            return Response({"error": "Can only start from DRAFT"}, status=status.HTTP_400_BAD_REQUEST)
        session.status = InventorySession.IN_PROGRESS
        session.save()
        log_action(request.user, "start", "InventorySession", session.id)
        return Response(InventorySessionSerializer(session).data)

    @action(detail=True, methods=['post'])
    def submit(self, request, pk=None):
        session = self.get_object()
        if session.status != InventorySession.IN_PROGRESS:
            return Response({"error": "Can only submit from IN_PROGRESS"}, status=status.HTTP_400_BAD_REQUEST)
        session.status = InventorySession.SUBMITTED
        session.save()
        log_action(request.user, "submit", "InventorySession", session.id)
        return Response(InventorySessionSerializer(session).data)

    @action(detail=True, methods=['post'])
    def sign(self, request, pk=None):
        session = self.get_object()
        role = request.data.get('role', request.user.role)
        
        # Validation logic for roles
        if role not in [User.COUNTER, User.STORE_RESPONSIBLE]:
            return Response({"error": "Invalid role for signature"}, status=status.HTTP_400_BAD_REQUEST)

        Signature.objects.update_or_create(
            session=session,
            signed_role=role,
            defaults={'signed_by': request.user}
        )
        
        # Check if both required signatures exist to move to SIGNED
        sigs = Signature.objects.filter(session=session).values_list('signed_role', flat=True)
        if User.COUNTER in sigs and User.STORE_RESPONSIBLE in sigs:
            session.status = InventorySession.SIGNED
            session.save()
            
        log_action(request.user, "sign", "InventorySession", session.id, {"role": role})
        return Response(InventorySessionSerializer(session).data)

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        session = self.get_object()
        if request.user.role not in [User.HQ_MANAGER, User.ADMIN]:
            return Response({"error": "Unauthorized"}, status=status.HTTP_403_FORBIDDEN)
        
        session.status = InventorySession.APPROVED
        session.save()
        log_action(request.user, "approve", "InventorySession", session.id)
        return Response(InventorySessionSerializer(session).data)

    @action(detail=True, methods=['post'])
    def close(self, request, pk=None):
        session = self.get_object()
        session.status = InventorySession.CLOSED
        session.save()
        log_action(request.user, "close", "InventorySession", session.id)
        return Response(InventorySessionSerializer(session).data)

    @action(detail=True, methods=['get'])
    def reconciliation(self, request, pk=None):
        session = self.get_object()
        # Logic to find latest snapshot
        snapshots = SystemStockSnapshot.objects.filter(
            store=session.store,
            snapshot_date__lte=session.due_at or session.created_at.date()
        ).order_by('-snapshot_date')
        
        if not snapshots.exists():
            return Response({"error": "No stock snapshot found for this store"}, status=status.HTTP_404_NOT_FOUND)
            
        latest_date = snapshots.first().snapshot_date
        snapshot_map = {s.sku_id: s.system_qty for s in snapshots.filter(snapshot_date=latest_date)}
        lines = InventoryLine.objects.filter(session=session)
        
        results = []
        for line in lines:
            sys_qty = snapshot_map.get(line.sku_id, Decimal('0.00'))
            variance = line.physical_qty - sys_qty
            results.append({
                "sku_code": line.sku.sku_code,
                "sku_name": line.sku.name,
                "system_qty": sys_qty,
                "physical_qty": line.physical_qty,
                "variance_qty": variance,
                "variance_percent": (variance / sys_qty * 100) if sys_qty != 0 else 0
            })
            
        return Response({"reconciliation": results, "snapshot_date": latest_date})

    @action(detail=True, methods=['get'])
    def audit(self, request, pk=None):
        logs = AuditLog.objects.filter(entity_type="InventorySession", entity_id=str(pk)).order_by('-created_at')
        return Response(AuditLogSerializer(logs, many=True).data)

class InventoryLineViewSet(viewsets.ModelViewSet):
    queryset = InventoryLine.objects.all()
    serializer_class = InventoryLineSerializer

    @action(detail=False, methods=['put'])
    def bulk(self, request):
        session_id = request.data.get('session_id')
        session = get_object_or_404(InventorySession, id=session_id)
        
        lines_data = request.data.get('lines', [])
        for data in lines_data:
            sku = get_object_or_404(SKU, sku_code=data.get('sku_code'))
            InventoryLine.objects.update_or_create(
                session=session,
                sku=sku,
                defaults={
                    'physical_qty': data.get('physical_qty', 0),
                    'note': data.get('note', ''),
                    'updated_by': request.user
                }
            )
        
        log_action(request.user, "bulk_upsert", "InventorySession", session.id, {"count": len(lines_data)})
        return Response({"message": "Success"})

class ImportViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=False, methods=['post'])
    def skus(self, request):
        file = request.FILES.get('file')
        # Simple CSV import logic
        reader = csv.DictReader(file.read().decode('utf-8').splitlines())
        count = 0
        for row in reader:
            SKU.objects.update_or_create(
                sku_code=row['sku_code'],
                defaults={
                    'name': row['name'],
                    'category': row.get('category', ''),
                    'uom': row.get('uom', 'PCS'),
                    'abc_class': row.get('abc_class', 'C'),
                }
            )
            count += 1
        log_action(request.user, "import_skus", "System", 0, {"count": count})
        return Response({"created": count})

class ExportView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, session_id):
        session = get_object_or_404(InventorySession, id=session_id)
        if session.status not in [InventorySession.APPROVED, InventorySession.CLOSED]:
            return Response({"error": "Only APPROVED/CLOSED can be exported"}, status=status.HTTP_403_FORBIDDEN)
            
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = f'attachment; filename="export_session_{session_id}.csv"'
        
        writer = csv.writer(response)
        writer.writerow(['SKU Code', 'SKU Name', 'Physical Qty', 'Note'])
        
        lines = session.lines.all()
        for line in lines:
            writer.writerow([line.sku.sku_code, line.sku.name, line.physical_qty, line.note])
            
        return response
