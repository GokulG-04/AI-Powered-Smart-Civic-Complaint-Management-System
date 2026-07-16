from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List
import uuid

from backend.database import get_db
from backend import models
from backend.ai.classifier import classify_complaint
from backend.ai.priority import detect_priority

router = APIRouter(prefix="/complaints", tags=["Complaints"])


# ── Pydantic Schemas ──────────────────────────────────────────────────────────

class ComplaintSubmit(BaseModel):
    title: str
    description: str
    location: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    citizen_name: Optional[str] = None
    citizen_email: Optional[str] = None
    citizen_phone: Optional[str] = None


class StatusUpdate(BaseModel):
    complaint_id: str
    status: str
    note: Optional[str] = None
    updated_by: Optional[str] = "System"


# ── Helpers ───────────────────────────────────────────────────────────────────

DEPARTMENT_EMAILS = {
    "Sanitation Department": "sanitationgov@gmail.com",
    "Water Supply Department": "waterxsupply21@gmail.com",
    "Healthcare Department": "healthcarexgov@gmail.com"
}

def get_or_create_department(db, name: str):
    target_email = DEPARTMENT_EMAILS.get(name, f"{name.lower().replace(' ', '.')}@civic.gov")
    dept = next((d for d in db.departments if d["name"] == name), None)
    if not dept:
        dept = models.Department.create(name=name, email=target_email)
        dept["id"] = f"dept_{len(db.departments) + 1}"
        db.departments.append(dept)
    elif dept.get("email") != target_email:
        dept["email"] = target_email
    return dept


# ── Routes ────────────────────────────────────────────────────────────────────

@router.post("/submit")
def submit_complaint(payload: ComplaintSubmit, db = Depends(get_db)):
    full_text = f"{payload.title} {payload.description}"

    # AI classification
    classification = classify_complaint(full_text)
    priority = detect_priority(full_text)

    # Find or create department
    dept = get_or_create_department(db, classification["department"])

    from backend.ai.extractor import extract_location_details
    extracted = extract_location_details(payload.description)

    # Assign coordinates: Use payload if present, otherwise extracted, otherwise random
    lat = payload.latitude if payload.latitude is not None else extracted["latitude"]
    lng = payload.longitude if payload.longitude is not None else extracted["longitude"]
    
    # Final fallback if extraction also found nothing
    if lat is None or lng is None:
        import random
        lat = 28.6139 + random.uniform(-0.02, 0.02)
        lng = 77.2090 + random.uniform(-0.02, 0.02)

    # Create complaint
    complaint = models.Complaint.create(
        title=payload.title,
        description=payload.description,
        category=classification["category"],
        department_id=dept["id"],
        priority=priority,
        status="Submitted",
        location=payload.location or extracted["location_name"],
        latitude=lat,
        longitude=lng,
        citizen_name=payload.citizen_name,
        citizen_email=payload.citizen_email,
        citizen_phone=payload.citizen_phone,
        ai_confidence=classification["confidence"],
        rpa_triggered="false",
    )
    db.complaints.append(complaint)

    # Initial status history
    history = models.StatusHistory.create(
        complaint_id=complaint["complaint_id"],
        status="Submitted",
        note="Complaint received and queued for AI classification.",
        updated_by="System",
    )
    db.status_history.append(history)

    # Classified status history
    history2 = models.StatusHistory.create(
        complaint_id=complaint["complaint_id"],
        status="Classified",
        note=f"AI classified as '{classification['category']}' with {round(classification['confidence']*100)}% confidence. Routed to {dept['name']}.",
        updated_by="AI Engine",
    )
    db.status_history.append(history2)
    
    # Update complaint status
    complaint["status"] = "Classified"
    complaint["updated_at"] = datetime.utcnow()

    # Trigger email notification to the department
    from backend.utils.email_sender import send_department_email
    
    complaint_data = {
        "complaint_id": complaint["complaint_id"],
        "title": complaint["title"],
        "description": complaint["description"],
        "category": complaint["category"],
        "priority": complaint["priority"],
        "location": complaint["location"]
    }
    
    send_department_email(dept["email"], complaint_data)

    return {
        "success": True,
        "complaint_id": complaint["complaint_id"],
        "category": classification["category"],
        "department": dept["name"],
        "priority": priority,
        "confidence": classification["confidence"],
        "message": f"Complaint registered and routed to {dept['name']}",
    }


