# 🐛 Demo Scenarios: How Contract Tests Catch Bugs

These demo scripts demonstrate the **power of contract-driven testing** by deliberately introducing bugs and showing how the tests catch them.

---

## Demo 1: Catching a UI Bug

**File**: `ui-bug-demo.sh`

### The Bug
A developer accidentally changes the API service to send `productName` instead of `name` when creating a product.

### What Happens
1. ✅ Tests pass with correct code
2. 🐛 Bug is introduced: `name` → `productName` in `api.js`
3. ❌ Contract test fails: the request body doesn't match the OpenAPI spec
4. 🔧 Bug is reverted
5. ✅ Tests pass again

### Run It
```bash
bash demo-scenarios/ui-bug-demo.sh
```

### Why This Matters
Without contract tests, this bug would **only be caught during integration testing** with the real backend. The backend would return a 400 error because `name` is required, but by then the bug has already been deployed. With contract tests, it's caught **immediately during development**.

---

## Demo 2: Catching an Integration Issue

**File**: `integration-issue-demo.sh`

### The Bug
A developer changes `ProductList` to read `product.stockCount` (a number) instead of `product.inStock` (a boolean). This field doesn't exist in the API contract.

### What Happens
1. ✅ Tests pass with correct code
2. 🔌 Integration mismatch introduced: `inStock` → `stockCount`
3. ❌ Unit test fails: the component doesn't display stock info correctly
4. 🔧 Issue is reverted
5. ✅ Tests pass again

### Run It
```bash
bash demo-scenarios/integration-issue-demo.sh
```

### Why This Matters
When mock data is hand-written, developers might add `stockCount` to their mocks and the tests would pass — but the real API returns `inStock`. With **contract-compliant test data** (based on the OpenAPI spec), the mock data only contains fields from the contract, so the test fails correctly.

---

## The Key Insight

> **The OpenAPI specification is the single source of truth.**
> Both the backend and frontend agree on the contract.
> Specmatic enforces this contract in tests, catching any drift immediately.

```
API Contract (openapi.yaml)
        ↓
   Specmatic Stub Server
        ↓
   Contract-Compliant Mocks
        ↓
   Tests catch any deviation
```
