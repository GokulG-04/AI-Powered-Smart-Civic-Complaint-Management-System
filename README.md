# RPAIA3 - AI-Powered Smart Civic Complaint Management System

![System Overview](https://img.shields.io/badge/System-Civic_Complaint_Management-blue)
![Backend](https://img.shields.io/badge/Backend-FastAPI-009688)
![Frontend](https://img.shields.io/badge/Frontend-React_19-blue)
![RPA](https://img.shields.io/badge/RPA-UiPath-fa4616)

This project is a comprehensive **Smart Civic Complaint Management System** designed to streamline how civic issues (e.g., potholes, streetlights, garbage) are reported, categorized, prioritized, and routed to the correct departments. By leveraging AI (Natural Language Processing) and RPA (Robotic Process Automation), the system drastically reduces manual intervention, speeds up processing, and ensures citizens get timely updates.

---

## 🌟 Key Features

1. **Intelligent Complaint Routing (AI)**
   - Automatically categorizes new complaints using Scikit-Learn (NLP).
   - Determines priority (e.g., Low, Medium, High) based on severity and historical patterns.

2. **Automated Workflows (RPA - UiPath)**
   - A UiPath bot securely fetches pending complaints from the backend.
   - Automatically emails relevant departments to assign tickets.
   - Logs activities to Excel / databases and updates the status of each complaint to "In Progress".

3. **Modern Frontend**
   - Built with **React 19** and **Tailwind CSS v4**.
   - Interactive GIS Maps via **Leaflet** to visualize complaint locations.
   - Real-time dashboards mapped by **Recharts** for civic authorities to see analytics.

4. **Scalable Backend API**
   - High-performance, asynchronous REST API using **FastAPI**.
   - Documented automatically with Swagger UI.
   - Handles image/attachment uploads for concrete proof of complaints.

---

## 🛠️ Technology Stack

### Backend
- **Python 3.10+**
- **FastAPI** (REST framework)
- **Scikit-Learn & Numpy** (AI/ML capabilities)
- **Pydantic** (Data validation)

### Frontend
- **React 19**
- **Vite** (Build tool)
- **Tailwind CSS 4.x** (Styling)
- **Framer Motion** (Interactions and animations)
- **React-Leaflet** (Map Integration)
- **Recharts** (Analytics visualization)

### RPA (Robotic Process Automation)
- **UiPath Studio & Orchestrator**
- Integrates via HTTP Requests with the backend API.
- Automates Excel and SMTP Emails.

---

## 📂 Project Structure

```text
├── backend/                  # FastAPI Application
│   ├── main.py               # Main API entrypoint
│   ├── models.py             # Database and Pydantic models
│   ├── routers/              # API Endpoints (classify, complaints, rpa, etc.)
│   ├── ai/                   # AI Logic (classifier, extractor, priority)
│   ├── requirements.txt      # Python dependencies
│   └── utils/                # Helper utilities (e.g., email_sender)
├── frontend/                 # React Application
│   ├── src/
│   │   ├── api/              # Axios client implementations
│   │   ├── pages/            # Frontend pages (Dashboard, Submit, MapView, Inbox)
│   │   ├── index.css         # Tailwind initialization
│   │   └── App.jsx           # Main routing
│   ├── package.json          # Node dependencies
│   └── vite.config.js        # Vite configuration
├── uipath/                   # RPA Automation Components
│   ├── sample_variables.json # Dummy test data for RPA triggers
│   └── workflow_description.md # Comprehensive instructions to set up the UiPath Bot
├── uploads/                  # Directory where user complaint attachments scale
├── .gitignore                # Global gitignore configuration
└── README.md                 # This file
```

---

## 🚀 Getting Started

### 1. Backend Setup

1. Navigate to the `backend` folder.
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv .venv
   # Windows
   .venv\Scripts\activate
   # macOS/Linux
   source .venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the server (runs on `http://localhost:8000`):
   ```bash
   python -m uvicorn backend.main:app --reload
   ```

### 2. Frontend Setup

1. Navigate to the `frontend` folder.
2. Install npm packages:
   ```bash
   npm install
   ```
3. Run the development server (runs on `http://localhost:5173`):
   ```bash
   npm run dev
   ```

### 3. Setting up RPA Bot (UiPath)

1. Open **UiPath Studio**.
2. Create a new sequence and install packages: `UiPath.WebAPI.Activities`, `UiPath.Excel.Activities`, `UiPath.Mail.Activities`.
3. Read the exact implementation details located in `uipath/workflow_description.md`.
4. Ensure the Python backend is running so the RPA bot can perform `GET` & `POST` via the API endpoint (`http://localhost:8000/rpa/trigger`).

---

## 📖 API Documentation

Once the backend is running, the interactive API documentation can be accessed locally via:
- **Swagger UI:** [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc:** [http://localhost:8000/redoc](http://localhost:8000/redoc)

---

## 🤝 Contribution Guidelines
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

*This project attempts to bridge the gap between citizens reporting city problems and municipal authorities efficiently resolving them utilizing AI and automation.*
