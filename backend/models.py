from datetime import datetime
import uuid

def generate_complaint_id():
    return "CMP-" + str(uuid.uuid4())[:8].upper()

# Since we are moving to MongoDB, we can use simple dictionaries or Pydantic models.
# For now, let's keep the helper functions and structure.

class Department:
    @staticmethod
    def create(name: str, email: str, phone: str = None, head: str = None):
        return {
            "name": name,
            "email": email,
            "phone": phone,
            "head": head,
            "created_at": datetime.utcnow()
        }

class Complaint:
    @staticmethod
    def create(title, description, category, department_id, priority="MEDIUM", 
               status="Submitted", location=None, latitude=None, longitude=None,
               citizen_name=None, citizen_email=None, citizen_phone=None,
               image_path=None, ai_confidence=None, rpa_triggered="false"):
        return {
            "complaint_id": generate_complaint_id(),
            "title": title,
            "description": description,
            "category": category,
            "department_id": department_id,
            "priority": priority,
            "status": status,
            "location": location,
            "latitude": latitude,
            "longitude": longitude,
            "citizen_name": citizen_name,
            "citizen_email": citizen_email,
            "citizen_phone": citizen_phone,
            "image_path": image_path,
            "ai_confidence": ai_confidence,
            "rpa_triggered": rpa_triggered,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            "resolved_at": None
        }

class StatusHistory:
    @staticmethod
    def create(complaint_id, status, note=None, updated_by="System"):
        return {
            "complaint_id": complaint_id,
            "status": status,
            "note": note,
            "updated_by": updated_by,
            "timestamp": datetime.utcnow()
        }
