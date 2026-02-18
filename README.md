# 📦 UI Contract-Driven Testing with Specmatic

A full-stack demo showcasing **contract-driven testing** using [Specmatic](https://specmatic.io). Features a Product Catalog app with an Express.js backend, React frontend, Swagger API docs, and comprehensive tests that demonstrate how contract tests catch bugs before they reach production.

## 🏗️ Architecture

```
┌─────────────────────┐     ┌──────────────────────┐
│   React Frontend    │────▶│   Express.js API      │
│   (Vite + React)    │     │   Port 3001            │
│   Port 5173         │     │   Swagger: /api-docs   │
└─────────────────────┘     └──────────────────────┘
          │                           │
          │    ┌──────────────────┐   │
          └───▶│  OpenAPI Spec    │◀──┘
               │  (openapi.yaml) │
               │  Single Source   │
               │  of Truth        │
               └────────┬─────────┘
                        │
               ┌────────▼─────────┐
               │  Specmatic Stub  │
               │  Mock Server     │
               │  Port 8090       │
               └──────────────────┘
```

## 🚀 Quick Start

### Prerequisites
- Node.js v18+ 
- Java 17+ (required for Specmatic)

### 1. Start the Backend
```bash
cd backend
npm install
npm start
# API: http://localhost:3001/api/products
# Swagger UI: http://localhost:3001/api-docs
```

### 2. Start the Frontend
```bash
cd frontend
npm install
npm run dev
# UI: http://localhost:5173
```

### 3. Run Tests
```bash
cd frontend

# Unit tests (components)
npm test

# Or run specific test suites
npx vitest run tests/unit/           # Component tests
npx vitest run tests/integration/    # Contract compliance tests
npx vitest run tests/e2e/            # End-to-end user flows
```

### 4. Run Bug Demos
```bash
# Demo 1: Catch a UI field name bug
bash demo-scenarios/ui-bug-demo.sh

# Demo 2: Catch an integration mismatch
bash demo-scenarios/integration-issue-demo.sh
```

## 📁 Project Structure

```
├── backend/
│   ├── openapi.yaml           ← THE CONTRACT (single source of truth)
│   ├── src/
│   │   ├── index.js           ← Express server + Swagger UI
│   │   ├── routes/products.js ← CRUD API routes
│   │   └── data/products.js   ← In-memory data store
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx            ← Main application
│   │   ├── components/        ← ProductList, ProductDetail, ProductForm
│   │   └── services/api.js    ← API client layer
│   ├── tests/
│   │   ├── unit/              ← Component tests
│   │   ├── integration/       ← Contract compliance + Specmatic stub
│   │   ├── e2e/               ← End-to-end user flow tests
│   │   └── helpers/           ← Specmatic stub server helper
│   ├── specmatic.json         ← Specmatic configuration
│   └── package.json
└── demo-scenarios/
    ├── DEMO_GUIDE.md          ← Detailed demo instructions
    ├── ui-bug-demo.sh         ← Demo: catch UI bug
    └── integration-issue-demo.sh ← Demo: catch integration issue
```

## 🧪 Testing Pyramid

| Layer | Tool | What It Tests |
|-------|------|---------------|
| **Unit** | Vitest + Testing Library | Components render contract-compliant data correctly |
| **Integration** | Vitest + Specmatic Stub | API service sends/receives data matching the OpenAPI contract |
| **E2E** | Vitest + Testing Library | Full user flows (browse → view → create → delete) |

## 📝 API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/products` | List all products |
| GET | `/api/products/:id` | Get product by ID |
| POST | `/api/products` | Create a product |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |

## 🔑 Key Concepts

### Contract-Driven Development
The **OpenAPI specification** (`openapi.yaml`) serves as the single source of truth. Both backend and frontend must conform to this contract.

### Specmatic Stub Server
Specmatic reads the OpenAPI spec and creates a mock server that:
- Returns **schema-compliant responses** automatically
- **Validates every request** against the contract
- **Rejects invalid requests** (wrong fields, types, etc.)

### How Contract Tests Catch Bugs

| Bug Type | Example | How It's Caught |
|----------|---------|-----------------|
| Wrong field name | `productName` instead of `name` | Contract test validates request body fields |
| Wrong data type | `price: "12.99"` instead of `price: 12.99` | Schema validation catches type mismatch |
| Missing field | Forgetting to send `inStock` | Required field validation fails |
| Extra field | Sending `stockCount` (not in contract) | No extra fields allowed by strict validation |
| Wrong response parsing | Reading `stockCount` instead of `inStock` | Mock returns contract fields only |

## 📜 License

MIT
