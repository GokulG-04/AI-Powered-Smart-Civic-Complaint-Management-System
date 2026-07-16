from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from backend.database import get_db
from backend import models

# ── Mock Data Models ──────────────────────────────────────────────────────────
# All data is now handled via in-memory structures in `database.py`.

router = APIRouter(prefix="/rpa", tags=["RPA Integration"])


class RPAUpdate(BaseModel):
    complaint_id: str
    status: str
    note: Optional[str] = None


@router.get("/trigger")
def rpa_trigger(db = Depends(get_db)):
    """
    UiPath polls this endpoint to fetch complaints that are queued for processing.
    Only returns 'Classified' complaints that haven't been RPA-triggered yet.
    """
    pending = [c for c in db.complaints if c["status"] == "Classified" and c["rpa_triggered"] == "false"]

    result = []
    for c in pending:
        dept = next((d for d in db.departments if d["id"] == c.get("department_id")), None)
        result.append({
            "complaint_id": c["complaint_id"],
            "title": c["title"],
            "description": c["description"],
            "category": c.get("category"),
            "department": dept["name"] if dept else "N/A",
            "department_email": dept["email"] if dept else "",
            "priority": c.get("priority"),
            "citizen_email": c.get("citizen_email"),
            "citizen_name": c.get("citizen_name"),
            "location": c.get("location"),
        })
        # Mark as triggered so bot doesn't re-process
        c["rpa_triggered"] = "true"

    return {"count": len(result), "complaints": result}


@router.post("/update")
def rpa_update(payload: RPAUpdate, db = Depends(get_db)):
    """
    UiPath posts back status updates after processing complaints.
    """
    complaint = next((c for c in db.complaints if c["complaint_id"] == payload.complaint_id), None)

    if not complaint:
        return {"success": False, "error": "Complaint not found"}

    complaint["status"] = payload.status
    complaint["updated_at"] = datetime.utcnow()

    history = models.StatusHistory.create(
        complaint_id=payload.complaint_id,
        status=payload.status,
        note=payload.note or f"Status updated by RPA Bot to {payload.status}",
        updated_by="UiPath RPA Bot",
    )
    db.status_history.append(history)

    return {"success": True, "complaint_id": payload.complaint_id, "new_status": payload.status}
