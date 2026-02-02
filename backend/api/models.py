from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.validators import MinValueValidator
from decimal import Decimal

class User(AbstractUser):
    ADMIN = 'ADMIN'
    HQ_MANAGER = 'HQ_MANAGER'
    COUNTER = 'COUNTER'
    STORE_RESPONSIBLE = 'STORE_RESPONSIBLE'
    
    ROLE_CHOICES = [
        (ADMIN, 'Admin'),
        (HQ_MANAGER, 'HQ Manager'),
        (COUNTER, 'Counter'),
        (STORE_RESPONSIBLE, 'Store Responsible'),
    ]
    
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default=COUNTER)
    phone = models.CharField(max_length=20, blank=True, null=True)

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"

class City(models.Model):
    name = models.CharField(max_length=100, unique=True)

    class Meta:
        verbose_name_plural = "Cities"

    def __str__(self):
        return self.name

class Store(models.Model):
    name = models.CharField(max_length=100)
    city = models.ForeignKey(City, on_delete=models.CASCADE, related_name='stores')
    address = models.TextField(blank=True)
    region = models.CharField(max_length=100, blank=True)
    store_code = models.CharField(max_length=50, unique=True)
    active = models.BooleanField(default=True)
    responsible_user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='responsible_stores')

    def __str__(self):
        return f"{self.name} ({self.store_code})"

class SKU(models.Model):
    sku_code = models.CharField(max_length=100, unique=True)
    barcode = models.CharField(max_length=100, blank=True, null=True)
    name = models.CharField(max_length=255)
    category = models.CharField(max_length=100, blank=True)
    uom = models.CharField(max_length=20, verbose_name="Unit of Measure")
    
    ABC_CHOICES = [
        ('A', 'Class A'),
        ('B', 'Class B'),
        ('C', 'Class C'),
    ]
    abc_class = models.CharField(max_length=1, choices=ABC_CHOICES, default='C')
    active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.name} ({self.sku_code})"

class SystemStockSnapshot(models.Model):
    store = models.ForeignKey(Store, on_delete=models.CASCADE, related_name='snapshots')
    sku = models.ForeignKey(SKU, on_delete=models.CASCADE)
    snapshot_date = models.DateField()
    system_qty = models.DecimalField(max_digits=12, decimal_places=2)
    system_value = models.DecimalField(max_digits=15, decimal_places=2, null=True, blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['store', 'sku', 'snapshot_date'], name='unique_store_sku_snapshot')
        ]

class InventorySession(models.Model):
    DRAFT = 'DRAFT'
    IN_PROGRESS = 'IN_PROGRESS'
    SUBMITTED = 'SUBMITTED'
    SIGNED = 'SIGNED'
    APPROVED = 'APPROVED'
    CLOSED = 'CLOSED'
    
    STATUS_CHOICES = [
        (DRAFT, 'Draft'),
        (IN_PROGRESS, 'In Progress'),
        (SUBMITTED, 'Submitted'),
        (SIGNED, 'Signed'),
        (APPROVED, 'Approved'),
        (CLOSED, 'Closed'),
    ]
    
    store = models.ForeignKey(Store, on_delete=models.CASCADE, related_name='sessions')
    month = models.PositiveSmallIntegerField()
    year = models.PositiveIntegerField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=DRAFT)
    assigned_counter = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='assigned_sessions')
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='created_sessions')
    start_at = models.DateTimeField(null=True, blank=True)
    due_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['store', 'month', 'year'], name='unique_store_month_year_session')
        ]

    def __str__(self):
        return f"Session {self.store.store_code} - {self.month}/{self.year}"

class InventoryLine(models.Model):
    session = models.ForeignKey(InventorySession, on_delete=models.CASCADE, related_name='lines')
    sku = models.ForeignKey(SKU, on_delete=models.CASCADE)
    physical_qty = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    note = models.TextField(blank=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='created_lines')
    updated_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='updated_lines')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['session', 'sku'], name='unique_session_sku_line')
        ]

class Signature(models.Model):
    session = models.ForeignKey(InventorySession, on_delete=models.CASCADE, related_name='signatures')
    signed_by = models.ForeignKey(User, on_delete=models.CASCADE)
    signed_role = models.CharField(max_length=20)
    signed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['session', 'signed_role'], name='unique_session_signed_role')
        ]

class AuditLog(models.Model):
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    action = models.CharField(max_length=255)
    entity_type = models.CharField(max_length=100)
    entity_id = models.CharField(max_length=100)
    metadata = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user} - {self.action} on {self.entity_type} ({self.entity_id})"
