import re

# Keywords that trigger HIGH priority
URGENT_KEYWORDS = [
    "urgent", "emergency", "accident", "danger", "dangerous", "fire",
    "flood", "death", "dead", "injury", "injured", "critical", "severe",
    "electrocution", "collapse", "explosion", "gas leak", "poisoning",
    "attack", "bleeding", "unconscious", "helpless", "stuck", "trapped",
]

MEDIUM_KEYWORDS = [
    "broken", "damaged", "leaking", "overflow", "blocked", "broken",
    "smell", "contaminated", "irregular", "no supply", "not working",
]


def detect_priority(text: str) -> str:
    """
    Detect complaint priority from text.
    Returns 'HIGH', 'MEDIUM', or 'LOW'.
    """
    text_lower = text.lower()
    words = re.findall(r'\b\w+\b', text_lower)

    for kw in URGENT_KEYWORDS:
        if kw in text_lower:
            return "HIGH"

    for kw in MEDIUM_KEYWORDS:
        if kw in text_lower:
            return "MEDIUM"

    return "LOW"
