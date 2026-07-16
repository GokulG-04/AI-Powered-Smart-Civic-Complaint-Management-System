from fastapi import APIRouter
from pydantic import BaseModel
from backend.ai.classifier import classify_complaint
from backend.ai.priority import detect_priority

router = APIRouter(prefix="/classify", tags=["AI Classification"])


class ClassifyRequest(BaseModel):
    text: str


@router.post("/")
def classify(payload: ClassifyRequest):
    if not payload.text or len(payload.text.strip()) < 5:
        return {"error": "Text too short to classify"}

    result = classify_complaint(payload.text)
    priority = detect_priority(payload.text)
    result["priority"] = priority
    return result
