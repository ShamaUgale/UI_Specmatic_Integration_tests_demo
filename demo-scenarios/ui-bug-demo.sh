#!/bin/bash
# ============================================================
# DEMO 1: Catching a UI Bug with Contract Tests
# ============================================================
#
# This demo shows how Specmatic-style contract testing catches
# a UI bug where the frontend sends the WRONG FIELD NAME.
#
# Scenario: A developer accidentally renames "name" to "productName"
# in the API service layer. Without contract tests, this bug would
# only be found during integration testing. With contract tests,
# it's caught immediately!
# ============================================================

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
FRONTEND_DIR="$PROJECT_DIR/frontend"
API_FILE="$FRONTEND_DIR/src/services/api.js"

echo ""
echo "🐛 =============================================="
echo "   DEMO 1: Catching a UI Bug"
echo "   Bug: Frontend sends 'productName' instead of 'name'"
echo "================================================="
echo ""

# Step 1: Run tests normally - ALL SHOULD PASS
echo "📋 Step 1: Running tests with CORRECT code..."
echo "   (Expected: ALL PASS ✅)"
echo ""
cd "$FRONTEND_DIR"
npx vitest run tests/integration/apiContractCompliance.test.js 2>&1 || true
echo ""

# Step 2: Introduce the bug
echo "🐛 Step 2: Introducing the bug..."
echo "   Changing 'name: product.name' to 'productName: product.name' in api.js"
echo ""

# Backup the original file
cp "$API_FILE" "$API_FILE.backup"

# Introduce the bug: change "name" to "productName" in the create method
sed -i.tmp 's/name: product\.name,/productName: product.name,/' "$API_FILE"
rm -f "$API_FILE.tmp"

echo "   ✅ Bug introduced! The create() method now sends 'productName' instead of 'name'"
echo ""

# Show the diff
echo "📝 Here's what changed:"
echo "   ─────────────────────────────────────────────"
diff "$API_FILE.backup" "$API_FILE" || true
echo "   ─────────────────────────────────────────────"
echo ""

# Step 3: Run tests again - SHOULD FAIL
echo "❌ Step 3: Running contract tests with the BUG..."
echo "   (Expected: FAIL because 'productName' is not in the contract)"
echo ""
npx vitest run tests/integration/apiContractCompliance.test.js 2>&1 || true
echo ""

# Step 4: Revert the bug
echo "🔧 Step 4: Reverting the bug..."
mv "$API_FILE.backup" "$API_FILE"
echo "   ✅ Code restored to original"
echo ""

# Step 5: Verify tests pass again
echo "✅ Step 5: Running tests again to confirm they pass..."
npx vitest run tests/integration/apiContractCompliance.test.js 2>&1 || true
echo ""

echo "🎯 =============================================="
echo "   DEMO COMPLETE!"
echo "   "
echo "   The contract test caught the UI bug because:"
echo "   1. The OpenAPI spec defines 'name' (not 'productName')"
echo "   2. Our contract test validates field names against the spec"
echo "   3. The test FAILS immediately when the wrong field is used"
echo "   "
echo "   Without contract tests, this bug would only be found"
echo "   during full integration testing with the real backend!"
echo "================================================="
echo ""
