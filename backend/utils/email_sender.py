import smtplib
import ssl
from email.message import EmailMessage
import os

# Using the same credentials as IMAP reader
SMTP_SERVER = "smtp.gmail.com"
SMTP_PORT = 465  # For SSL
SENDER_EMAIL = "public.grievance.tamilnadu@gmail.com"
SENDER_PASSWORD = "smjzzwpqbqcyjrzc"

def send_department_email(to_email: str, complaint_data: dict) -> bool:
    """
    Sends an email to the designated department regarding a new complaint.
    Returns True if sent successfully, False otherwise.
    """
    if not to_email or "@" not in to_email:
        print(f"⚠️ Invalid email address: {to_email}. Skipping email notification.")
        return False
        
    subject = f"[URGENT - {complaint_data.get('priority', 'MEDIUM')}] New Civic Complaint: {complaint_data.get('title')}"
    
    body = f"""
    <html>
      <body style="font-family: Arial, sans-serif; color: #333;">
        <h2 style="color: #0056b3;">New Civic Complaint Received</h2>
        <p>A new complaint has been automatically routed to your department based on AI classification.</p>
        
        <table style="border-collapse: collapse; width: 100%; max-width: 600px; margin-top: 20px;">
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold; background-color: #f8f9fa;">Complaint ID</td>
            <td style="padding: 8px; border: 1px solid #ddd;">{complaint_data.get('complaint_id')}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold; background-color: #f8f9fa;">Category</td>
            <td style="padding: 8px; border: 1px solid #ddd;">{complaint_data.get('category')}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold; background-color: #f8f9fa;">Priority</td>
            <td style="padding: 8px; border: 1px solid #ddd; color: {'red' if complaint_data.get('priority') == 'HIGH' else 'orange' if complaint_data.get('priority') == 'MEDIUM' else 'green'}; font-weight: bold;">
                {complaint_data.get('priority')}
            </td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold; background-color: #f8f9fa;">Location</td>
            <td style="padding: 8px; border: 1px solid #ddd;">{complaint_data.get('location', 'Not specified')}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold; background-color: #f8f9fa;">Description</td>
            <td style="padding: 8px; border: 1px solid #ddd;">{complaint_data.get('description')}</td>
          </tr>
        </table>
        
        <br>
        <p style="font-size: 0.9em; color: #666;">
           Sent by the <strong>AI-Powered Smart Civic Complaint Management System</strong>.
        </p>
      </body>
    </html>
    """

    msg = EmailMessage()
    msg['Subject'] = subject
    msg['From'] = f"Gov AI Assistant <{SENDER_EMAIL}>"
    msg['To'] = to_email
    msg.set_content("Please enable HTML to view this message.")
    msg.add_alternative(body, subtype='html')

    context = ssl.create_default_context()

    try:
        print(f"📧 Attempting to send email to {to_email}...")
        with smtplib.SMTP_SSL(SMTP_SERVER, SMTP_PORT, context=context) as server:
            server.login(SENDER_EMAIL, SENDER_PASSWORD)
            server.send_message(msg)
        print(f"✅ Successfully sent email to {to_email}")
        return True
    except Exception as e:
        print(f"❌ Failed to send email to {to_email}: {str(e)}")
        return False
