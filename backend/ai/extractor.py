import re
import random

# Mock Geocoding Data for Demo (Centered around New Delhi)
# In a real app, you would use Google Maps Geocoding API or Nominatim
LANDMARKS = {
    "sector 5": (28.6250, 77.0850),
    "sector 12": (28.5900, 77.0500),
    "connaught place": (28.6315, 77.2167),
    "india gate": (28.6129, 77.2295),
    "karol bagh": (28.6550, 77.1888),
    "hauz khas": (28.5494, 77.2001),
    "rohini": (28.7041, 77.1025),
    "dwarka": (28.5823, 77.0500),
    "nehru place": (28.5485, 77.2515),
    "chandni chowk": (28.6652, 77.2324),
    "saket": (28.5244, 77.2104),
    "vasant vihar": (28.5606, 77.1615),
}

def extract_location_details(text: str) -> dict:
    """
    Extracts location name and mock GPS coordinates from text.
    """
    text_lower = text.lower()
    
    # Simple extraction logic: Look for "near", "at", "in", "from" followed by words
    # or look for pre-defined landmarks
    found_location = "City Region"
    lat, lng = None, None
    
    # 1. Check for specific landmarks first
    for marker, coords in LANDMARKS.items():
        if marker in text_lower:
            found_location = marker.title()
            lat, lng = coords
            # Add small jitter so multiple complaints in same area don't overlap perfectly
            lat += random.uniform(-0.005, 0.005)
            lng += random.uniform(-0.005, 0.005)
            break
            
    # 2. If no landmark found, try a generic regex for "near [Location]"
    if found_location == "City Region":
        match = re.search(r'(?:near|at|in|area of|location:)\s+([a-z0-9\s]{3,20})(?:\.|\,|$)', text_lower)
        if match:
            found_location = match.group(1).strip().title()
    
    return {
        "location_name": found_location,
        "latitude": lat,
        "longitude": lng
    }
