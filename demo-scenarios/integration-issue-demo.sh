#!/bin/bash
# ============================================================
# DEMO 2: Catching an Integration Issue with Contract Tests
# ============================================================
#
# This demo shows how contract testing catches an integration
# mismatch: the frontend tries to read a field that doesn't
# exist in the API contract.
#
# Scenario: A developer changes the ProductList to display
# "stockCount" (a number) instead of "inStock" (a boolean).
# This would cause the UI to show incorrect data, and the
# contract test catches it.
# ============================================================

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
FRONTEND_DIR="$PROJECT_DIR/frontend"
COMPONENT_FILE="$FRONTEND_DIR/src/components/ProductList.jsx"

echo ""
echo "🔌 =============================================="
echo "   DEMO 2: Catching an Integration Issue"
echo "   Bug: UI reads 'stockCount' instead of 'inStock'"
echo "================================================="
echo ""

# Step 1: Run tests normally - ALL SHOULD PASS
echo "📋 Step 1: Running unit tests with CORRECT code..."
echo "   (Expected: ALL PASS ✅)"
echo ""
cd "$FRONTEND_DIR"
npx vitest run tests/unit/ProductList.test.jsx 2>&1 || true
echo ""

# Step 2: Introduce the integration issue
echo "🔌 Step 2: Introducing the integration issue..."
echo "   Changing 'product.inStock' to 'product.stockCount > 0' in ProductList"
echo ""

# Backup the original file
cp "$COMPONENT_FILE" "$COMPONENT_FILE.backup"

# Introduce the integration mismatch
# Change the inStock boolean display to use a non-existent stockCount field
sed -i.tmp 's/{product\.inStock ? '\''✓ In Stock'\'' : '\''✗ Out of Stock'\''}/{product.stockCount > 0 ? '\''✓ In Stock ('\'' + product.stockCount + '\'' available)'\'' : '\''✗ Out of Stock'\''}/' "$COMPONENT_FILE"
rm -f "$COMPONENT_FILE.tmp"

echo "   ✅ Integration issue introduced!"
echo "   The ProductList now tries to read 'stockCount' — a field that"
echo "   doesn't exist in the API contract (which defines 'inStock: boolean')"
echo ""

# Show the diff
echo "📝 Here's what changed:"
echo "   ─────────────────────────────────────────────"
diff "$COMPONENT_FILE.backup" "$COMPONENT_FILE" || true
echo "   ─────────────────────────────────────────────"
echo ""

# Step 3: Run tests again - SHOULD FAIL
echo "❌ Step 3: Running unit tests with the INTEGRATION ISSUE..."
echo "   (Expected: FAIL because 'stockCount' is not in the contract response)"
echo ""
npx vitest run tests/unit/ProductList.test.jsx 2>&1 || true
echo ""

# Step 4: Revert the issue
echo "🔧 Step 4: Reverting the integration issue..."
mv "$COMPONENT_FILE.backup" "$COMPONENT_FILE"
echo "   ✅ Code restored to original"
echo ""

# Step 5: Verify tests pass again
echo "✅ Step 5: Running tests again to confirm they pass..."
npx vitest run tests/unit/ProductList.test.jsx 2>&1 || true
echo ""

echo "🎯 =============================================="
echo "   DEMO COMPLETE!"
echo "   "
echo "   The contract test caught the integration issue because:"
echo "   1. The OpenAPI spec defines 'inStock' as boolean"
echo "   2. Our test uses contract-compliant mock data (inStock: true)"
echo "   3. The buggy component reads 'stockCount' which is"
echo "      undefined in the contract data → UI breaks"
echo "   "
echo "   In a Specmatic stub test, the stub would return 'inStock'"
echo "   (not 'stockCount'), so the component would display wrong"
echo "   data — and the assertion would fail!"
echo "================================================="
echo ""
