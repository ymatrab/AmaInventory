# AmaInventory Backend API

This is the Django-based backend for the AmaInventory application. It provides JWT-based authentication, Role-Based Access Control (RBAC), and manages the lifecycle of inventory counting sessions.

## Tech Stack
- Django 5.2
- Django REST Framework (DRF)
- djangorestframework-simplejwt (JWT Auth)
- PostgreSQL-ready (SQLite used for MVP)
- django-cors-headers

## Installation & Setup

1. **Install Dependencies**:
   ```bash
   pip3 install -r requirements.txt
   ```

2. **Run Migrations**:
   ```bash
   python3 manage.py migrate
   ```

3. **Seed Demo Data**:
   ```bash
   python3 seed_data.py
   ```

4. **Start the Server**:
   ```bash
   python3 manage.py runserver 0.0.0.0:8000
   ```

## Default Credentials (Demo Data)

| Username | Role | Password |
| :--- | :--- | :--- |
| `admin` | ADMIN | `admin123` |
| `hq_manager` | HQ_MANAGER | `hq123` |
| `counter1` | COUNTER | `counter123` |
| `store_resp1` | STORE_RESPONSIBLE | `resp123` |

## API Endpoints

### Auth
- `POST /api/auth/login/`: Obtain JWT tokens and user info.
- `GET /api/auth/me/`: Retrieve current authenticated user.

### Master Data
- `GET /api/cities/`, `POST /api/cities/`
- `GET /api/stores/`, `POST /api/stores/`
- `GET /api/skus/`, `POST /api/skus/`

### Imports
- `POST /api/imports/skus/`: Upload CSV for SKU bulk creation.
- `POST /api/imports/system-snapshots/`: Upload CSV for stock snapshots.

### Inventory Sessions
- `GET /api/sessions/`: List sessions with filters.
- `POST /api/sessions/`: Create a new session.
- `POST /api/sessions/<id>/start/`: Move to `IN_PROGRESS`.
- `POST /api/sessions/<id>/submit/`: Move to `SUBMITTED`.
- `POST /api/sessions/<id>/sign/`: Add role-based signature.
- `POST /api/sessions/<id>/approve/`: Approve a signed session (HQ only).
- `POST /api/sessions/<id>/close/`: Close an approved session.

### Lines & Reconciliation
- `GET /api/sessions/<id>/lines/`: Get session lines.
- `PUT /api/sessions/lines/bulk/`: Upsert multiple inventory lines.
- `GET /api/sessions/<id>/reconciliation/`: View variance between system and physical qty.
- `GET /api/sessions/<id>/audit/`: View internal logs for the session.

### Export
- `GET /api/sessions/<id>/export/`: Download session data as CSV (Approved/Closed only).
