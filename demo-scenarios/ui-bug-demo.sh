#!/bin/bash
# ============================================================
# DEMO 1: Broken Navigation — Product Card Click Does Nothing
# ============================================================
#
# Scenario: A developer accidentally breaks the onClick handler
# in ProductList so clicking a product card no longer navigates
# to the detail view. The backend is perfectly fine — this is
# a pure UI bug.
#
# The E2E test catches this because it simulates the full user
# flow: click card → expect detail view to appear.
# ============================================================

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
FRONTEND_DIR="$PROJECT_DIR/frontend"
COMPONENT_FILE="$FRONTEND_DIR/src/components/ProductList.jsx"

echo ""
echo "🐛 =============================================="
echo "   DEMO 1: Broken Navigation"
echo "   Bug: Clicking a product card does NOTHING"
echo "   (Backend is fine — pure UI issue)"
echo "================================================="
echo ""

# Step 1: Run E2E tests normally - ALL SHOULD PASS
echo "📋 Step 1: Running E2E tests with CORRECT code..."
echo "   (Expected: ALL PASS ✅)"
echo ""
cd "$FRONTEND_DIR"
npx vitest run tests/e2e/userFlows.test.jsx 2>&1 || true
echo ""

# Step 2: Introduce the bug — break the onClick handler
echo "🐛 Step 2: Introducing the bug..."
echo "   Removing the onClick handler from product cards"
echo "   (simulates a developer accidentally deleting the click handler)"
echo ""

# Backup the original file
cp "$COMPONENT_FILE" "$COMPONENT_FILE.backup"

# Remove the onClick handler — cards become unclickable
sed -i.tmp 's/onClick={() => onSelect(product.id)}//' "$COMPONENT_FILE"
rm -f "$COMPONENT_FILE.tmp"

echo "   ✅ Bug introduced! Product cards no longer respond to clicks."
echo "   The user sees the catalog but can't navigate to any product."
echo ""

# Show the diff
echo "📝 Here's what changed:"
echo "   ─────────────────────────────────────────────"
diff "$COMPONENT_FILE.backup" "$COMPONENT_FILE" || true
echo "   ─────────────────────────────────────────────"
echo ""

# Step 3: Run E2E tests again - SHOULD FAIL
echo "❌ Step 3: Running E2E tests with the BROKEN navigation..."
echo "   (Expected: FAIL — clicking a card doesn't show detail view)"
echo ""
npx vitest run tests/e2e/userFlows.test.jsx 2>&1 || true
echo ""

# Step 4: Revert the bug
echo "🔧 Step 4: Reverting the bug..."
mv "$COMPONENT_FILE.backup" "$COMPONENT_FILE"
echo "   ✅ Code restored to original"
echo ""

# Step 5: Verify tests pass again
echo "✅ Step 5: Running E2E tests again to confirm they pass..."
npx vitest run tests/e2e/userFlows.test.jsx 2>&1 || true
echo ""

echo "🎯 =============================================="
echo "   DEMO COMPLETE!"
echo "   "
echo "   The E2E test caught this UI bug because:"
echo "   1. Test simulates: click product card → expect detail view"
echo "   2. With the bug, clicking does nothing → detail never appears"
echo "   3. The test FAILS with timeout waiting for the detail view"
echo "   "
echo "   This is a PURE UI bug — the backend API is perfectly fine."
echo "   The /api/products/:id endpoint works, but the UI never"
echo "   calls it because the click handler is broken!"
echo "================================================="
echo ""
