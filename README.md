# Intelligent Investor Platform

## Introduction

**Intelligent Investor Platform** is a full-stack personal finance web application developed as the final project for the **Introduction to DevOps** course.

The goal of the project is to demonstrate a complete DevOps workflow by building, containerizing, testing, documenting, and preparing a real web application for deployment.

The application helps users understand their monthly cash flow using a simple financial strategy called **Common Sense Spending**. Users can enter salary details, calculate recommended spending buckets, save financial profiles, reload saved profiles, and visualize long-term investment growth using a 15-year projection chart.

---

## Main Features

* Calculate monthly spending buckets based on Bank Net income
* Display four financial buckets:

  * Fixed Costs
  * Savings Goals
  * Active Investments
  * Guilt-Free Spending
* Display a 15-year investment projection chart
* Save user financial profiles to PostgreSQL
* Reload saved profiles across sessions
* Run the full system locally using Docker Compose
* Validate backend, frontend, and end-to-end behavior using automated tests
* Build and push Docker images through GitHub Actions CI/CD

---

## Financial Logic

All calculations are based on the user's **Bank Net** income.

| Bucket              | Percentage | Purpose                                        |
| ------------------- | ---------: | ---------------------------------------------- |
| Fixed Costs         |      52.5% | Rent, bills, groceries and mandatory expenses  |
| Savings Goals       |        10% | Emergency fund, vacations and short-term goals |
| Active Investments  |        10% | Long-term investments                          |
| Guilt-Free Spending |      27.5% | Entertainment, hobbies and flexible spending   |

If Bank Net is not provided, it can be estimated as:

```text
Bank Net = Gross Salary × 0.68
```

The investment projection uses a fixed annual return of 7%:

```text
Investment Projection = Investment × (1 + 0.07)^n
```

The projection is calculated for years 1 to 15.

---

## System Architecture

```text
┌─────────────────────┐
│       Browser       │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Frontend Container  │
│ Nginx + HTML/CSS/JS │
└──────────┬──────────┘
           │ REST API
           ▼
┌─────────────────────┐
│ Backend Container   │
│ Node.js + Express   │
└──────────┬──────────┘
           │ SQL
           ▼
┌─────────────────────┐
│ Database Container  │
│ PostgreSQL          │
└─────────────────────┘
```

The system is divided into three main containers:

1. **Frontend** — served by Nginx
2. **Backend** — Node.js Express REST API
3. **Database** — PostgreSQL with persistent Docker volume

---

## Technology Stack

### Frontend

* HTML5
* CSS3
* JavaScript
* Chart.js
* Nginx

### Backend

* Node.js
* Express.js
* PostgreSQL client `pg`
* CORS

### Database

* PostgreSQL
* Docker named volume for persistence

### Testing

* Jest
* Supertest
* Cypress

### DevOps

* Docker
* Docker Compose
* GitHub Actions
* Docker Hub
* Git Flow
* Kubernetes / Kind workshop manifests

---

## Project Structure

```text
intelligent-investor/
│
├── backend/
│   ├── db/
│   │   └── init.sql
│   │
│   ├── src/
│   │   ├── app.js
│   │   ├── calculator.js
│   │   ├── db.js
│   │   └── routes/
│   │       ├── calculate.js
│   │       ├── health.js
│   │       └── profiles.js
│   │
│   ├── tests/
│   │   ├── unit/
│   │   │   └── calculator.test.js
│   │   └── integration/
│   │       └── api.test.js
│   │
│   ├── Dockerfile
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── index.html
│   ├── app.js
│   ├── style.css
│   └── tests/
│       └── frontend.test.js
│
├── cypress/
│   ├── e2e/
│   │   └── investor.cy.js
│   └── support/
│       └── e2e.js
│
├── k8s-workshop/
│   ├── ii-config.yaml
│   ├── ii-backend-deployment.yaml
│   ├── ii-backend-service.yaml
│   └── cluster-config.yaml
│
├── .github/
│   └── workflows/
│       └── docker-backend.yml
│
├── docker-compose.yml
├── cypress.config.js
├── cloudbuild.yaml
├── package.json
├── package-lock.json
└── README.md
```

---

## Backend Overview

The backend is implemented using **Node.js** and **Express.js**.

The application exposes REST API endpoints for:

