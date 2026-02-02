# AmaInventory - Modern Inventory Management System

AmaInventory is a comprehensive, role-based inventory management platform designed to streamline the physical audit process for retail and warehouse environments. It bridges the gap between system-recorded stock and physical reality through a structured workflow.

## 🚀 Quick Start with Docker (Recommended)

The easiest way to get the entire platform running (Frontend + Backend + DB) is using Docker Compose.

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.

### Steps
1. **Clone the repository** (if you haven't already).
2. **Navigate to the root directory.**
3. **Run Docker Compose:**
   ```bash
   docker-compose up --build
   ```
4. **Access the Application:**
   - **Frontend:** [http://localhost:5173](http://localhost:5173)
   - **Backend API:** [http://localhost:8000/api/](http://localhost:8000/api/)
   - **Django Admin:** [http://localhost:8000/admin/](http://localhost:8000/admin/)

---

## 🛠 Features by Role

The system is built around four primary roles, each with a specific workflow:

### 1. 🛡 Admin
- **Full System Visibility:** Oversee all cities, stores, and SKUs.
- **Master Data Management:** Add new stores and products.
- **Global Dashboard:** Track inventory accuracy across the entire network.

### 2. 🏢 HQ Manager
- **Session Planning:** Create and schedule inventory sessions for specific stores.
- **Personnel Assignment:** Assign specialized counters to stores.
- **Approval Flow:** Final review and approval/rejection of submitted counts.

### 3. 📋 Counter
- **Mobile-Friendly Counting:** Perform physical counts of SKUs in the field.
- **Bulk Entry:** Save multiple lines at once for efficiency.
- **Status Updates:** Move sessions from 'Draft' to 'In Progress' and 'Submitted'.

### 4. 🏪 Store Responsible
- **Verification:** Review the counts submitted by the counter.
- **Signatures:** Digitally sign off on the session once physical vs. system variances are reviewed.
- **Governance:** Ensures local store accountability.

---

## 💻 Local Development (No Docker)

If you prefer to run the services manually:

### Backend (Django)
1. Navigate to `/backend`.
2. Create a virtual environment: `python -m venv venv`.
3. Activate it: `source venv/bin/activate` (Mac) or `venv\Scripts\activate` (Windows).
4. Install dependencies: `pip install -r requirements.txt`.
5. Run migrations: `python manage.py migrate`.
6. Seed data (optional): `python manage.py shell < seed_data.py`.
7. Start server: `python manage.py runserver 127.0.0.1:8000`.

### Frontend (React + Vite)
1. Navigate to the root folder.
2. Install dependencies: `npm install`.
3. Start development server: `npm run dev`.

---

## 🔑 Demo Credentials

Use these accounts to explore the different roles:

| Role | Username | Password |
| :--- | :--- | :--- |
| **Admin** | `admin` | `admin123` |
| **HQ Manager** | `hq_manager` | `hq123` |
| **Counter** | `counter1` | `counter123` |
| **Store Responsible** | `store_resp1` | `resp123` |

---

## 🧪 Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Shadcn/UI, Framer Motion, TanStack Query, Axios.
- **Backend:** Django, Django REST Framework, JWT (SimpleJWT), CORS Headers.
- **Database:** SQLite (Development).
- **Automation/DevOps:** Docker, Docker Compose.

---

## 📂 Project Structure

- `/src`: React application components, pages, and logic.
- `/backend`: Django project containing the API and data models.
- `/backend/api`: Core logic for inventory sessions, stores, and authentication.
- `docker-compose.yml`: Orchestration for the containerized environment.
