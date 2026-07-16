import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
import re

# ─────────────────────────────────────────────────────────────────────────────
# Training Data — civic complaint samples labeled with category + department
# ─────────────────────────────────────────────────────────────────────────────
TRAINING_DATA = [
    # Sanitation
    ("garbage not collected for days", "Sanitation"),
    ("trash piling up on the street", "Sanitation"),
    ("waste bin is overflowing", "Sanitation"),
    ("sewage water on the road", "Sanitation"),
    ("open drain causing smell", "Sanitation"),
    ("no dustbin in the locality", "Sanitation"),
    ("dead animal on the road not removed", "Sanitation"),
    ("waste dumped near playground", "Sanitation"),
    ("municipal workers not coming for garbage", "Sanitation"),
    ("stray pets eating garbage", "Sanitation"),
    ("littering on road corner", "Sanitation"),
    ("rotting vegetables smell from drain", "Sanitation"),
    ("biomedical waste dumped outside hospital", "Sanitation"),
    ("construction debris blocking footpath", "Sanitation"),

    # Electricity
    ("street light not working since last week", "Electricity"),
    ("frequent power cuts in our area", "Electricity"),
    ("electricity pole is leaning and dangerous", "Electricity"),
    ("transformer is making loud noise", "Electricity"),
    ("power line fallen on road", "Electricity"),
    ("no electricity supply for 12 hours", "Electricity"),
    ("electric wire hanging loose", "Electricity"),
    ("high voltage fluctuation damaging appliances", "Electricity"),
    ("meter reading not done for 3 months", "Electricity"),
    ("unauthorized connection taken by neighbor", "Electricity"),
    ("faulty streetlight causing accidents at night", "Electricity"),
    ("area is dark no lights working", "Electricity"),
    ("electricity bill is incorrect", "Electricity"),

    # Water
    ("no water supply since 2 days", "Water"),
    ("water pipe burst on main road", "Water"),
    ("contaminated water coming from tap", "Water"),
    ("water supply irregular and low pressure", "Water"),
    ("pipeline leakage causing waterlogging", "Water"),
    ("drinking water tastes like chemicals", "Water"),
    ("water tanker not coming on schedule", "Water"),
    ("borewell water is yellowish", "Water"),
    ("water shortage in summer months", "Water"),
    ("tap water smells like sewage", "Water"),
    ("water connection wrongly disconnected", "Water"),
    ("no water in apartment for 3 days", "Water"),

    # Roads
    ("big pothole on main road near school", "Roads"),
    ("road divider broken and dangerous", "Roads"),
    ("road is badly damaged after rain", "Roads"),
    ("speed breaker not visible causing accidents", "Roads"),
    ("road marking faded not visible at night", "Roads"),
    ("footpath broken pedestrians walking on road", "Roads"),
    ("open manhole on the road", "Roads"),
    ("road construction incomplete for months", "Roads"),
    ("encroachment on public road by shop", "Roads"),
    ("traffic signal not working at junction", "Roads"),
    ("heavy digging on road not repaired", "Roads"),
    ("bridge has cracks and is dangerous", "Roads"),

    # Noise
    ("loud music party at night disturbing sleep", "Noise"),
    ("factory making noise entire night", "Noise"),
    ("loudspeaker used beyond permitted hours", "Noise"),
    ("construction work noise during exam time", "Noise"),
    ("bar playing music at 3am", "Noise"),
    ("dogs barking continuously all night", "Noise"),
    ("neighbor playing drums at midnight", "Noise"),
    ("vehicle horns on road very loud", "Noise"),
    ("generator noise causing disturbance", "Noise"),

    # Healthcare
    ("hospital staff misbehaving with patients", "Healthcare"),
    ("medicines not available at government hospital", "Healthcare"),
    ("dead body not handled properly in hospital", "Healthcare"),
    ("ambulance not responding to calls", "Healthcare"),
    ("vaccination camp not organized this month", "Healthcare"),
    ("health center closed during working hours", "Healthcare"),
    ("illegal medical shop operating", "Healthcare"),
    ("doctor not visiting PHC regularly", "Healthcare"),

    # Other
    ("tree fell on my car please remove", "Other"),
    ("illegal parking blocking main gate", "Other"),
    ("stray dogs attacking children", "Other"),
    ("unauthorized construction in residential area", "Other"),
    ("park benches broken", "Other"),
    ("public toilet not cleaned", "Other"),
    ("fire hydrant damaged", "Other"),
    ("encroachment on footpath", "Other"),
]

DEPARTMENT_MAP = {
    "Sanitation":  "Sanitation Department",
    "Electricity": "Electricity Department",
    "Water":       "Water Supply Department",
    "Roads":       "Roads & Infrastructure Department",
    "Noise":       "Noise Pollution Control",
    "Healthcare":  "Healthcare Department",
    "Other":       "General Administration",
}

# ─────────────────────────────────────────────────────────────────────────────
# Build & train model at import time
# ─────────────────────────────────────────────────────────────────────────────
texts, labels = zip(*TRAINING_DATA)

pipeline = Pipeline([
    ("tfidf", TfidfVectorizer(
        ngram_range=(1, 2),
        max_features=5000,
        sublinear_tf=True,
        stop_words="english",
    )),
    ("clf", LogisticRegression(
        max_iter=1000,
        C=5.0,
        solver="lbfgs",
    )),
])

pipeline.fit(texts, labels)


def classify_complaint(text: str) -> dict:
    """
    Classify a complaint text.
    Returns category, department, confidence (0-1).
    """
    text = re.sub(r'\s+', ' ', text.strip().lower())
    proba = pipeline.predict_proba([text])[0]
    classes = pipeline.classes_
    top_idx = int(np.argmax(proba))
    category = classes[top_idx]
    confidence = float(proba[top_idx])
    department = DEPARTMENT_MAP.get(category, "General Administration")

    # Build sorted suggestions list
    suggestions = sorted(
        [{"category": c, "confidence": round(float(p), 3)} for c, p in zip(classes, proba)],
        key=lambda x: x["confidence"],
        reverse=True,
    )

    return {
        "category": category,
        "department": department,
        "confidence": round(confidence, 3),
        "suggestions": suggestions[:3],
    }
