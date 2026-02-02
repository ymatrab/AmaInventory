import os
import django
from decimal import Decimal
from datetime import datetime, timedelta

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'inventory_backend.settings')
django.setup()

from api.models import User, City, Store, SKU, SystemStockSnapshot, InventorySession

def seed():
    # 1. Create Users
    admin, _ = User.objects.get_or_create(username='admin', defaults={'role': User.ADMIN, 'email': 'admin@example.com'})
    admin.set_password('admin123')
    admin.save()

    hq, _ = User.objects.get_or_create(username='hq_manager', defaults={'role': User.HQ_MANAGER, 'email': 'hq@example.com'})
    hq.set_password('hq123')
    hq.save()

    counter, _ = User.objects.get_or_create(username='counter1', defaults={'role': User.COUNTER, 'email': 'counter1@example.com'})
    counter.set_password('counter123')
    counter.save()

    responsible, _ = User.objects.get_or_create(username='store_resp1', defaults={'role': User.STORE_RESPONSIBLE, 'email': 'resp1@example.com'})
    responsible.set_password('resp123')
    responsible.save()

    print("Users created.")

    # 2. Create Cities
    cairo, _ = City.objects.get_or_create(name='Cairo')
    giza, _ = City.objects.get_or_create(name='Giza')
    print("Cities created.")

    # 3. Create Stores
    store1, _ = Store.objects.get_or_create(
        store_code='ST001',
        defaults={
            'name': 'Maadi Store',
            'city': cairo,
            'address': 'Street 9, Maadi',
            'region': 'South',
            'responsible_user': responsible
        }
    )
    print("Stores created.")

    # 4. Create SKUs
    skus = [
        {'sku_code': 'SKU001', 'name': 'Laptop Dell Latitude', 'category': 'Electronics', 'uom': 'PCS', 'abc_class': 'A'},
        {'sku_code': 'SKU002', 'name': 'Mouse Wireless', 'category': 'Accessories', 'uom': 'PCS', 'abc_class': 'B'},
        {'sku_code': 'SKU003', 'name': 'HDMI Cable 2m', 'category': 'Accessories', 'uom': 'PCS', 'abc_class': 'C'},
    ]
    for s in skus:
        SKU.objects.get_or_create(sku_code=s['sku_code'], defaults=s)
    print("SKUs created.")

    # 5. Create System Snapshots
    sku1 = SKU.objects.get(sku_code='SKU001')
    SystemStockSnapshot.objects.get_or_create(
        store=store1,
        sku=sku1,
        snapshot_date=datetime.now().date(),
        defaults={'system_qty': Decimal('10.00'), 'system_value': Decimal('150000.00')}
    )
    print("Snapshots created.")

    # 6. Create Initial Session
    InventorySession.objects.get_or_create(
        store=store1,
        month=datetime.now().month,
        year=datetime.now().year,
        defaults={
            'status': InventorySession.DRAFT,
            'assigned_counter': counter,
            'created_by': hq,
            'due_at': datetime.now() + timedelta(days=5)
        }
    )
    print("Initial session created.")

if __name__ == '__main__':
    seed()
