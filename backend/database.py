from datetime import datetime, timedelta
import random

# ── Mock Database (In-Memory) ──────────────────────────────────────────────────

# Categories and Departments
DEPARTMENTS = [
    {"id": "dept_1", "name": "Sanitation Department", "email": "sanitationgov@gmail.com"},
    {"id": "dept_2", "name": "Electricity Department", "email": "electricity@civic.gov"},
    {"id": "dept_3", "name": "Water Supply Department", "email": "waterxsupply21@gmail.com"},
    {"id": "dept_4", "name": "Roads & Infrastructure Department", "email": "roads@civic.gov"},
    {"id": "dept_5", "name": "Noise Pollution Control", "email": "noise@civic.gov"},
    {"id": "dept_6", "name": "Healthcare Department", "email": "healthcarexgov@gmail.com"},
    {"id": "dept_7", "name": "General Administration", "email": "admin@civic.gov"},
]

# In-memory storage lists
complaints = []
status_history = []
departments = DEPARTMENTS.copy()

# ── Initial Mock Data ─────────────────────────────────────────────────────────

def seed_in_memory():
    # System starts with an empty list for a clean state.
    # To re-add mock data, put sample_tasks back here.
    return

# Run seed on import
seed_in_memory()

# ── Database Mock Object ──────────────────────────────────────────────────────

class MockDB:
    def __init__(self):
        self.complaints = complaints
        self.departments = departments
        self.status_history = status_history

_db_instance = MockDB()

def get_db():
    return _db_instance
