# 🐛 Demo Scenarios: How Tests Catch Real UI Bugs

These demos deliberately introduce **real functional UI bugs** — the kind where the backend works perfectly fine but the UI is broken. The tests catch these bugs automatically.

---

## Demo 1: Broken Navigation — Card Click Does Nothing

**File**: `ui-bug-demo.sh`

### The Bug
A developer accidentally deletes the `onClick` handler from the product cards during a refactor. Now when a user clicks "View Details" on any product card... **nothing happens**. The user is stuck on the catalog page with no way to see product details.

The backend `GET /api/products/:id` endpoint is working perfectly — the UI just never calls it.

### What the Test Catches
The E2E test simulates: **click product card → expect detail view to appear**. With the bug, the detail view never shows up, so the test fails.

### Run It
```bash
bash demo-scenarios/ui-bug-demo.sh
```

---

## Demo 2: Submit Button Silently Fails — User Stuck on Form

**File**: `integration-issue-demo.sh`

### The Bug
A developer refactors the form validation logic in `ProductForm.jsx` and accidentally removes the `onSubmit()` call from `handleSubmit()`. Now when a user fills in the "Create Product" form and clicks the submit button:

1. ✅ The form **validates correctly** — no error messages
2. ❌ But **nothing happens** — no product is created
3. ❌ **No navigation** — the user is stuck on the form page
4. ❌ No error message — the user has no idea why it's not working

The backend `POST /api/products` endpoint is working perfectly — the UI component just never calls back to the parent to trigger the API call.

### What the Test Catches
The E2E test simulates: **fill form → click submit → expect redirect back to product list**. With the bug, the product list never appears because `onSubmit()` was never called, so the test fails with a timeout.

### Run It
```bash
bash demo-scenarios/integration-issue-demo.sh
```

---

## The Key Insight

> **These are pure UI bugs.** The backend API is fully functional.
> Without automated tests, these bugs would only be found by a human
> manually clicking through the app.
>
> With E2E tests, they're caught **immediately** — before deploy.

| Bug | User Impact | Backend Status | How Test Catches It |
|-----|-------------|----------------|---------------------|
| Broken card click | Can't view any product | ✅ Working | Test clicks card → detail view never appears |
| Broken form submit | Can't create products, stuck on form | ✅ Working | Test submits form → product list never shows |
