# ClaimWise — AI-Powered Insurance Claims Assistant

ClaimWise is a full-stack insurance claims management application designed for a US Property and Casualty (P&C) insurance context.

It combines **React, Node.js, SQLite and Google Gemini AI** to streamline claim submission, preliminary claim assessment and claims monitoring through an interactive analytics dashboard.

The application uses Google Gemini to generate claim summaries, classify claim categories, assess severity and provide preliminary fraud-risk indicators. A keyword-based fallback classifier ensures that claim processing can continue when the AI service is unavailable.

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

- Automated claim summarisation.
- Insurance claim category classification.
- Preliminary severity assessment.
- Preliminary fraud-risk indication.
- Google Gemini API integration.
- Keyword-based fallback classification when the AI service is unavailable.

### 3. Claim Management

- Submit new insurance claims.
- Associate claims with existing insurance policies.
- Validate claim amounts against policy coverage.
- Validate incident dates against policy periods.
- Store claim information in SQLite.
- Retrieve and manage claims through REST APIs.

### 4. Backend Engineering

- RESTful API architecture.
- Parameterised SQL queries.
- SQLite database integration.
- Request validation and error handling.
- Automated backend tests using Jest and Supertest.
- GitHub Actions CI workflow.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 |
| Build Tool | Vite |
| Styling | CSS |
| HTTP Client | Axios |
| Icons | Lucide React |
| Data Visualisation | Recharts |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | SQLite |
| Database Driver | better-sqlite3 |
| AI Integration | Google Gemini API |
| Testing | Jest |
| API Testing | Supertest |
| CI | GitHub Actions |

---

## Application Architecture

ClaimWise follows a layered architecture that separates the user interface, application logic, data storage and AI analysis.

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

The AI service sends claim information to Google Gemini.

The generated assessment includes:

- Claim summary.
- Claim category.
- Severity classification.
- Preliminary fraud-risk indicator.

A keyword-based fallback mechanism is used if Gemini is unavailable.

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
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd ai-insurance-claims-assistant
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

Base URL:

```text
http://localhost:5000/api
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

## Future Enhancements

Potential improvements include:

- JWT-based authentication and role-based access control.
- Explainable AI assessments with transparent risk indicators.
- Insurance document extraction using OCR.
- Retrieval-Augmented Generation (RAG) for policy document analysis.
- Historical claim anomaly detection.
- Audit logs and claim history tracking.
- Production database migration to PostgreSQL or SQL Server.
- Cloud deployment and application monitoring.

---

## Disclaimer

ClaimWise is an educational demonstration project.

AI-generated summaries, severity classifications and fraud-risk indicators are preliminary assessments. They are not definitive fraud findings or insurance coverage decisions.

All final claim decisions require appropriate human review.