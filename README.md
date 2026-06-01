# Intelligent Investor Platform

## Overview

The Intelligent Investor Platform is a full-stack personal finance application developed as the final project for the **Introduction to DevOps** course.

The platform helps users understand their monthly cash flow using a simple and practical financial planning strategy called **Common Sense Spending**. Users can calculate spending allocations, save financial profiles, and visualize long-term investment growth through a 15-year projection model.

This project demonstrates the complete DevOps lifecycle, including:

* Full-stack application development
* REST API design
* Database integration
* Docker containerization
* CI/CD automation
* Git Flow workflow
* Kubernetes deployment
* Automated testing

---

# Features

## Financial Planning

The application calculates four spending buckets based on the user's monthly Bank Net income:

| Category            | Percentage |
| ------------------- | ---------- |
| Fixed Costs         | 52.5%      |
| Savings Goals       | 10%        |
| Active Investments  | 10%        |
| Guilt-Free Spending | 27.5%      |

---

## Investment Projection

The platform generates a 15-year investment growth projection using a fixed annual return rate of 7%.

The projection is visualized through an interactive line chart.

---

## Profile Management

Users can:

* Save financial profiles
* Reload previously saved profiles
* Store calculations permanently in PostgreSQL

---

# System Architecture

```text
┌─────────────────────┐
│      Browser        │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Frontend (Nginx)    │
│ HTML / CSS / JS     │
└──────────┬──────────┘
           │ REST API
           ▼
┌─────────────────────┐
│ Backend (Express)   │
│ Node.js             │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ PostgreSQL Database │
└─────────────────────┘
```

---

# Technology Stack

## Frontend

* HTML5
* CSS3
* JavaScript
* Chart.js

## Backend

* Node.js
* Express.js

## Database

* PostgreSQL

## DevOps

* Docker
* Docker Compose
* GitHub Actions
* Docker Hub
* Kubernetes (Kind)

## Testing

* Jest
* Supertest

---

# Project Structure

```text
intelligent-investor/
│
├── backend/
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
│   │   └── integration/
│   │
│   ├── db/
│   │   └── init.sql
│   │
│   └── Dockerfile
│
├── frontend/
│   ├── index.html
│   ├── app.js
│   └── style.css
│
├── .github/
│   └── workflows/
│       └── docker-backend.yml
│
├── k8s-workshop/
│
├── docker-compose.yml
│
└── README.md
```

---

# Database Schema

## financial_profiles

Stores user financial profiles.

Fields:

* id
* name
* gross_salary
* bank_net
* created_at

---

## spending_plans

Stores spending allocations for each profile.

Fields:

* id
* profile_id
* fixed_costs
* savings_goals
* active_investments
* guilt_free_spending
* created_at

---

# Environment Variables

The backend uses environment variables for configuration.

| Variable    | Description       |
| ----------- | ----------------- |
| DB_HOST     | Database host     |
| DB_PORT     | Database port     |
| DB_NAME     | Database name     |
| DB_USER     | Database user     |
| DB_PASSWORD | Database password |
| PORT        | Backend port      |

Default values are configured through Docker Compose for local development.

---

# Running the Project

## Prerequisites

Install:

* Docker Desktop
* Git

Verify installation:

```bash
docker --version
docker compose version
git --version
```

---

## Clone Repository

```bash
git clone <repository-url>
cd intelligent-investor
```

---

## Start the Application

Build and start all containers:

```bash
docker compose up --build
```

The following services will be available:

Frontend:

```text
http://localhost:8080
```

Backend:

```text
http://localhost:3001
```

Health Check:

```text
http://localhost:3001/health
```

---

## Stop the Application

```bash
docker compose down
```

To remove database data:

```bash
docker compose down -v
```

---

# API Endpoints

## Health Check

```http
GET /health
```

Returns application and database health status.

---

## Calculate Financial Plan

```http
POST /calculate
```

Example Request:

```json
{
  "grossSalary": 15000,
  "bankNet": 10000,
  "years": 15
}
```

---

## Save Profile

```http
POST /profiles
```

Example Request:

```json
{
  "name": "John",
  "grossSalary": 15000,
  "bankNet": 10000
}
```

---

## Load Profile

```http
GET /profiles/:id
```

---

# Running Tests

Run all tests:

```bash
cd backend
npm test
```

Run unit tests:

```bash
npm run test:unit
```

Run integration tests:

```bash
npm run test:integration
```

---

# CI/CD Pipeline

GitHub Actions automatically performs:

1. Source Code Checkout
2. Dependency Installation
3. Unit Testing
4. Integration Testing
5. Docker Image Build
6. Docker Image Push to Docker Hub

Pipeline execution is triggered automatically on push events.

---

# Git Flow Strategy

The project follows Git Flow principles.

Branches:

```text
main
stage
dev
feature/*
```

Branch purposes:

* main → production-ready code
* stage → staging environment
* dev → integration branch
* feature/* → feature development

---

# Kubernetes

The project includes Kubernetes manifests for deployment using Kind.

Files are located under:

```text
k8s-workshop/
```

Resources include:

* Deployment
* Service
* Configuration

---

# Future Improvements

Potential future enhancements:

* Production cloud deployment
* Terraform infrastructure automation
* Dark mode
* Mobile-first responsive design
* Multi-scenario investment modeling
* User authentication
* Advanced financial analytics

---

# Authors

Final Project – Introduction to DevOps

Sami Shamoon College of Engineering (SCE)

Intelligent Investor Platform
