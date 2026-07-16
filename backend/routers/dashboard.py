from fastapi import APIRouter, Depends
from datetime import datetime, timedelta
from collections import Counter
from backend.database import get_db

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats")
def get_stats(db = Depends(get_db)):
    total = len(db.complaints)
    resolved = len([c for c in db.complaints if c["status"] == "Resolved"])
    in_progress = len([c for c in db.complaints if c["status"] == "In Progress"])
    submitted = len([c for c in db.complaints if c["status"] == "Submitted"])
    classified = len([c for c in db.complaints if c["status"] == "Classified"])

    # Priority breakdown
    prio_counts = Counter(c["priority"] for c in db.complaints)
    
    # Category breakdown
    cat_counts = Counter(c["category"] for c in db.complaints)
    cat_breakdown = [{"category": cat or "Unknown", "count": count} for cat, count in cat_counts.items()]

    # Department breakdown
    dept_counts = Counter(c["department_id"] for c in db.complaints)
    dept_breakdown = []
    for d_id, count in dept_counts.items():
        dept_obj = next((d for d in db.departments if d["id"] == d_id), None)
        dept_name = dept_obj["name"] if dept_obj else "N/A"
        dept_breakdown.append({"department": dept_name, "count": count})

    # Last 7 days trend
    trend = []
    now = datetime.utcnow()
    for i in range(6, -1, -1):
        day = now - timedelta(days=i)
        day_str = day.strftime("%Y-%m-%d")
        count = len([c for c in db.complaints if c["created_at"].strftime("%Y-%m-%d") == day_str])
        trend.append({"date": day.strftime("%b %d"), "count": count})

    # Average resolution time (hours) for resolved complaints
    resolved_complaints = [c for c in db.complaints if c["status"] == "Resolved" and c.get("resolved_at")]
    
    if resolved_complaints:
        total_hours = sum(
            (c["resolved_at"] - c["created_at"]).total_seconds() / 3600
            for c in resolved_complaints
        )
        avg_resolution_hours = round(total_hours / len(resolved_complaints), 1)
    else:
        avg_resolution_hours = 0

    return {
        "total": total,
        "resolved": resolved,
        "in_progress": in_progress,
        "submitted": submitted,
        "classified": classified,
        "resolution_rate": round((resolved / total * 100) if total > 0 else 0, 1),
        "avg_resolution_hours": avg_resolution_hours,
        "priority": {
            "HIGH": prio_counts.get("HIGH", 0),
            "MEDIUM": prio_counts.get("MEDIUM", 0),
            "LOW": prio_counts.get("LOW", 0)
        },
        "categories": cat_breakdown,
        "departments": dept_breakdown,
        "trend": trend,
    }
