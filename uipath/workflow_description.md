# UiPath RPA Workflow — Civic Complaint Management System

## Overview
The UiPath bot automates the routing and status-update lifecycle for civic complaints.
It runs as a scheduled job (every 15 minutes) or is triggered via the backend API.

---

## Workflow Steps

### 1. Fetch Pending Complaints
- **Activity**: HTTP Request
- **Method**: GET
- **URL**: `http://localhost:8000/rpa/trigger`
- **Output**: JSON array of complaints ready for processing

### 2. Loop Through Complaints
- **Activity**: For Each (complaints list)
- For each complaint:

  #### 2a. Send Department Email
  - **Activity**: Send SMTP Mail Message (Outlook)
  - **To**: `complaint["department_email"]`
  - **CC**: `complaint["citizen_email"]` (if available)
  - **Subject**: `[Priority: {complaint.priority}] New Complaint - {complaint.category}: {complaint.complaint_id}`
  - **Body**: HTML template (see below)

  #### 2b. Log to Excel Sheet
  - **Activity**: Excel Application Scope + Append Row
  - **File**: `complaints_log.xlsx`
  - **Columns**: Date | Complaint ID | Title | Category | Department | Priority | Status

  #### 2c. Update Backend Status
  - **Activity**: HTTP Request
  - **Method**: POST
  - **URL**: `http://localhost:8000/rpa/update`
  - **Body**:
    ```json
    {
      "complaint_id": "{complaint.complaint_id}",
      "status": "In Progress",
      "note": "Complaint forwarded to department via RPA Bot. Email sent."
    }
    ```

### 3. Final Log
- **Activity**: Log Message (Information)
- **Message**: `Processed {count} complaints successfully.`

---

## Email Template (HTML)

```html
<html>
<body style="font-family: Arial; color: #333;">
  <h2 style="color: #e74c3c;">🚨 New Civic Complaint Assigned</h2>
  <table border="1" cellpadding="8" style="border-collapse: collapse; width: 100%;">
    <tr><th>Complaint ID</th><td>{complaint_id}</td></tr>
    <tr><th>Title</th><td>{title}</td></tr>
    <tr><th>Category</th><td>{category}</td></tr>
    <tr><th>Priority</th><td style="color: red;">{priority}</td></tr>
    <tr><th>Description</th><td>{description}</td></tr>
    <tr><th>Location</th><td>{location}</td></tr>
    <tr><th>Citizen</th><td>{citizen_name}</td></tr>
    <tr><th>Submitted</th><td>{created_at}</td></tr>
  </table>
  <p>Please take action within <strong>24 hours</strong> for HIGH priority complaints.</p>
  <p>Update complaint status at: <a href="http://localhost:8000/docs">System API</a></p>
</body>
</html>
```

---

## UiPath Variables

| Variable Name       | Type   | Description                              |
|---------------------|--------|------------------------------------------|
| `apiBaseUrl`        | String | Backend URL (default: localhost:8000)    |
| `complaintsJson`    | String | JSON response from /rpa/trigger          |
| `complaintsList`    | List   | Deserialized complaint objects           |
| `currentComplaint`  | Object | Current complaint in loop                |
| `emailSubject`      | String | Constructed email subject                |
| `processedCount`    | Int32  | Number of processed complaints           |

---

## Scheduling
Configure the bot in UiPath Orchestrator:
- **Trigger**: Time-based (every 15 minutes)
- **OR**: Triggered by backend after complaint submission via Orchestrator API

---

## Setup Steps in UiPath Studio

1. Open UiPath Studio → New Process → "CivicComplaintBot"
2. Add NuGet packages: `UiPath.WebAPI.Activities`, `UiPath.Excel.Activities`, `UiPath.Mail.Activities`
3. Create sequence per the steps above
4. Configure SMTP settings (Gmail/Outlook) in `Send SMTP Mail` activity
5. Set `apiBaseUrl` variable to your deployed backend URL
6. Publish to Orchestrator and schedule
