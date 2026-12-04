# ClaimWise — AI-Powered Insurance Claims Assistant

**ClaimWise** is a full-stack insurance claims management application designed for a US Property and Casualty (P&C) insurance context. It combines interactive claims monitoring, automated preliminary assessments, and dashboard analytics to streamline the insurance claims workflow.

Built using **React, Node.js, Express, SQLite, and Google Gemini AI**, ClaimWise allows users to submit insurance claims, generate AI-powered assessments, manage claim statuses, and monitor claims through an interactive analytics dashboard.

### Live Demo

**[Launch ClaimWise](https://claimwise-ai-insurance-assistant.vercel.app/)**

**[View Source Code on GitHub](https://github.com/ishitabhoir/claimwise-ai-insurance-assistant)**

---

## Features

### 1. Interactive Claims Dashboard
- Monitor total submitted claims and aggregate claim value.
- Track claims under review and approved claims.
- Visualise monthly claim submission trends.
- Analyse claims by insurance category.
- View claim severity distribution.
- Filter claims by status and claim type.
- Update claim statuses directly from the dashboard.

### 2. AI-Powered Claim Analysis
Integrated with Google Gemini API to generate preliminary claim assessments.

- Automated claim summarisation.
- Insurance claim category identification.
- Preliminary severity classification.
- Preliminary fraud-risk indication.
- Keyword-based fallback classification when the AI service is unavailable.

### 3. Claim Management
- Submit new insurance claims.
- Associate claims with existing insurance policies.
- Validate claim amounts against policy coverage.
- Validate incident dates against policy periods.
- Store and retrieve claim information using SQLite.
- Manage claim statuses through REST APIs.

### 4. Backend Engineering
- RESTful API architecture.
- Parameterised SQL queries.
- SQLite database integration.
- Request validation and error handling.
- Automated backend testing using Jest and Supertest.
- Continuous integration using GitHub Actions.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite |
| Styling | CSS |
| HTTP Client | Axios |
| Icons | Lucide React |
| Data Visualisation | Recharts |
| Backend | Node.js, Express.js |
| Database | SQLite, better-sqlite3 |
| AI Integration | Google Gemini API |
| Testing | Jest, Supertest |
| Version Control | Git, GitHub |
| CI | GitHub Actions |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |

---

## Application Architecture

ClaimWise follows a layered architecture that separates the presentation layer, application logic, data storage, and AI processing.

```text
                  USER
                    |
                    v
             REACT FRONTEND
                    |
                    v
              EXPRESS API
                    |
          +---------+---------+
          |                   |
          v                   v
     AI SERVICE          SQLITE DATABASE
          |
          v
       GEMINI API
          |
          v
    AI ANALYSIS RESULT
          |
          v
     EXPRESS API
          |
          v
     SQLITE DATABASE
          |
          v
     REACT DASHBOARD
```

### Presentation Layer
React provides the user interface for:
- Claim submission.
- Claims monitoring.
- Status management.
- Dashboard analytics.
- AI assessment results.

### Application Layer
Node.js and Express handle:
- API requests and responses.
- Claim validation.
- Insurance policy verification.
- AI service integration.
- Database operations.
- Dashboard statistics.

### Data Layer
SQLite stores three primary entities:
- Customers
- Insurance Policies
- Insurance Claims

### AI Layer
The AI service sends claim information to Google Gemini to generate:
- Claim summaries.
- Claim category identification.
- Severity classifications.
- Preliminary fraud-risk indicators.

A keyword-based fallback mechanism supports claim processing when Gemini is unavailable.

---

## Dashboard Analytics

The dashboard uses Recharts to provide interactive visualisations.

| Visualisation | Purpose |
|---|---|
| Monthly Claims Trend | Tracks claim submissions over time |
| Claims by Type | Displays distribution across insurance categories |
| Severity Analysis | Compares claims across severity levels |
| Severity Distribution | Shows the proportion of claims by severity |

---

## Database Schema

### Customers

| Column | Type |
|---|---|
| id | INTEGER PRIMARY KEY |
| name | TEXT |
| email | TEXT |
| phone | TEXT |

### Policies

| Column | Type |
|---|---|
| id | INTEGER PRIMARY KEY |
| customer_id | INTEGER |
| policy_number | TEXT |
| policy_type | TEXT |
| coverage_amount | REAL |
| premium | REAL |
| start_date | TEXT |
| end_date | TEXT |
| status | TEXT |

### Claims

| Column | Type |
|---|---|
| id | INTEGER PRIMARY KEY |
| policy_id | INTEGER |
| description | TEXT |
| incident_date | TEXT |
| claim_amount | REAL |
| claim_type | TEXT |
| severity | TEXT |
| ai_summary | TEXT |
| fraud_risk | TEXT |
| status | TEXT |
| created_at | TEXT |

Foreign key relationships connect customers to policies and policies to claims.

---

## Getting Started

Follow these instructions to run ClaimWise locally.

### Prerequisites

Install the following:

- Node.js 20 or later.
- npm.
- Git.
- Google Gemini API key (optional).

Verify your installations:

```bash
node -v
npm -v
git --version
```

### 1. Clone the Repository

```bash
git clone https://github.com/ishitabhoir/claimwise-ai-insurance-assistant.git
cd claimwise-ai-insurance-assistant
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file using the provided example:

```powershell
Copy-Item .env.example .env
```

Configure your environment variables:

```env
PORT=5000
GEMINI_API_KEY=your_actual_api_key
GEMINI_MODEL=gemini-2.0-flash
DB_PATH=./insurance.db
FRONTEND_URL=http://localhost:5173
```

The Gemini API key is optional. Without it, the application uses the fallback classifier.

Start the backend:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open a second terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
```

Start the frontend:

```bash
npm run dev
```

Open the application:

```text
http://localhost:5173
```

The SQLite database and initial sample records are created automatically when the backend starts with a fresh database.

---

## Environment Variables

| Variable | Description |
|---|---|
| PORT | Backend server port |
| GEMINI_API_KEY | Google Gemini API key |
| GEMINI_MODEL | Gemini model identifier |
| DB_PATH | SQLite database location |
| FRONTEND_URL | Permitted frontend origin for CORS |

Never commit actual API keys or environment files to a public repository.

---

## REST API Documentation

### Base URL

Local development:

```text
http://localhost:5000/api
```

Production:

```text
https://claimwise-backend-69su.onrender.com/api
```

### Policies

**GET `/policies`**

Returns insurance policies with associated customer information.

### Claims

**GET `/claims`**

Retrieves insurance claims.

Optional filters:

```text
GET /claims?status=Approved
GET /claims?claim_type=Auto
GET /claims?status=Approved&claim_type=Auto
```

**POST `/claims`**

Creates a new insurance claim.

Example request:

```json
{
  "policy_id": 1,
  "description": "Vehicle damaged in a road collision.",
  "incident_date": "2026-10-12",
  "claim_amount": 4500
}
```

Returns the created claim with its AI assessment.

**PATCH `/claims/:id/status`**

Updates an existing claim's status.

Example request:

```json
{
  "status": "Approved"
}
```

Allowed status values:
- Submitted
- Under Review
- Approved
- Rejected

### Dashboard Statistics

**GET `/stats`**

Returns aggregated dashboard statistics, including:
- Total claims.
- Total claim amount.
- Claims grouped by status.
- Claims grouped by severity.
- Claims grouped by insurance category.
- Monthly claim submission trends.

---

## Testing

The backend uses Jest and Supertest.

Run the test suite from the backend directory:

```bash
npm test
```

The test suite covers:

1. Retrieving claims.
2. Filtering claims by status.
3. Rejecting invalid claim submissions.
4. Creating valid claims.
5. Updating claim statuses.
6. Rejecting invalid status values.
7. Handling nonexistent claims.
8. Retrieving dashboard statistics.

The AI service is mocked during testing, so tests do not require a Gemini API key.

---

## Continuous Integration

The project includes a GitHub Actions workflow located at:

```text
.github/workflows/ci.yml
```

The workflow automates backend dependency installation and test execution.

---

## Deployment

ClaimWise is deployed using:

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | SQLite |

The frontend communicates with the deployed backend through REST APIs.

**Deployment considerations:**
- Render's free-tier service may spin down after inactivity, resulting in slower initial requests.
- The SQLite database on the free Render instance uses ephemeral storage. Data created during deployment may be lost when the service restarts or its filesystem is reset.
- The application uses initial sample records when a fresh database is created.

---

## Future Enhancements

Potential improvements include:

- JWT-based authentication and role-based access control.
- Explainable AI assessments with transparent risk indicators.
- Insurance document extraction using OCR.
- Retrieval-Augmented Generation (RAG) for policy document analysis.
- Historical claim anomaly detection.
- Audit logs and claim history tracking.
- Migration to a persistent production database such as PostgreSQL or SQL Server.
- Application monitoring and improved deployment reliability.

---

## Disclaimer

ClaimWise is an educational demonstration project.

AI-generated summaries, severity classifications, and fraud-risk indicators are preliminary assessments. They are not definitive fraud findings or insurance coverage decisions.

All final claim decisions require appropriate human review.
