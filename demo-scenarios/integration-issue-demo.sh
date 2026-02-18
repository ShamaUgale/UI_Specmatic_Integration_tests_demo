#!/bin/bash
# ============================================================
# DEMO 2: Submit Button Silently Fails — User Stuck on Form
# ============================================================
#
# Scenario: A developer refactors the ProductForm component
# and accidentally removes the onSubmit() call from the
# handleSubmit function. The form validates correctly, but
# clicking "Create Product" does nothing — no navigation,
# no product created, user is stuck on the form.
#
# The backend POST /api/products endpoint works perfectly.
# This is a pure UI component bug.
# ============================================================

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
FRONTEND_DIR="$PROJECT_DIR/frontend"
FORM_FILE="$FRONTEND_DIR/src/components/ProductForm.jsx"

echo ""
echo "🐛 =================================================="
echo "   DEMO 2: Submit Button Silently Fails"
echo "   Bug: User clicks 'Create Product' → NOTHING happens"
echo "   (Backend is fine — pure UI component bug)"
echo "==================================================="
echo ""

# Step 1: Run E2E tests normally - ALL SHOULD PASS
echo "📋 Step 1: Running E2E tests with CORRECT code..."
echo "   (Expected: ALL PASS ✅)"
echo ""
cd "$FRONTEND_DIR"
npx vitest run tests/e2e/userFlows.test.jsx 2>&1 || true
echo ""

# Step 2: Introduce the bug — break the form submit handler
echo "🐛 Step 2: Introducing the bug..."
echo "   Breaking handleSubmit() in ProductForm.jsx"
echo "   → The form validates but NEVER calls onSubmit()"
echo "   → Simulates a developer who refactored validation"
echo "     and forgot to wire up the actual submission"
echo ""

# Backup the original file
cp "$FORM_FILE" "$FORM_FILE.backup"

# Run the node script to inject the bug safely
cd "$PROJECT_DIR"
node demo-scenarios/break-app.js

echo ""
echo "   🔍 What happens now:"
echo "   1. User fills in the form (name, price, etc.)"
echo "   2. User clicks 'Create Product'"
echo "   3. Form VALIDATES correctly (no error messages)"
echo "   4. But NOTHING HAPPENS — no redirect, no product created"
echo "   5. User is stuck on the form page!"
echo ""

# Show the diff
echo "📝 Here's what changed in ProductForm.jsx:"
echo "   ─────────────────────────────────────────────"
diff "$FORM_FILE.backup" "$FORM_FILE" || true
echo "   ─────────────────────────────────────────────"
echo ""

# Step 3: Run E2E tests again - SHOULD FAIL
echo "❌ Step 3: Running E2E tests with the BROKEN submit button..."
echo "   (Expected: FAIL — form submit doesn't navigate back to list)"
echo ""
cd "$FRONTEND_DIR"
npx vitest run tests/e2e/userFlows.test.jsx 2>&1 || true
echo ""

# Step 4: Revert the bug
echo "🔧 Step 4: Reverting the bug..."
mv "$FORM_FILE.backup" "$FORM_FILE"
echo "   ✅ ProductForm.jsx restored to original"
echo ""

# Step 5: Verify tests pass again
echo "✅ Step 5: Running E2E tests again to confirm recovery..."
cd "$FRONTEND_DIR"
npx vitest run tests/e2e/userFlows.test.jsx 2>&1 || true
echo ""

echo "🎯 =================================================="
echo "   DEMO COMPLETE!"
echo "   "
echo "   What happened:"
echo "   1. A developer refactored ProductForm.jsx"
echo "   2. They accidentally removed the onSubmit() call"
echo "   3. The form VALIDATES correctly — no errors shown"
echo "   4. But clicking 'Create Product' does NOTHING"
echo "   5. The E2E test caught it: expected product list"
echo "      to appear after submit, but it never did"
echo "   "
echo "   This is a PURE UI BUG inside a React component."
echo "   The backend POST /api/products works perfectly."
echo "   Without E2E tests, only a human clicking through"
echo "   the app would find this bug."
echo "==================================================="
echo ""
