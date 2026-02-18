<p align="center">
  <img src="https://img.shields.io/badge/Specmatic-Contract%20Testing-6C63FF?style=for-the-badge&logo=openapiinitiative&logoColor=white" alt="Specmatic" />
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 18" />
  <img src="https://img.shields.io/badge/Vitest-Testing-729B1B?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest" />
  <img src="https://img.shields.io/badge/OpenAPI-3.0-85EA2D?style=for-the-badge&logo=openapiinitiative&logoColor=black" alt="OpenAPI 3.0" />
</p>

# 📦 UI Contract-Driven Testing with Specmatic

> **Ship UI changes with confidence.** This project demonstrates how **contract-driven testing** using [Specmatic](https://specmatic.io) catches real UI bugs — broken navigation, dead buttons, silent form failures — **before they reach production**, without needing the backend running.

---

## 🎯 Why This Exists

Modern frontend teams face a painful reality:

| Problem | Impact |
|---------|--------|
| Backend team changes an API field | UI silently breaks in production |
| Frontend dev renames a prop during refactor | Submit button stops working, no errors shown |
| Backend is unavailable during frontend development | Development blocked, devs write stale mocks |
| Integration bugs found only in staging | Expensive to fix, delays releases |

**Contract-driven testing solves all of these.** The OpenAPI spec becomes the **single source of truth** — a living contract that both backend and frontend must honor. Specmatic turns this contract into an automated test suite and a mock server, so the frontend is **always tested against the real API shape**.

---

## 🏗️ Architecture

```
┌─────────────────────────┐         ┌─────────────────────────┐
│    React Frontend       │────────▶│   Express.js Backend    │
│    (Vite + React 18)    │  HTTP   │   Port 3001             │
│    Port 5173            │         │   Swagger: /api-docs    │
└────────┬────────────────┘         └────────┬────────────────┘
         │                                   │
         │        ┌───────────────────┐      │
         │        │   OpenAPI Spec    │      │
         └───────▶│   (openapi.yaml)  │◀─────┘
                  │                   │
                  │   THE CONTRACT    │
                  │   Single Source   │
                  │   of Truth        │
                  └────────┬──────────┘
                           │
                  ┌────────▼──────────┐
                  │  Specmatic Stub   │
                  │  Mock Server      │
                  │  Port 8090        │
                  │                   │
                  │  ✅ Auto-generated │
                  │  ✅ Always in sync │
                  │  ✅ Validates reqs │
                  └───────────────────┘
```

### How It All Connects

1. **Backend** implements the API and serves Swagger UI at `/api-docs`
2. **OpenAPI spec** (`openapi.yaml`) defines every endpoint, request body, and response schema
3. **Specmatic** reads the spec and spins up a stub server that returns contract-compliant responses
4. **Frontend tests** run against this stub — no backend needed, no stale mocks, always in sync

---

## 🚀 Quick Start

### Prerequisites

| Tool | Version | Why |
|------|---------|-----|
| Node.js | v18+ | Runtime for both frontend and backend |
| Java | 17+ | Required by Specmatic CLI |

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd UI-Contract-Driven-Tests

# Install backend dependencies
cd backend && npm install && cd ..

# Install frontend dependencies
cd frontend && npm install && cd ..
```

### 2. Start the Backend  *(optional — only for manual testing)*

```bash
cd backend
npm start
# API:        http://localhost:3001/api/products
# Swagger UI: http://localhost:3001/api-docs
```

> **Note**: You do NOT need the backend running to execute tests. Specmatic's stub replaces it entirely.

### 3. Start the Frontend  *(optional — only for manual testing)*

```bash
cd frontend
npm run dev
# UI: http://localhost:5173
```

### 4. Run All Tests

```bash
cd frontend

# Run all tests (unit + integration + E2E)
npm test

# Or run specific layers
npx vitest run tests/unit/           # Component-level tests
npx vitest run tests/integration/    # Contract compliance tests
npx vitest run tests/e2e/            # End-to-end user flows
```

### 5. Run Bug Demo Scenarios

```bash
# Demo 1: Broken navigation — product card click does nothing
bash demo-scenarios/ui-bug-demo.sh

# Demo 2: Broken submit — form validates but never submits
bash demo-scenarios/integration-issue-demo.sh
```

---

## 🧪 Test Architecture — The Testing Pyramid

This project implements a **three-layer testing pyramid** designed to catch different categories of bugs at the lowest cost possible:

```
              ┌───────────────┐
              │     E2E       │  Full user journeys
              │   (5 tests)   │  Browse → Click → Create → Delete
              └───────┬───────┘
              ┌───────▼───────┐
              │  Integration  │  API contract compliance
              │  (12 tests)   │  Request/response field validation
              └───────┬───────┘
              ┌───────▼───────┐
              │    Unit       │  Component rendering
              │  (13 tests)   │  Props, states, interactions
              └───────────────┘
```

| Layer | Tool | What It Tests | What It Catches |
|-------|------|---------------|-----------------|
| **Unit** | Vitest + Testing Library | Components render correctly with contract-compliant data | Broken rendering, missing UI elements, wrong prop handling |
| **Integration** | Vitest + Specmatic Stub | API service sends/receives data matching the OpenAPI contract | Wrong field names, wrong types, missing fields, extra fields |
| **E2E** | Vitest + Testing Library | Complete user flows (browse → view → create → delete) | Broken navigation, dead buttons, form submission failures |

---

## 🐛 Demo Scenarios — See Tests Catch Real Bugs

These demos introduce **real functional UI bugs** — the kind that ship to production because "the backend works fine" and nobody manually tested the full flow.

### Demo 1: Card Click Does Nothing

```bash
bash demo-scenarios/ui-bug-demo.sh
```

**What happens**: A developer accidentally removes the `onClick` handler from product cards. Users see the catalog but clicking "View Details" does nothing. The E2E test catches it because it expects the detail view to appear after clicking.

### Demo 2: Submit Button Silently Fails

```bash
bash demo-scenarios/integration-issue-demo.sh
```

**What happens**: A developer refactors `ProductForm.jsx` and removes the `onSubmit()` call. Users fill in the form, click "Create Product"... and nothing happens. No error, no navigation. The E2E test catches it because it expects to see the product list after form submission.

### What Each Demo Does (5-step flow)

| Step | Action | Expected |
|------|--------|----------|
| 1 | Run tests with correct code | ✅ All pass |
| 2 | Introduce the bug | Code modified |
| 3 | Run tests with broken code | ❌ Targeted failure |
| 4 | Revert the bug | Code restored |
| 5 | Run tests again | ✅ All pass |

> **Key takeaway**: These are pure UI bugs. The backend API is fully functional. Without automated E2E tests, these bugs would only be found by a human manually clicking through every flow.

---

## 🔮 How the Magic Works — Specmatic Under the Hood

### The Core Idea

Instead of hand-writing mock data that drifts out of sync, **Specmatic reads your OpenAPI spec and generates a mock server that is always contract-compliant**:

```
┌──────────────────────────────────────────────────────────────┐
│                    WITHOUT Specmatic                         │
│                                                              │
│   Developer writes mock data ───▶ Mock drifts from API      │
│   Tests pass with stale mocks ───▶ Bug hits production      │
│   Backend changes a field ───▶ Frontend finds out in staging │
└──────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│                     WITH Specmatic                           │
│                                                              │
│   OpenAPI spec changes ───▶ Stub auto-updates               │
│   Frontend sends wrong field ───▶ Stub rejects immediately  │
│   Tests always use real schema ───▶ Bug caught in CI        │
└──────────────────────────────────────────────────────────────┘
```

### Step-by-Step: What Happens When You Run Tests

1. **Specmatic reads `openapi.yaml`** — parses every endpoint, schema, and validation rule
2. **Stub server starts on port 8090** — returns responses that match the contract schema exactly
3. **Frontend tests make real HTTP calls** — the stub validates every request:
   - ❌ Sent `productName` instead of `name`? → Stub returns 400
   - ❌ Sent `price: "12.99"` (string) instead of `price: 12.99` (number)? → Stub returns 400
   - ❌ Missing required field `inStock`? → Stub returns 400
   - ✅ All fields correct? → Stub returns a schema-compliant response
4. **Tests verify the full flow** — from API call to UI rendering to navigation

### What Specmatic Validates

| Check | Example | When It Catches It |
|-------|---------|--------------------|
| **Field names** | `productName` vs `name` | Immediately in CI |
| **Data types** | `price: "12.99"` vs `price: 12.99` | Immediately in CI |
| **Required fields** | Missing `inStock` in request | Immediately in CI |
| **Extra fields** | Sending `stockCount` (not in spec) | Immediately in CI |
| **Response shape** | UI reads `data.count` but API sends `data.inStock` | Immediately in CI |
| **HTTP methods** | Frontend uses `PATCH` but API expects `PUT` | Immediately in CI |

---

## 📊 ROI — Why This Approach Wins

### Effort vs. Benefit

| Metric | Traditional Testing | Contract-Driven (This Approach) |
|--------|--------------------|---------------------------------|
| **Mock maintenance** | Manual — devs update mocks when API changes | **Zero** — Specmatic auto-generates from spec |
| **Backend dependency for testing** | Need a running backend or MockServer | **None** — stub replaces backend entirely |
| **Time to catch field mismatch** | Found in staging/production 🔥 | **Found in CI in seconds** ✅ |
| **Time to catch broken navigation** | Found by manual QA tester | **Found in CI by E2E tests** ✅ |
| **Write tests once, valid forever?** | No — mocks drift, tests give false positives | **Yes** — spec is the source of truth |
| **Setup time** | Hours (MockServer, fixtures, seed data) | **Minutes** (just point to openapi.yaml) |

### What You Get for Free

1. **🤖 Auto-generated mocks** — Specmatic reads the spec, no mock files to maintain
2. **🛡️ Contract compliance** — Every API call is validated against the spec
3. **⚡ Fast feedback** — Tests run in < 2 seconds, no backend needed
4. **🔄 Always in sync** — When the spec changes, tests automatically verify the new contract
5. **🐛 Real bug detection** — E2E tests catch UI navigation bugs, not just data shape issues

### Developer Hours Saved

```
Traditional approach (per sprint):
  ├── Writing/updating mock data:     2-4 hours
  ├── Debugging mock vs real API:     3-6 hours
  ├── Manual QA for UI flows:         4-8 hours
  ├── Fixing staging-only bugs:       4-8 hours
  └── TOTAL:                          13-26 hours/sprint

Contract-driven approach (per sprint):
  ├── Maintaining openapi.yaml:       0.5-1 hour (shared with backend)
  ├── Mock maintenance:               0 hours (auto-generated)
  ├── Manual QA:                      1-2 hours (E2E covers main flows)
  ├── Fixing staging-only bugs:       0-1 hours (caught in CI)
  └── TOTAL:                          1.5-4 hours/sprint

  💰 SAVINGS: ~10-22 hours/sprint/developer
```

---

## 🔄 CI/CD — GitHub Actions

This project includes a production-ready CI pipeline that runs all three test layers plus contract validation on every push and pull request.

### Pipeline Overview

```yaml
# .github/workflows/ci.yml
Triggers: push (main), pull_request (main)

Jobs:
  1. contract-tests    → Validates API contract compliance
  2. unit-tests        → Component-level tests
  3. e2e-tests         → Full user flow tests
  4. backend-tests     → Backend API validation
```

### Running CI Locally

```bash
# Simulate the CI pipeline locally
cd frontend && npm test
```

See [`.github/workflows/ci.yml`](.github/workflows/ci.yml) for the full workflow.

---

## 📁 Project Structure

```
UI-Contract-Driven-Tests/
├── backend/
│   ├── openapi.yaml                ← THE CONTRACT (single source of truth)
│   ├── src/
│   │   ├── index.js                ← Express server + Swagger UI
│   │   ├── routes/products.js      ← CRUD API routes
│   │   └── data/products.js        ← In-memory data store
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx                 ← Main application (state management)
│   │   ├── components/
│   │   │   ├── ProductList.jsx     ← Product catalog grid
│   │   │   ├── ProductDetail.jsx   ← Single product detail view
│   │   │   └── ProductForm.jsx     ← Create/edit form with validation
│   │   └── services/api.js         ← API client (contract-aware)
│   ├── tests/
│   │   ├── unit/                   ← Component tests (ProductList, Form, Detail)
│   │   ├── integration/            ← Contract compliance + Specmatic stub
│   │   ├── e2e/                    ← End-to-end user flow tests
│   │   └── helpers/                ← Specmatic stub server helper
│   ├── specmatic.json              ← Specmatic config (points to openapi.yaml)
│   └── package.json
│
├── demo-scenarios/
│   ├── DEMO_GUIDE.md               ← How to run the bug demos
│   ├── break-app.js                ← Script that injects UI bugs
│   ├── ui-bug-demo.sh              ← Demo: broken card navigation
│   └── integration-issue-demo.sh   ← Demo: broken form submission
│
├── .github/workflows/
│   └── ci.yml                      ← GitHub Actions CI pipeline
│
└── README.md                       ← You are here
```

---

## 📝 API Contract — OpenAPI Endpoints

| Method | Path | Description | Request Body | Response |
|--------|------|-------------|--------------|----------|
| `GET` | `/api/products` | List all products | — | `Product[]` |
| `GET` | `/api/products/:id` | Get product by ID | — | `Product` |
| `POST` | `/api/products` | Create a product | `NewProduct` | `Product` (201) |
| `PUT` | `/api/products/:id` | Update a product | `NewProduct` | `Product` |
| `DELETE` | `/api/products/:id` | Delete a product | — | 204 No Content |

### Product Schema

```json
{
  "id": 1,
  "name": "Organic Turmeric Powder",
  "description": "Premium quality organic turmeric from Kerala",
  "price": 12.99,
  "category": "Spices",
  "inStock": true
}
```

---

## 🏢 How This Aligns with QA & Dev Best Practices

### Shift-Left Testing
Bugs are caught **in the developer's CI pipeline**, not in staging or production. The cost of fixing a bug increases 10x at each stage — this approach catches them at the cheapest point.

### Contract-First Development
The OpenAPI spec is written **before** implementation. Backend and frontend teams agree on the contract, then develop independently. No "let me check with the backend team" delays.

### Testing Pyramid
Unit → Integration → E2E layers ensure that cheap-to-run tests cover most cases, and expensive E2E tests cover critical user journeys.

### Living Documentation
The OpenAPI spec serves as **both documentation and test infrastructure**. It's always accurate because tests fail if it drifts. Swagger UI at `/api-docs` provides interactive API documentation.

### CI/CD Integration
Every push triggers contract validation + E2E tests. No manual QA needed for regression testing. PRs that break the contract are automatically blocked.

---

## 🤝 For Architects — Key Takeaways

1. **Zero backend dependency for frontend testing** — Specmatic stub replaces the backend entirely
2. **Contract drift is impossible** — Tests fail the moment spec and code disagree
3. **E2E tests run in < 2 seconds** — No browser, no Selenium, no flaky waits
4. **Demo proves the value** — Run the bug demos to see tests catch real UI bugs in real-time
5. **Minimal setup cost** — Point Specmatic at your existing OpenAPI spec, write tests, done
6. **Scales with the team** — Every new endpoint automatically gets contract validation

---

## 📜 License

MIT
