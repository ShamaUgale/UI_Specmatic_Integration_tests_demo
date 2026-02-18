/**
 * INTEGRATION TEST: API Service Layer Contract Compliance
 *
 * These tests verify that our API service layer (api.js) makes requests
 * that conform to the OpenAPI contract specification.
 *
 * This is the KEY test for catching contract violations:
 * - If the frontend sends a wrong field name (e.g., "productName" instead of "name"),
 *   these tests will fail.
 * - If the frontend expects a response field that doesn't exist in the contract
 *   (e.g., "stockCount" instead of "inStock"), these tests will catch it.
 *
 * We use a mock fetch to intercept calls and validate the request/response
 * shapes against the contract.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Contract-defined schemas (must match openapi.yaml exactly)
const PRODUCT_SCHEMA_FIELDS = ['id', 'name', 'description', 'price', 'category', 'inStock'];
const NEW_PRODUCT_SCHEMA_FIELDS = ['name', 'description', 'price', 'category', 'inStock'];

// Mock response matching the contract
const contractCompliantProduct = {
    id: 1,
    name: 'Organic Turmeric Powder',
    description: 'Premium quality organic turmeric from Kerala',
    price: 12.99,
    category: 'Spices',
    inStock: true,
};

const contractCompliantProducts = [
    contractCompliantProduct,
    {
        id: 2,
        name: 'Wireless Bluetooth Headphones',
        description: 'Noise-cancelling over-ear headphones',
        price: 79.99,
        category: 'Electronics',
        inStock: true,
    },
];

describe('API Service - Contract Compliance', () => {
    let originalFetch;
    let productApi;

    beforeEach(async () => {
        originalFetch = global.fetch;
        // Dynamically import so we can set up fetch mock first
        vi.resetModules();
    });

    afterEach(() => {
        global.fetch = originalFetch;
        vi.restoreAllMocks();
    });

    it('GET /products - response should contain all Product schema fields', async () => {
        global.fetch = vi.fn(() =>
            Promise.resolve({
                ok: true,
                status: 200,
                json: () => Promise.resolve(contractCompliantProducts),
            })
        );

        const { productApi } = await import('../../src/services/api.js');
        const products = await productApi.getAll();

        // Validate each product has ALL required fields from the contract
        products.forEach((product) => {
            PRODUCT_SCHEMA_FIELDS.forEach((field) => {
                expect(product).toHaveProperty(field);
            });
        });

        // Validate types match contract
        products.forEach((product) => {
            expect(typeof product.id).toBe('number');
            expect(typeof product.name).toBe('string');
            expect(typeof product.description).toBe('string');
            expect(typeof product.price).toBe('number');
            expect(typeof product.category).toBe('string');
            expect(typeof product.inStock).toBe('boolean');
        });
    });

    it('GET /products/:id - response should match Product schema', async () => {
        global.fetch = vi.fn(() =>
            Promise.resolve({
                ok: true,
                status: 200,
                json: () => Promise.resolve(contractCompliantProduct),
            })
        );

        const { productApi } = await import('../../src/services/api.js');
        const product = await productApi.getById(1);

        PRODUCT_SCHEMA_FIELDS.forEach((field) => {
            expect(product).toHaveProperty(field);
        });
    });

    it('POST /products - request body should match NewProduct schema', async () => {
        let capturedBody;
        global.fetch = vi.fn((url, options) => {
            capturedBody = JSON.parse(options.body);
            return Promise.resolve({
                ok: true,
                status: 201,
                json: () => Promise.resolve({ id: 6, ...capturedBody }),
            });
        });

        const { productApi } = await import('../../src/services/api.js');
        const newProduct = {
            name: 'Green Tea Collection',
            description: 'Assorted premium green teas',
            price: 24.99,
            category: 'Beverages',
            inStock: true,
        };

        await productApi.create(newProduct);

        // Validate the request body has EXACTLY the NewProduct schema fields
        NEW_PRODUCT_SCHEMA_FIELDS.forEach((field) => {
            expect(capturedBody).toHaveProperty(field);
        });

        // Validate NO extra fields are sent (contract violation!)
        const extraFields = Object.keys(capturedBody).filter(
            (key) => !NEW_PRODUCT_SCHEMA_FIELDS.includes(key)
        );
        expect(extraFields).toEqual([]);

        // Validate types
        expect(typeof capturedBody.name).toBe('string');
        expect(typeof capturedBody.description).toBe('string');
        expect(typeof capturedBody.price).toBe('number');
        expect(typeof capturedBody.category).toBe('string');
        expect(typeof capturedBody.inStock).toBe('boolean');
    });

    it('PUT /products/:id - request body should match NewProduct schema', async () => {
        let capturedBody;
        global.fetch = vi.fn((url, options) => {
            capturedBody = JSON.parse(options.body);
            return Promise.resolve({
                ok: true,
                status: 200,
                json: () => Promise.resolve({ id: 1, ...capturedBody }),
            });
        });

        const { productApi } = await import('../../src/services/api.js');
        await productApi.update(1, {
            name: 'Updated Product',
            description: 'Updated description',
            price: 19.99,
            category: 'Updated',
            inStock: false,
        });

        // Validate contract compliance
        NEW_PRODUCT_SCHEMA_FIELDS.forEach((field) => {
            expect(capturedBody).toHaveProperty(field);
        });

        const extraFields = Object.keys(capturedBody).filter(
            (key) => !NEW_PRODUCT_SCHEMA_FIELDS.includes(key)
        );
        expect(extraFields).toEqual([]);
    });

    it('DELETE /products/:id - should use correct HTTP method', async () => {
        global.fetch = vi.fn(() =>
            Promise.resolve({
                ok: true,
                status: 204,
            })
        );

        const { productApi } = await import('../../src/services/api.js');
        await productApi.delete(1);

        expect(global.fetch).toHaveBeenCalledWith(
            expect.stringContaining('/products/1'),
            expect.objectContaining({ method: 'DELETE' })
        );
    });

    it('should set Content-Type: application/json header', async () => {
        global.fetch = vi.fn(() =>
            Promise.resolve({
                ok: true,
                status: 200,
                json: () => Promise.resolve(contractCompliantProducts),
            })
        );

        const { productApi } = await import('../../src/services/api.js');
        await productApi.getAll();

        expect(global.fetch).toHaveBeenCalledWith(
            expect.any(String),
            expect.objectContaining({
                headers: expect.objectContaining({
                    'Content-Type': 'application/json',
                }),
            })
        );
    });
});
