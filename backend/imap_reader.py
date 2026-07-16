import imaplib
import email
import time
import requests
from email.header import decode_header
import re

# ==========================================
# ⚙️ CONFIGURATION
# ==========================================
# 1. Enter your Gmail address
IMAP_USER = "public.grievance.tamilnadu@gmail.com"

# 2. Enter your 16-character Google App Password (no spaces)
# Get this from: https://myaccount.google.com/apppasswords
IMAP_PASS = "smjzzwpqbqcyjrzc"

IMAP_SERVER = "imap.gmail.com"
API_URL = "http://localhost:8000/complaints/submit"

def clean_text(text):
    """Removes extra whitespace and newlines."""
    return re.sub(r'\s+', ' ', str(text)).strip()

def process_email(msg):
    """Extracts subject, sender, and body from the email and posts to backend."""
    # Decode Subject
    subject, encoding = decode_header(msg["Subject"])[0]
    if isinstance(subject, bytes):
        subject = subject.decode(encoding if encoding else 'utf-8')
    
    # Check if this mail qualifies as a complaint
    if "complaint" not in subject.lower():
        return False
        
    # Get Sender
    sender = msg.get("From")
    sender_name = sender
    sender_email = sender
    
    # Parse generic "Name <email@domain.com>" format
    match = re.search(r'(.*)<(.*)>', sender)
    if match:
        sender_name = match.group(1).strip()
        sender_email = match.group(2).strip()

    # Get Email Body
    body = ""
    if msg.is_multipart():
        for part in msg.walk():
            # Extract plain text from multipart email
            if part.get_content_type() == "text/plain":
                try:
                    body = part.get_payload(decode=True).decode()
                except:
                    pass
    else:
        body = msg.get_payload(decode=True).decode()
        
    body = clean_text(body)

    print(f"\n📩 [NEW EMAIL DETECTED]")
    print(f"   Subject: {subject}")
    print(f"   From: {sender_name} ({sender_email})")
    
    # Send to Backend API
    payload = {
        "title": subject,
        "description": body[:500] if body else "No description provided", # Limit to 500 chars
        "citizen_name": sender_name,
        "citizen_email": sender_email,
        "location": "Reported via Email"
    }
    
    try:
        response = requests.post(API_URL, json=payload)
        if response.status_code == 200:
            res_data = response.json()
            print(f"   ✅ Successfully submitted to API!")
            print(f"   ➡️  ID: {res_data.get('complaint_id')} | Category: {res_data.get('category')} | Priority: {res_data.get('priority')}")
            return True
        else:
            print(f"   ❌ API Error: {response.text}")
            return False
    except Exception as e:
        print(f"   ❌ Request Error (Is the backend running?): {str(e)}")
        return False


def listen_for_emails():
    """Continuously polls the IMAP server for unread complaint emails."""
    print("⏳ Starting Email RPA Ingestion Worker...")
    print(f"📡 Connecting to {IMAP_SERVER} as {IMAP_USER}...")
    
    try:
        mail = imaplib.IMAP4_SSL(IMAP_SERVER)
        mail.login(IMAP_USER, IMAP_PASS)
        print("✅ Login successful! Listening for emails with subject 'Complaint'...")
    except Exception as e:
        print(f"❌ Login failed! Check your email and Google App Password. Error: {str(e)}")
        return

    while True:
        try:
            mail.select("inbox")
            
            # Search for UNSEEN emails
            status, messages = mail.search(None, "UNSEEN")
            email_ids = messages[0].split()
            
            if email_ids:
                for eid in email_ids:
                    # Fetch email content
                    res, msg_data = mail.fetch(eid, "(RFC822)")
                    for response_part in msg_data:
                        if isinstance(response_part, tuple):
                            msg = email.message_from_bytes(response_part[1])
                            
                            # Process the email
                            is_complaint = process_email(msg)
                            
                            if is_complaint:
                                # We successfully pushed to the backend, so we leave it marked as read.
                                # imaplib implicitly marks fetched emails as \Seen.
                                pass
                            else:
                                # If it wasn't a complaint, we can mark it UNREAD again if we wanted to
                                # But let's just let it be read so we don't spam loop.
                                pass
                                
        except Exception as e:
            print(f"⚠️ Error checking mail: {str(e)}")
            
        time.sleep(10) # Poll every 10 seconds

if __name__ == "__main__":
    listen_for_emails()