* Health checks
* Financial calculations
* Saving profiles
* Loading profiles

The calculation logic is isolated in a dedicated file:

```text
backend/src/calculator.js
```

This keeps the business logic separated from the route handlers and makes the code easier to test and maintain.

---

## API Endpoints

### Health Check

```http
GET /health
```

Checks that the backend service is running and that the database connection is operational.

Example:

```bash
curl http://localhost:3001/health
```

---

### Calculate Financial Plan

```http
POST /calculate
```

Calculates the four spending buckets and investment projection.

Example request:

```bash
curl -X POST http://localhost:3001/calculate \
-H "Content-Type: application/json" \
-d '{"grossSalary":15000,"bankNet":10000,"years":15}'
```

Example response:

```json
{
  "grossSalary": 15000,
  "bankNet": 10000,
  "fixedCosts": 5250,
  "savingsGoals": 1000,
  "activeInvestments": 1000,
  "guiltFreeSpending": 2750,
  "wealthProjection": [1070, 1144.9, 1225.04]
}
```

---

### Save Financial Profile

```http
POST /profiles
```

Saves a user profile and its spending plan to PostgreSQL.

Example request:

```bash
curl -X POST http://localhost:3001/profiles \
-H "Content-Type: application/json" \
-d '{"name":"Pash","grossSalary":15000,"bankNet":10000}'
```

---

### Load Financial Profile

```http
GET /profiles/:id
```

Loads a saved financial profile by ID.

Example:

```bash
curl http://localhost:3001/profiles/1
```

---

## Database

The project uses **PostgreSQL** as the relational database.

The database runs inside a Docker container and is initialized using:

```text
backend/db/init.sql
```

### Tables

#### financial_profiles

Stores the user's financial profile.

| Column       | Description          |
| ------------ | -------------------- |
| id           | Primary key          |
| name         | User name            |
| gross_salary | User gross salary    |
| bank_net     | User bank net income |
| created_at   | Creation timestamp   |

#### spending_plans

Stores calculated spending buckets.

| Column              | Description                     |
| ------------------- | ------------------------------- |
| id                  | Primary key                     |
| profile_id          | Reference to financial_profiles |
| fixed_costs         | Fixed costs amount              |
| savings_goals       | Savings amount                  |
| active_investments  | Investment amount               |
| guilt_free_spending | Flexible spending amount        |
| created_at          | Creation timestamp              |

---

## Data Persistence

The PostgreSQL container uses a named Docker volume:

```text
db_data
```

This ensures that saved user profiles remain available even after containers are stopped and restarted.

To remove the database data completely:

```bash
docker compose down -v
```

---

## Environment Variables

The backend receives configuration through environment variables.

| Variable    | Description       | Local Value |
| ----------- | ----------------- | ----------- |
| DB_HOST     | Database host     | db          |
| DB_PORT     | Database port     | 5432        |
| DB_NAME     | Database name     | investor_db |
| DB_USER     | Database user     | postgres    |
| DB_PASSWORD | Database password | postgres    |
| PORT        | Backend port      | 5000        |

These values are configured in `docker-compose.yml` for local development.

No credentials are hardcoded inside the application source code.

---

## Running the Project Locally

### Prerequisites

Install:

* Docker Desktop
* Git
* Node.js

Verify installation:

```bash
docker --version
docker compose version
git --version
node --version
npm --version
```

---

### Clone the Repository

```bash
git clone <repository-url>
cd intelligent-investor
```

---

### Start the Application

Run the full system with one command:

```bash
docker compose up --build
```

This starts:

* PostgreSQL database
* Backend API
* Frontend web application

---

### Open the Application

Frontend:

```text
http://localhost:8080
```

Backend:

```text
http://localhost:3001
```

Health endpoint:

```text
http://localhost:3001/health
```

---

### Stop the Application

```bash
docker compose down
```

Stop and delete database volume:

```bash
docker compose down -v
```

---

## Running Tests

### Backend Tests

Enter the backend folder:

```bash
cd backend
```

Run all backend tests:

```bash
npm test
```

Run unit tests only:

```bash
npm run test:unit
```

Run integration tests only:

```bash
npm run test:integration
```

Run frontend structure test:

```bash
npm run test:frontend
```

Return to root:

