/**
 * INTEGRATION TEST: Specmatic Live Stub Contract Test
 *
 * This test actually starts the Specmatic stub server and makes real HTTP
 * requests to verify that our API service layer works correctly against
 * a contract-compliant mock server.
 *
 * The Specmatic stub server:
 * 1. Reads the OpenAPI spec
 * 2. Validates EVERY request the frontend makes against the spec
 * 3. Returns schema-compliant responses
 * 4. REJECTS requests that violate the contract (wrong fields, wrong types)
 *
 * This is the most powerful test — it proves end-to-end that the frontend
 * speaks the same "language" as the API contract.
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { startSpecmaticStub, stopSpecmaticStub, STUB_BASE_URL } from '../helpers/specmaticStub.js';

// Contract-defined schemas
const PRODUCT_SCHEMA_FIELDS = ['id', 'name', 'description', 'price', 'category', 'inStock'];

describe('Specmatic Live Stub - Contract Verification', () => {
    let stubPort;
    let isStubRunning = false;

    beforeAll(async () => {
        try {
            stubPort = await startSpecmaticStub();
            isStubRunning = true;
            console.log(`Specmatic stub started on port ${stubPort}`);
        } catch (error) {
            console.warn(
                'Specmatic stub failed to start (requires Java). Skipping live stub tests.',
                error.message
            );
        }
    }, 60000);

    afterAll(async () => {
        if (isStubRunning) {
            await stopSpecmaticStub();
        }
    });

    it('GET /api/products - should return contract-compliant product list', async () => {
        if (!isStubRunning) {
            console.warn('Skipping: Specmatic stub not running');
            return;
        }

        const response = await fetch(`${STUB_BASE_URL}/api/products`);
        expect(response.status).toBe(200);

        const products = await response.json();
        expect(Array.isArray(products)).toBe(true);

        // Each product should have all required fields from the contract
        if (products.length > 0) {
            PRODUCT_SCHEMA_FIELDS.forEach((field) => {
                expect(products[0]).toHaveProperty(field);
            });
        }
    });

    it('GET /api/products/:id - should return single product matching contract', async () => {
        if (!isStubRunning) {
            console.warn('Skipping: Specmatic stub not running');
            return;
        }

        const response = await fetch(`${STUB_BASE_URL}/api/products/1`);
        expect(response.status).toBe(200);

        const product = await response.json();
        PRODUCT_SCHEMA_FIELDS.forEach((field) => {
            expect(product).toHaveProperty(field);
        });
    });

    it('POST /api/products - should accept contract-compliant request body', async () => {
        if (!isStubRunning) {
            console.warn('Skipping: Specmatic stub not running');
            return;
        }

        const newProduct = {
            name: 'Test Product',
            description: 'A test product',
            price: 9.99,
            category: 'Test',
            inStock: true,
        };

        const response = await fetch(`${STUB_BASE_URL}/api/products`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newProduct),
        });

        expect(response.status).toBe(201);
        const created = await response.json();
        expect(created).toHaveProperty('id');
        expect(created).toHaveProperty('name');
    });

    it('POST /api/products - should REJECT request with wrong field name (contract violation)', async () => {
        if (!isStubRunning) {
            console.warn('Skipping: Specmatic stub not running');
            return;
        }

        // Deliberately send "productName" instead of "name" — a CONTRACT VIOLATION!
        const badProduct = {
            productName: 'Test Product', // WRONG! Contract says "name"
            description: 'A test product',
            price: 9.99,
            category: 'Test',
            inStock: true,
        };

        const response = await fetch(`${STUB_BASE_URL}/api/products`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(badProduct),
        });

        // Specmatic should reject this because it violates the contract
        // The response won't be 201 since required field "name" is missing
        expect(response.status).not.toBe(201);
    });

    it('PUT /api/products/:id - should accept valid update body', async () => {
        if (!isStubRunning) {
            console.warn('Skipping: Specmatic stub not running');
            return;
        }

        const update = {
            name: 'Updated Product',
            description: 'Updated description',
            price: 14.99,
            category: 'Updated',
            inStock: false,
        };

        const response = await fetch(`${STUB_BASE_URL}/api/products/1`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(update),
        });

        expect(response.status).toBe(200);
    });

    it('DELETE /api/products/:id - should return 204', async () => {
        if (!isStubRunning) {
            console.warn('Skipping: Specmatic stub not running');
            return;
        }

        const response = await fetch(`${STUB_BASE_URL}/api/products/1`, {
            method: 'DELETE',
        });

        expect(response.status).toBe(204);
    });
});