@router.get("/")
def list_complaints(
    status: Optional[str] = None,
    category: Optional[str] = None,
    priority: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    db = Depends(get_db),
):
    res_list = db.complaints
    if status:
        res_list = [c for c in res_list if c["status"] == status]
    if category:
        res_list = [c for c in res_list if c["category"] == category]
    if priority:
        res_list = [c for c in res_list if c["priority"] == priority]
    
    # Sort by created_at desc
    res_list = sorted(res_list, key=lambda x: x["created_at"], reverse=True)
    
    # Paging
    paged = res_list[skip : skip + limit]
    
    result = []
    for c in paged:
        dept = next((d for d in db.departments if d["id"] == c.get("department_id")), None)
        result.append({
            "id": c["complaint_id"], # Use complaint_id as unique key for frontend
            "complaint_id": c["complaint_id"],
            "title": c["title"],
            "description": c["description"],
            "category": c.get("category"),
            "department": dept["name"] if dept else "N/A",
            "priority": c.get("priority"),
            "status": c.get("status"),
            "location": c.get("location"),
            "latitude": c.get("latitude"),
            "longitude": c.get("longitude"),
            "citizen_name": c.get("citizen_name"),
            "ai_confidence": c.get("ai_confidence"),
            "rpa_triggered": c.get("rpa_triggered"),
            "created_at": c["created_at"].isoformat() + "Z" if c.get("created_at") else None,
            "resolved_at": c["resolved_at"].isoformat() + "Z" if c.get("resolved_at") else None,
        })
    return result


@router.get("/track/{complaint_id}")
def track_complaint(complaint_id: str, db = Depends(get_db)):
    complaint = next((c for c in db.complaints if c["complaint_id"] == complaint_id), None)
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")

    history = [h for h in db.status_history if h["complaint_id"] == complaint_id]
    history = sorted(history, key=lambda x: x["timestamp"])
    
    dept = next((d for d in db.departments if d["id"] == complaint.get("department_id")), None)

    return {
        "complaint_id": complaint["complaint_id"],
        "title": complaint["title"],
        "description": complaint["description"],
        "category": complaint.get("category"),
        "department": dept["name"] if dept else "N/A",
        "priority": complaint.get("priority"),
        "status": complaint.get("status"),
        "location": complaint.get("location"),
        "citizen_name": complaint.get("citizen_name"),
        "ai_confidence": complaint.get("ai_confidence"),
        "rpa_triggered": complaint.get("rpa_triggered"),
        "created_at": complaint["created_at"].isoformat() + "Z" if complaint.get("created_at") else None,
        "resolved_at": complaint["resolved_at"].isoformat() + "Z" if complaint.get("resolved_at") else None,
        "history": [
            {
                "status": h["status"],
                "note": h.get("note"),
                "updated_by": h.get("updated_by"),
                "timestamp": h["timestamp"].isoformat() + "Z",
            }
            for h in history
        ],
    }


@router.put("/update-status")
def update_status(payload: StatusUpdate, db = Depends(get_db)):
    complaint = next((c for c in db.complaints if c["complaint_id"] == payload.complaint_id), None)
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")

    complaint["status"] = payload.status
    complaint["updated_at"] = datetime.utcnow()
    
    if payload.status == "Resolved":
        complaint["resolved_at"] = datetime.utcnow()

    history = models.StatusHistory.create(
        complaint_id=payload.complaint_id,
        status=payload.status,
        note=payload.note or f"Status updated to {payload.status}",
        updated_by=payload.updated_by or "System",
    )
    db.status_history.append(history)

    return {"success": True, "complaint_id": payload.complaint_id, "new_status": payload.status}