```bash
cd ..
```

---

## End-to-End Tests with Cypress

Cypress is installed at the root project level.

Before running Cypress, the application must be running:

```bash
docker compose up --build
```

In another terminal, run:

```bash
npm run cypress
```

Open Cypress UI:

```bash
npm run cypress:open
```

The Cypress test validates that the user can:

1. Open the application
2. Enter financial values
3. Click Calculate
4. View the four bucket values
5. View the investment projection chart

---

## Docker Compose

The project uses Docker Compose to run all services together.

Services:

| Service  | Description               | Port |
| -------- | ------------------------- | ---- |
| frontend | Nginx serving HTML/CSS/JS | 8080 |
| backend  | Node.js Express API       | 3001 |
| db       | PostgreSQL database       | 5432 |

Run:

```bash
docker compose up --build
```

Stop:

```bash
docker compose down
```

---

## CI/CD Pipeline

The project includes a GitHub Actions workflow:

```text
.github/workflows/docker-backend.yml
```

The pipeline performs:

1. Checkout source code
2. Install backend dependencies
3. Run unit tests
4. Run integration tests
5. Login to Docker Hub
6. Build backend Docker image
7. Push Docker image to Docker Hub

The workflow helps verify that code changes are tested and packaged automatically.

---

## Git Flow

The project follows Git Flow principles.

Branches:

```text
main
stage
dev
feature/*
```

### Branch Roles

| Branch    | Purpose                        |
| --------- | ------------------------------ |
| main      | Production-ready code          |
| stage     | Pre-production testing branch  |
| dev       | Development integration branch |
| feature/* | Individual feature branches    |

Example workflow:

```text
feature/database-schema
        ↓
dev
        ↓
stage
        ↓
main
```

This workflow supports safer collaboration and prevents unstable code from going directly into production.

---

## Kubernetes

The project includes Kubernetes configuration files inside:

```text
k8s-workshop/
```

The Kubernetes files include:

* Backend deployment
* Backend service
* Configuration file
* Kind cluster configuration

These files demonstrate how the application can be prepared for container orchestration using Kubernetes.

---

## Cloud Deployment Template

The project includes:

```text
cloudbuild.yaml
```

This file is a Google Cloud Build deployment template.

It demonstrates how the project could be extended to:

* Build Docker images
* Push images to Google Artifact Registry
* Deploy backend and frontend services to Cloud Run

The file includes placeholders such as:

```text
[REGION]
[PROJECT_ID]
[REPO_NAME]
[CLOUD_SQL_IP]
```

These values must be replaced with real Google Cloud values before production usage.

---

## Security Considerations

* Database credentials are passed through environment variables
* Secrets should not be committed to Git
* `.env` files should be ignored
* Docker Hub credentials are stored as GitHub Actions secrets
* Application code does not contain hardcoded production credentials

Recommended `.gitignore` entries:

```gitignore
node_modules/
.env
.DS_Store
```

---

## Clean Run Verification

To verify the project from scratch:

```bash
docker compose down -v
docker compose up --build
```

Then open:

```text
http://localhost:8080
```

Check:

* The frontend loads
* Salary values can be entered
* Buckets are calculated
* Chart is displayed
* Profile can be saved
* Profile can be loaded
* Health endpoint returns success

---

## Project Demo Flow

Recommended demo steps:

1. Open the application at `http://localhost:8080`
2. Enter name, gross salary and bank net
3. Click **Calculate**
4. Show the four spending buckets
5. Show the 15-year investment projection chart
6. Click **Save Profile**
7. Copy the returned profile ID
8. Reload the page
9. Enter the profile ID
10. Click **Load Profile**
11. Show that the data persisted in PostgreSQL
12. Show Docker containers running
13. Show tests passing
14. Show GitHub Actions pipeline
15. Explain Git Flow branches

---

## Scaling and Future Improvements

Possible improvements:

* Production deployment to a cloud provider
* Terraform or Ansible environment automation
* Authentication system
* Multiple users
* Advanced financial scenarios
* Adjustable investment return rate
* Dark mode
* Mobile-first UI
* Monitoring with Grafana
* Load testing with K6

---

## Authors

Final Project
Introduction to DevOps
Sami Shamoon College of Engineering

**Project:** Intelligent Investor Platform
