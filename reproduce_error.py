import requests
import json

def test_submit():
    url = "http://localhost:8000/complaints/submit"
    payload = {
        "title": "Complaint about water supply",
        "description": "The water in our locality is coming out yellowish and smells bad.",
        "citizen_name": "Test User",
        "citizen_email": "test@example.com",
        "location": "Test Location"
    }
    
    print(f"Sending request to {url}...")
    try:
        response = requests.post(url, json=payload)
        print(f"Status Code: {response.status_code}")
        try:
            print("Response JSON:")
            print(json.dumps(response.json(), indent=2))
        except:
            print("Response Text (Not JSON):")
            print(response.text)
    except Exception as e:
        print(f"Request failed: {e}")

if __name__ == "__main__":
    test_submit()
